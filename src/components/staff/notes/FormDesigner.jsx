/** Recursive authoring view for conditional forms. Stable question IDs drive draft edits; explicit publication validates and appends a schema version, never rewrites a submitted snapshot. */
import { useState } from "react";
import { createId } from "../../../utils/formatters.js";
import { validateTemplate } from "../../../utils/conditionalForms.js";
import { editQuestion, makeQuestion } from "../../../utils/formWorkspace.js";
import {descriptiveObservationStarters,copyDescriptiveStarter} from "../../../data/descriptiveObservationStarters.js";
import {planCategories} from "../../../utils/carePlanRegister.js";

/** Supported question types, rendered in declaration order. */
const types=["choice","text","number","count","duration","quantity"];
/** Render one authoring question and its nested choices. Edits use stable IDs; no publication occurs here. */
function QuestionEditor({question:q,change,depth=0}) {
  /** Merge one patch by question identity; editQuestion owns recursive traversal, while published versions remain unchanged. */
  const set=patch=>change(q.id,current=>({...current,...patch}));
  return <fieldset className="af-question-editor">
    <legend>{q.label}</legend>
    <label>Question label <input value={q.label} onChange={e=>set({label:e.target.value})}/></label>
    <label>Question type <select value={q.type} onChange={e=>{const type=e.target.value;change(q.id,old=>({...makeQuestion(old.id,type),label:old.label,required:old.required}));}}>
      {/* Preserve the supported question type ordering. */}
      {types.map(type=><option key={type}>{type}</option>)}
    </select></label>
    <label className="checkbox-row"><input type="checkbox" checked={Boolean(q.required)} onChange={e=>set({required:e.target.checked})}/> Required when visible</label>
    {q.type==="quantity"?<label>Measurement dimension <select value={q.units[0]} onChange={e=>set({units:e.target.value==="mL"?["mL","us_fl_oz"]:e.target.value==="g"?["g","oz"]:e.target.value==="cm"?["cm","in"]:["C","F"]})}>
      <option value="mL">Volume</option><option value="g">Mass</option><option value="cm">Length</option><option value="C">Temperature</option>
    </select></label>:null}
    {q.type==="choice"?<>
      {/* Traverse option branches in schema order; nested editors retain question IDs. */}
      {q.options.map(o=><div key={o.value} className="af-answer-branch">
        {/* Update or remove only the matching option identity; preserve sibling branches and their order. */}
        <label>Answer label <input value={o.label} onChange={e=>set({options:q.options.map(x=>x.value===o.value?{...x,label:e.target.value}:x)})}/></label>
        {/* Recursively render only this option’s children in their saved order. */}
        {(o.questions??[]).map(child=><QuestionEditor key={child.id} question={child} change={change} depth={depth+1}/>)}
        <div className="row-actions">
          {/* Append only to the matching option branch, retaining existing child IDs and limiting recursion depth. */}
          <button type="button" className="secondary-button" disabled={depth>=19} onClick={()=>set({options:q.options.map(x=>x.value===o.value?{...x,questions:[...(x.questions??[]),makeQuestion(createId("question"))]}:x)})}>Add follow-up question</button>
          {/* Filter only the selected branch; retain at least one option and preserve sibling order. */}
          <button type="button" className="secondary-button" disabled={q.options.length<=1} onClick={()=>set({options:q.options.filter(x=>x.value!==o.value)})}>Remove answer branch</button>
        </div>
      </div>)}
      <button type="button" className="secondary-button" onClick={()=>set({options:[...q.options,{value:createId("option"),label:"New answer"}]})}>Add answer option</button>
    </>:null}
    <button type="button" className="secondary-button" onClick={()=>change(q.id,()=>null)}>Remove question</button>
  </fieldset>;
}
/** Own local authoring state; callbacks persist drafts or publish immutable versions. */
export default function FormDesigner({templates,onPublish,savedDraft,onSaveDraft,onDiscardDraft}) {
  // Create a fresh authoring identity, never reuse a published version as a new form.
  // The saved designer draft is a separate profile-local candidate, not an unfinished response draft.
  const fresh=()=>({id:createId("template"),version:1,title:"New documentation form",questions:[]});
  const [draft,setDraft]=useState(()=>savedDraft??fresh());
  const [message,setMessage]=useState("");
  /** Apply an identity-based question edit without changing published history. */
  function change(id,edit){setDraft(prev=>({...prev,questions:editQuestion(prev.questions,id,edit)}));setMessage("");}
  /** Configure the candidate only; removing category does not revise an older publication. */
  function configureCategory(value){
    setDraft(prev=>{
      const {observationCategory,...rest}=prev;
      return value?{...rest,observationCategory:value}:rest;
    });
    setMessage("");
  }
  /** Validate the complete candidate before requesting explicit publication. The parent allocates the next unused schema version; an editable designer draft is not an immutable published record. */
  function publish(){
    try {validateTemplate(draft);if(!draft.questions.length)throw Error("Add at least one question");onPublish(draft);setMessage("Custom template version published for this profile.");}
    catch(error){setMessage(error.message);}
  }
  return <details className="panel af-form-designer"><summary>Design a custom conditional form</summary>
    <p className="field-help">Custom forms are profile-local. Publishing a revision preserves prior submissions and drafts. Use Save designer draft to keep unfinished editing work with this profile. Publishing clears the saved designer draft.</p>
    {/* Resolve the selected template by identity and copy its schema before editing; do not mutate published versions. Built-in copies receive a new identity, custom revisions retain their identity. */}
    <label>Revise or copy existing template <select value="" onChange={e=>{const t=templates.find(x=>x.id===e.target.value);if(t)setDraft(JSON.parse(JSON.stringify(t.custom?t:{...t,id:createId("template"),version:1,title:t.title+" (copy)"})));setMessage("");}}>
      <option value="">Choose template</option>{/* Render available templates in provided order. */}{templates.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}
    </select></label>
    <label>Copy fictional descriptive observation starter <select className="af-descriptive-starter" value="" onChange={e=>{const candidate=copyDescriptiveStarter(e.target.value,createId("template"));if(candidate){setDraft(candidate);setMessage("Starter copied. Review and publish a custom version explicitly; select its observation category and source when documenting.");}}}>
      <option value="">Choose a starter</option>{/* Fresh copies of each descriptive scope; no automatic publication. */}{descriptiveObservationStarters().map(item=><option key={item.kind} value={item.kind}>{item.title}</option>)}
    </select></label>
    <p className="field-help">These starters describe reported or observed information only. They are not clinical protocols, emergency monitoring, diagnosis or treatment instructions. Select descriptive care context when recording.</p>
    <label>Form title <input value={draft.title} onChange={e=>setDraft(prev=>({...prev,title:e.target.value}))}/></label>
    <label>Observation category for this version (optional) <select className="af-designer-category" value={draft.observationCategory??""} onChange={e=>configureCategory(e.target.value)}>
      <option value="">Unconfigured — select when recording</option>{/* Explicit category choices; no default is inferred from a title or starter. */}{Object.entries(planCategories).map(([key,label])=><option key={key} value={key}>{label}</option>)}
    </select></label>
    <p className="field-help">A configured category constrains optional observation context for this published version only. Source, occurrence and plan reference still require separate entry. Older versions are unchanged.</p>
    {/* Render root questions in declaration order. */}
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
