import { useState } from "react";
import { conditionalFormTemplates } from "../../../data/conditionalFormTemplates.js";
import { createSubmission, updateAnswer, validateAnswers, visibleQuestions } from "../../../utils/conditionalForms.js";
import { createId } from "../../../utils/formatters.js";
import { convertMeasurement, units } from "../../../utils/measurement.js";
import { elapsedMilliseconds, trackingForProfile } from "../../../utils/tracking.js";

function QuestionInput({question:q,value,onChange,tracking,inputId}) {
  if(q.type==="choice") return <select id={inputId} value={value??""} onChange={e=>onChange(e.target.value)}>
    <option value="">Select an answer</option>{q.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
  </select>;
  if(q.type==="text") return <textarea id={inputId} value={value??""} onChange={e=>onChange(e.target.value)}/>;
  if(q.type==="quantity") {
    const preferred=tracking.unitSystem==="us"?"us_fl_oz":"mL";
    const unit=value?.unit??(q.units.includes(preferred)?preferred:q.units[0]);
    return <div className="row-actions">
      <input id={inputId} type="number" step="any" value={value?.value??""} onChange={e=>onChange({unit,value:e.target.value})}/>
      <select aria-label={q.label+" unit"} value={unit} onChange={e=>{
        const next=e.target.value;
        let amount=value?.value??"";
        if(amount!=="") {try{amount=String(convertMeasurement(amount,unit,next));}catch{amount="";}}
        onChange({unit:next,value:amount});
      }}>{q.units.map(u=><option key={u} value={u}>{units[u].label}</option>)}</select>
    </div>;
  }
  const integer=q.type==="count"||q.type==="duration";
  return <div>
    <input id={inputId} type="number" step={integer?1:"any"} min={q.min??(integer?0:undefined)} max={q.max} value={value??""} onChange={e=>onChange(e.target.value)}/>
    {q.type==="count"?<div className="row-actions">
      <button type="button" className="secondary-button" aria-label={"Decrease "+q.label} onClick={()=>onChange(Math.max(0,(Number(value)||0)-1))}>−1</button>
      <button type="button" className="secondary-button" aria-label={"Increase "+q.label} onClick={()=>onChange((Number(value)||0)+1)}>+1</button>
    </div>:null}
    {q.type==="duration"&&tracking.timers.some(t=>t.endedAt!==null)?<label>Copy duration from a stopped event timer
      <select value="" onChange={e=>{const t=tracking.timers.find(t=>t.id===e.target.value);if(t?.endedAt!==null&&t)onChange(Math.floor(elapsedMilliseconds(t,t.endedAt)/1000));}}>
        <option value="">Choose a timer</option>{tracking.timers.filter(t=>t.endedAt!==null).map(t=><option key={t.id} value={t.id}>{t.label} — {new Date(t.startedAt).toLocaleString()}</option>)}
      </select>
    </label>:null}
  </div>;
}
export default function ConditionalFormsPanel({profile,onSaveSubmission}) {
  const [templateId,setTemplateId]=useState(conditionalFormTemplates[0].id);
  const [answers,setAnswers]=useState({});
  const [attempted,setAttempted]=useState(false);
  const [message,setMessage]=useState("");
  const template=conditionalFormTemplates.find(t=>t.id===templateId);
  const tracking=trackingForProfile(profile);
  const fields=visibleQuestions(template,answers);
  const result=validateAnswers(template,answers);
  if(!profile)return null;
  function submit(e) {
    e.preventDefault();setAttempted(true);
    if(!result.valid)return;
    const submission=createSubmission(template,answers,{id:createId("form"),recordedAt:Date.now()});
    onSaveSubmission(submission);setAnswers({});setAttempted(false);setMessage("Fictional form submitted.");
  }
  return <section className="panel" aria-label="Conditional documentation forms">
    <h2>Conditional documentation forms</h2>
    <p className="field-help">Fictional observations only. Changing an answer removes any now-hidden follow-up answers.</p>
    <label>Form template <select value={templateId} onChange={e=>{setTemplateId(e.target.value);setAnswers({});setAttempted(false);setMessage("");}}>
      {conditionalFormTemplates.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}
    </select></label>
    <form noValidate onSubmit={submit}>
      {fields.map(({question:q,depth})=><div key={q.id} style={{marginInlineStart:Math.min(depth,4)*12,borderInlineStart:depth?"2px solid currentColor":undefined,paddingInlineStart:depth?8:0,marginBlock:12}}>
        <label htmlFor={"conditional-"+q.id}>{q.label}{q.required?" (required)":""}</label>
        <QuestionInput inputId={"conditional-"+q.id} question={q} value={answers[q.id]} tracking={tracking} onChange={value=>{setAnswers(prev=>updateAnswer(template,prev,q.id,value));setMessage("");}}/>
        {attempted&&result.errors[q.id]?<p role="alert">{result.errors[q.id]}</p>:null}
      </div>)}
      <button type="submit" className="secondary-button">Submit observation</button>
      <button type="button" className="secondary-button" onClick={()=>{setAnswers({});setAttempted(false);setMessage("");}}>Reset form</button>
    </form>
    {message?<p role="status">{message}</p>:null}
    <h3>Recent submitted forms</h3>
    {(profile.formSubmissions??[]).slice(-5).reverse().map(s=><details key={s.id}><summary>{s.template?.title} — {new Date(s.recordedAt).toLocaleString()}</summary>
      <dl>{visibleQuestions(s.template,s.answers).filter(({question:q})=>Object.hasOwn(s.answers,q.id)).map(({question:q})=>{
        const v=s.answers[q.id];
        const text=q.type==="quantity"?v.originalValue+" "+units[v.originalUnit].label:q.type==="choice"?q.options.find(o=>o.value===v)?.label:String(v);
        return <div key={q.id}><dt>{q.label}</dt><dd>{text}</dd></div>;
      })}</dl>
    </details>)}
  </section>;
}
