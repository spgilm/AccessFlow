import { useState, useEffect, useRef } from "react";
import RecordingReceipt from "../../shared/RecordingReceipt.jsx";
import {normalizeReviewSessionContext} from "../../../utils/reviewSessionContext.js";
import { conditionalFormTemplates } from "../../../data/conditionalFormTemplates.js";
import { availableTemplates, normalizeFormWorkspace, findDraft, setDraftAnswer, clearDraft, publishTemplate, saveDesignerDraft, clearDesignerDraft } from "../../../utils/formWorkspace.js";
import FormDesigner from "./FormDesigner.jsx";
import { createSubmission, validateAnswers, visibleQuestions, adjustCount, publishedSchemaStatus } from "../../../utils/conditionalForms.js";
import { createId } from "../../../utils/formatters.js";
import { convertMeasurement, units } from "../../../utils/measurement.js";
import { elapsedMilliseconds, trackingForProfile } from "../../../utils/tracking.js";

function QuestionInput({question:q,value,onChange,tracking,inputId,error}) {
  const accessibility={"aria-invalid":error?true:undefined,"aria-describedby":error?inputId+"-error":undefined};
  if(q.type==="choice") return <select id={inputId} {...accessibility} value={value??""} onChange={e=>onChange(e.target.value)}>
    <option value="">Select an answer</option>{q.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
  </select>;
  if(q.type==="text") return <textarea id={inputId} {...accessibility} value={value??""} onChange={e=>onChange(e.target.value)}/>;
  if(q.type==="quantity") {
    const preferred=tracking.unitSystem==="us"?"us_fl_oz":"mL";
    const unit=value?.unit??(q.units.includes(preferred)?preferred:q.units[0]);
    return <div className="row-actions">
      <input id={inputId} {...accessibility} type="number" step="any" value={value?.value??""} onChange={e=>onChange({unit,value:e.target.value})}/>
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
    <input id={inputId} {...accessibility} type="number" step={integer?1:"any"} min={q.min??(integer?0:undefined)} max={q.max} value={value??""} onChange={e=>onChange(e.target.value)}/>
    {q.type==="count"?<div className="row-actions">
      <button type="button" className="secondary-button" aria-label={"Decrease "+q.label} onClick={()=>onChange(adjustCount(q,value,-1))}>−1</button>
      <button type="button" className="secondary-button" aria-label={"Increase "+q.label} onClick={()=>onChange(adjustCount(q,value,1))}>+1</button>
    </div>:null}
    {q.type==="duration"&&tracking.timers.some(t=>t.endedAt!==null)?<label>Copy duration from a stopped event timer
      <select value="" onChange={e=>{const t=tracking.timers.find(t=>t.id===e.target.value);if(t?.endedAt!==null&&t)onChange(Math.floor(elapsedMilliseconds(t,t.endedAt)/1000));}}>
        <option value="">Choose a timer</option>{tracking.timers.filter(t=>t.endedAt!==null).map(t=><option key={t.id} value={t.id}>{t.label} — {new Date(t.startedAt).toLocaleString()}</option>)}
      </select>
    </label>:null}
  </div>;
}
export default function ConditionalFormsPanel({profile,onSaveSubmission,onUpdateFormWorkspace,reviewContext}) {
  const [templateId,setTemplateId]=useState(conditionalFormTemplates[0].id);
  const [version,setVersion]=useState(null);
  const workspace=normalizeFormWorkspace(profile?.formWorkspace);
  const templates=availableTemplates(workspace);
  const choices=[...templates,...workspace.templates.filter(t=>!templates.some(latest=>latest.id===t.id&&latest.version===t.version)&&findDraft(workspace,t))];
  const [attempted,setAttempted]=useState(false);
  const [message,setMessage]=useState(""),[resetTarget,setResetTarget]=useState(null),[receiptId,setReceiptId]=useState(null);
  const receipt=profile?.formSubmissions?.find(s=>s.id===receiptId);
  const keepDraftButton=useRef(null),resetButton=useRef(null);
  useEffect(()=>{if(resetTarget)keepDraftButton.current?.focus();},[resetTarget]);
  const template=choices.find(t=>t.id===templateId&&(version===null||t.version===version))??templates[0];
  const draft=findDraft(workspace,template);
  const answers=draft?.answers??{};
  const tracking=trackingForProfile(profile);
  const fields=visibleQuestions(template,answers);
  const result=validateAnswers(template,answers);
  if(!profile)return null;
  function submit(e) {
    e.preventDefault();setAttempted(true);
    if(!result.valid){
      const first=fields.find(({question:q})=>Object.hasOwn(result.errors,q.id));
      if(first)document.getElementById("conditional-"+first.question.id)?.focus();
      return;
    }
    const metadata={id:draft?.id??createId("form"),recordedAt:Date.now(),draftUpdatedAt:draft?.updatedAt??null,draftRevision:draft?.revision??0};
    try{createSubmission(template,answers,metadata);
    onSaveSubmission(template,metadata);setAttempted(false);setResetTarget(null);setReceiptId(metadata.id);setMessage("");}catch(error){setMessage(error.message);}
  }
  return <section className="panel af-conditional-forms" aria-label="Conditional documentation forms">
    <h2>Conditional documentation forms</h2>
    <p className="field-help">Fictional observations only. Changing an answer removes any now-hidden follow-up answers.</p>
    <FormDesigner templates={templates.map(t=>({...t,custom:workspace.templates.some(x=>x.id===t.id)}))} savedDraft={workspace.designerDraft} onSaveDraft={candidate=>onUpdateFormWorkspace(current=>saveDesignerDraft(current,candidate))} onDiscardDraft={()=>onUpdateFormWorkspace(clearDesignerDraft)} onPublish={candidate=>onUpdateFormWorkspace(current=>publishTemplate(current,candidate,profile.formSubmissions??[]))}/>
    <label>Form template <select className="af-form-template-select" value={template.id+":"+template.version} onChange={e=>{const selected=choices.find(t=>t.id+":"+t.version===e.target.value);if(selected){setTemplateId(selected.id);setVersion(selected.version);}setAttempted(false);setResetTarget(null);setMessage("");}}>
      {choices.map(t=><option key={t.id+":"+t.version} value={t.id+":"+t.version}>{t.title} (v{t.version}){findDraft(workspace,t)?" — draft":""}</option>)}
    </select></label>
    {workspace.drafts.length?<details className="af-form-draft-index"><summary>Unfinished drafts ({workspace.drafts.length})</summary>{workspace.drafts.map(d=>{const t=choices.find(x=>x.id+":"+x.version===d.templateKey);return t?<div key={d.id} className="row-actions"><span>{t.title} (v{t.version}) · {new Date(d.updatedAt).toLocaleString()}</span><button type="button" className="secondary-button" onClick={()=>{setTemplateId(t.id);setVersion(t.version);setAttempted(false);setResetTarget(null);setMessage("");}}>Resume {t.title} v{t.version}</button></div>:null;})}</details>:null}
    {draft?<p role="status">Draft stored in this profile. Last updated {new Date(draft.updatedAt).toLocaleString()}. Unfinished answers are not submitted observations.</p>:null}
    <p className="field-help">Recording for <strong>{profile.name}</strong>. New submissions use the actual submission time.</p>
    <p className="af-form-version-note">Published version {template.version} · Submission retains this exact schema.</p>
    {reviewContext?<p className="field-help">Admitted account context will be recorded with the submission; client-recorded metadata is not server-verified audit evidence.</p>:null}
    <form className="af-observation-form" noValidate onSubmit={submit}>
      {fields.map(({question:q,depth})=><div key={q.id} className={"af-form-question"+(depth?" af-form-followup":"")} style={{"--af-question-depth":Math.min(depth,4)}}>
        <label htmlFor={"conditional-"+q.id}>{q.label}{q.required?" (required)":""}</label>
        <QuestionInput error={attempted?result.errors[q.id]:undefined} inputId={"conditional-"+q.id} question={q} value={answers[q.id]} tracking={tracking} onChange={value=>{const entry={id:createId("form"),questionId:q.id,value,now:Date.now()};onUpdateFormWorkspace(current=>setDraftAnswer(current,template,entry));setMessage("");}}/>
        {attempted&&result.errors[q.id]?<p id={"conditional-"+q.id+"-error"} className="form-error" role="alert">{result.errors[q.id]}</p>:null}
      </div>)}
      <div className="row-actions"><button type="submit" className="secondary-button">Submit observation</button>
      <button type="button" className="secondary-button" ref={resetButton} disabled={!draft} onClick={()=>{setResetTarget({...draft});setMessage("");}}>Reset form</button></div>
      {resetTarget&&resetTarget.templateKey===template.id+":"+template.version?<section className="af-form-reset-confirm" aria-label="Confirm draft reset" onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();setResetTarget(null);setMessage("Draft retained.");resetButton.current?.focus();}}}><p>Discard the saved answers for {template.title} (v{template.version})? Submitted observations are not affected.</p><div className="row-actions"><button type="button" className="secondary-button" ref={keepDraftButton} onClick={()=>{setResetTarget(null);setMessage("Draft retained.");resetButton.current?.focus();}}>Keep draft</button><button type="button" className="secondary-button" onClick={()=>{if(draft?.id!==resetTarget.id||draft.updatedAt!==resetTarget.updatedAt||(draft.revision??0)!==(resetTarget.revision??0)){setMessage("Draft changed. Review the current answers before resetting.");setResetTarget(null);resetButton.current?.focus();return;}onUpdateFormWorkspace(current=>clearDraft(current,template,resetTarget));setResetTarget(null);setAttempted(false);setMessage("Draft reset.");document.getElementById("conditional-"+template.questions[0]?.id)?.focus();}}>Discard saved answers</button></div></section>:null}
    </form>
    {receipt?<RecordingReceipt className="af-form-receipt" heading={"Fictional form submitted. "+profile.name+" — "+receipt.template.title+" (v"+receipt.templateVersion+")"} recordedAt={receipt.recordedAt}><small>Published schema and submitted answers retained. Unfinished drafts are separate.</small></RecordingReceipt>:null}
    {message?<p role="status">{message}</p>:null}
    <h3>Recent submitted forms</h3>
    {(profile.formSubmissions??[]).slice(-5).reverse().map(s=><SubmittedForm key={s.id} submission={s} published={workspace.templates}/>)}
    {(profile.formSubmissions??[]).length>5?<details className="af-older-submissions"><summary>Older submitted forms ({profile.formSubmissions.length-5})</summary>{profile.formSubmissions.slice(0,-5).reverse().map(s=><SubmittedForm key={s.id} submission={s} published={workspace.templates}/>)}</details>:null}
  </section>;
}

function SubmittedForm({submission:s,published}){
 const status=publishedSchemaStatus(s.template,published);
 return <details className="af-submitted-form" data-submission-id={s.id}><summary>{s.template?.title} (v{s.templateVersion}) — {new Date(s.recordedAt).toLocaleString()}</summary>
  <p className="af-form-history-schema">{status==="published"?"Matches the retained published version.":status==="historical"?"Historical schema retained; matching publication unavailable.":"Schema conflicts with the retained published version. Review the original backup."} Submitted answers are read-only.</p>
  {normalizeReviewSessionContext(s.sessionContext)?<p className="af-form-submission-provenance">{s.sessionContext.role} account {s.sessionContext.userId} · client-recorded session context; not server-verified</p>:null}
  <dl>{visibleQuestions(s.template,s.answers).filter(({question:q})=>Object.hasOwn(s.answers,q.id)).map(({question:q})=>{
   const v=s.answers[q.id];
   const text=q.type==="quantity"?v.originalValue+" "+units[v.originalUnit].label:q.type==="choice"?q.options.find(o=>o.value===v)?.label:String(v);
   return <div key={q.id}><dt>{q.label}</dt><dd>{text}</dd></div>;
  })}</dl>
 </details>;
}
