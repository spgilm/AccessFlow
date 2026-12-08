import { useState } from "react";
import { createId } from "../../../utils/formatters.js";
import { validateTemplate } from "../../../utils/conditionalForms.js";
import { editQuestion, makeQuestion } from "../../../utils/formWorkspace.js";

const types=["choice","text","number","count","duration","quantity"];
function QuestionEditor({question:q,change,depth=0}) {
  const set=patch=>change(q.id,current=>({...current,...patch}));
  return <fieldset style={{marginBlock:8,padding:12,minWidth:0}}>
    <legend>{q.label}</legend>
    <label>Question label <input value={q.label} onChange={e=>set({label:e.target.value})}/></label>
    <label>Question type <select value={q.type} onChange={e=>{const type=e.target.value;change(q.id,old=>({...makeQuestion(old.id,type),label:old.label,required:old.required}));}}>
      {types.map(type=><option key={type}>{type}</option>)}
    </select></label>
    <label><input type="checkbox" checked={Boolean(q.required)} onChange={e=>set({required:e.target.checked})}/> Required when visible</label>
    {q.type==="quantity"?<label>Measurement dimension <select value={q.units[0]} onChange={e=>set({units:e.target.value==="mL"?["mL","us_fl_oz"]:e.target.value==="g"?["g","oz"]:e.target.value==="cm"?["cm","in"]:["C","F"]})}>
      <option value="mL">Volume</option><option value="g">Mass</option><option value="cm">Length</option><option value="C">Temperature</option>
    </select></label>:null}
    {q.type==="choice"?<>
      {q.options.map(o=><div key={o.value} style={{borderInlineStart:"2px solid currentColor",paddingInlineStart:8,marginBlock:8}}>
        <label>Answer label <input value={o.label} onChange={e=>set({options:q.options.map(x=>x.value===o.value?{...x,label:e.target.value}:x)})}/></label>
        {(o.questions??[]).map(child=><QuestionEditor key={child.id} question={child} change={change} depth={depth+1}/>)}
        <div className="row-actions">
          <button type="button" className="secondary-button" disabled={depth>=19} onClick={()=>set({options:q.options.map(x=>x.value===o.value?{...x,questions:[...(x.questions??[]),makeQuestion(createId("question"))]}:x)})}>Add follow-up question</button>
          <button type="button" className="secondary-button" disabled={q.options.length<=1} onClick={()=>set({options:q.options.filter(x=>x.value!==o.value)})}>Remove answer branch</button>
        </div>
      </div>)}
      <button type="button" className="secondary-button" onClick={()=>set({options:[...q.options,{value:createId("option"),label:"New answer"}]})}>Add answer option</button>
    </>:null}
    <button type="button" className="secondary-button" onClick={()=>change(q.id,()=>null)}>Remove question</button>
  </fieldset>;
}
export default function FormDesigner({templates,onPublish,savedDraft,onSaveDraft,onDiscardDraft}) {
  const fresh=()=>({id:createId("template"),version:1,title:"New documentation form",questions:[]});
  const [draft,setDraft]=useState(()=>savedDraft??fresh());
  const [message,setMessage]=useState("");
  function change(id,edit){setDraft(prev=>({...prev,questions:editQuestion(prev.questions,id,edit)}));setMessage("");}
  function publish(){
    try {validateTemplate(draft);if(!draft.questions.length)throw Error("Add at least one question");onPublish(draft);setMessage("Custom template version published for this profile.");}
    catch(error){setMessage(error.message);}
  }
  return <details className="panel"><summary>Design a custom conditional form</summary>
    <p className="field-help">Custom forms are profile-local. Publishing a revision preserves prior submissions and drafts. Use Save designer draft to keep unfinished editing work with this profile. Publishing clears the saved designer draft.</p>
    <label>Revise or copy existing template <select value="" onChange={e=>{const t=templates.find(x=>x.id===e.target.value);if(t)setDraft(JSON.parse(JSON.stringify(t.custom?t:{...t,id:createId("template"),version:1,title:t.title+" (copy)"})));setMessage("");}}>
      <option value="">Choose template</option>{templates.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}
    </select></label>
    <label>Form title <input value={draft.title} onChange={e=>setDraft(prev=>({...prev,title:e.target.value}))}/></label>
    {draft.questions.map(q=><QuestionEditor key={q.id} question={q} change={change}/>)}
    <div className="row-actions">
      <button type="button" className="secondary-button" onClick={()=>setDraft(prev=>({...prev,questions:[...prev.questions,makeQuestion(createId("question"))]}))}>Add root question</button>
      <button type="button" className="secondary-button" onClick={()=>{try{validateTemplate(draft,{allowBlankLabels:true});onSaveDraft(draft);setMessage("Designer draft saved.");}catch(error){setMessage(error.message);}}}>Save designer draft</button>
      <button type="button" className="secondary-button" onClick={publish}>Publish form version</button>
      {savedDraft?<button type="button" className="secondary-button" onClick={()=>{onDiscardDraft();setDraft(fresh());setMessage("Saved designer draft discarded.");}}>Discard saved designer draft</button>:null}
      <button type="button" className="secondary-button" onClick={()=>{setDraft(fresh());setMessage("");}}>New form</button>
    </div>
    {message?<p role="status">{message}</p>:null}
  </details>;
}
