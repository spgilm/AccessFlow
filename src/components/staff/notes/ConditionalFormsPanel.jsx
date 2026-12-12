/** Conditional form orchestration; delegates input and historical rendering. */
import {useState,useEffect,useRef} from "react";
import RecordingReceipt from "../../shared/RecordingReceipt.jsx";
import {conditionalFormTemplates} from "../../../data/conditionalFormTemplates.js";
import {availableTemplates,normalizeFormWorkspace,findDraft,setDraftAnswer,setDraftObservation,clearDraft,publishTemplate,saveDesignerDraft,clearDesignerDraft} from "../../../utils/formWorkspace.js";
import FormDesigner from "./FormDesigner.jsx";
import {createSubmission,validateAnswers,visibleQuestions} from "../../../utils/conditionalForms.js";
import {createId} from "../../../utils/formatters.js";
import {trackingForProfile} from "../../../utils/tracking.js";
import {unfinishedDraftSummary} from "../../../utils/workspaceReview.js";
import {QuestionInput} from "./ConditionalQuestionInput.jsx";
import {SubmittedForm} from "./SubmittedForm.jsx";
import FormObservationContext from "./FormObservationContext.jsx";
import {emptyObservationContext,buildObservationContext} from "../../../utils/formObservationContext.js";
// Coordinate published selection, explicit submission, draft reset and receipt through callbacks.
export default function ConditionalFormsPanel({profile,onSaveSubmission,onUpdateFormWorkspace,reviewContext}) {
  const [templateId,setTemplateId]=useState(conditionalFormTemplates[0].id);
  const [version,setVersion]=useState(null);
  const workspace=normalizeFormWorkspace(profile?.formWorkspace);
  const templates=availableTemplates(workspace);
  const unfinished=unfinishedDraftSummary(workspace);
  // Include latest versions and older versions only when an unfinished draft exists.
  const choices=[...templates,...workspace.templates.filter(t=>!templates.some(latest=>latest.id===t.id&&latest.version===t.version)&&findDraft(workspace,t))];
  const [attempted,setAttempted]=useState(false);
  const [message,setMessage]=useState(""),[resetTarget,setResetTarget]=useState(null),[receiptId,setReceiptId]=useState(null);
  // Resolve receipt from committed profile submissions by identity.
  const receipt=profile?.formSubmissions?.find(s=>s.id===receiptId);
  const keepDraftButton=useRef(null),resetButton=useRef(null);
  useEffect(()=>{if(resetTarget)keepDraftButton.current?.focus();},[resetTarget]);
  // Resolve selected published version before deriving applicable fields.
  const template=choices.find(t=>t.id===templateId&&(version===null||t.version===version))??templates[0];
  const draft=findDraft(workspace,template);
  const answers=draft?.answers??{};
  const observation=draft?.observationDraft??emptyObservationContext();
  const tracking=trackingForProfile(profile);
  const fields=visibleQuestions(template,answers);
  const result=validateAnswers(template,answers);
  if(!profile)return null;
  /** Persist context edits with the same version identity and revision guard as answers. */
  function changeObservation(entry){
    const input={id:createId("form"),entry,now:Date.now(),expected:{id:draft?.id??null,updatedAt:draft?.updatedAt??null,revision:draft?.revision??0}};
    try{setDraftObservation(workspace,template,input);onUpdateFormWorkspace(current=>setDraftObservation(current,template,input));setMessage("");}catch(error){setMessage(error.message);}
  }
  // Require valid applicable answers, focus first invalid field and pass actual time plus draft metadata.
  function submit(e) {
    e.preventDefault();setAttempted(true);
    if(!result.valid){
      // Find the first invalid question in visible order for focus.
      const first=fields.find(({question:q})=>Object.hasOwn(result.errors,q.id));
      if(first)document.getElementById("conditional-"+first.question.id)?.focus();
      return;
    }
    const metadata={id:draft?.id??createId("form"),recordedAt:Date.now(),draftUpdatedAt:draft?.updatedAt??null,draftRevision:draft?.revision??0};
    try{metadata.observation=buildObservationContext(template,observation,profile.carePlanRevisions,metadata.recordedAt);createSubmission(template,answers,metadata);
    onSaveSubmission(template,metadata);setAttempted(false);setResetTarget(null);setReceiptId(metadata.id);setMessage("");}catch(error){setMessage(error.message);}
  }
  return <section className="panel af-conditional-forms" aria-label="Conditional documentation forms">
    <h2>Conditional documentation forms</h2>
    <p className="field-help">Fictional observations only. Changing an answer removes any now-hidden follow-up answers.</p>
    <FormDesigner templates={templates.map(t=>({...t,custom:workspace.templates.some(x=>x.id===t.id)}))} savedDraft={workspace.designerDraft} onSaveDraft={candidate=>onUpdateFormWorkspace(current=>saveDesignerDraft(current,candidate))} onDiscardDraft={()=>onUpdateFormWorkspace(clearDesignerDraft)} onPublish={candidate=>onUpdateFormWorkspace(current=>publishTemplate(current,candidate,profile.formSubmissions??[]))}/>
    <label>Form template <select className="af-form-template-select" value={template.id+":"+template.version} onChange={e=>{const selected=choices.find(t=>t.id+":"+t.version===e.target.value);if(selected){setTemplateId(selected.id);setVersion(selected.version);}setAttempted(false);setResetTarget(null);setMessage("");}}>
      {/* Render selectable versions with draft indicators. */}
      {choices.map(t=><option key={t.id+":"+t.version} value={t.id+":"+t.version}>{t.title} (v{t.version}){findDraft(workspace,t)?" — draft":""}</option>)}
    </select></label>
    {/* Render unfinished drafts by stable version key. */}
    {workspace.drafts.length?<details className="af-form-draft-index"><summary>Unfinished drafts ({workspace.drafts.length})</summary><p className="field-help">{unfinished.contextOnly} context-only · {unfinished.withAnswers} with answers · {unfinished.empty} empty drafts. All dates; not submitted observations.</p>{workspace.drafts.map(d=>{const t=choices.find(x=>x.id+":"+x.version===d.templateKey);return t?<div key={d.id} className="row-actions"><span>{t.title} (v{t.version}) · {new Date(d.updatedAt).toLocaleString()} · {Object.keys(d.answers).length} entered answers{d.observationDraft?.enabled?" · Context entered":""}</span><button type="button" className="secondary-button" onClick={()=>{setTemplateId(t.id);setVersion(t.version);setAttempted(false);setResetTarget(null);setMessage("");}}>Resume {t.title} v{t.version}</button></div>:null;})}</details>:null}
    {draft?<p role="status">Draft stored in this profile. Last updated {new Date(draft.updatedAt).toLocaleString()}. Unfinished answers are not submitted observations.</p>:null}
    <p className="field-help">Recording for <strong>{profile.name}</strong>. New submissions use the actual submission time.</p>
    <p className="af-form-version-note">Published version {template.version} · Submission retains this exact schema.{template.observationCategory?" · Configured observation category":""}</p>
    {reviewContext?<p className="field-help">Admitted account context will be recorded with the submission; client-recorded metadata is not server-verified audit evidence.</p>:null}
    <form className="af-observation-form" noValidate onSubmit={submit}>
      {/* Render applicable questions in schema order with depth and error associations. */}
      {fields.map(({question:q,depth})=><div key={q.id} className={"af-form-question"+(depth?" af-form-followup":"")} style={{"--af-question-depth":Math.min(depth,4)}}>
        <label htmlFor={"conditional-"+q.id}>{q.label}{q.required?" (required)":""}</label>
        <QuestionInput error={attempted?result.errors[q.id]:undefined} inputId={"conditional-"+q.id} question={q} value={answers[q.id]} tracking={tracking} onChange={value=>{const entry={id:createId("form"),questionId:q.id,value,now:Date.now()};onUpdateFormWorkspace(current=>setDraftAnswer(current,template,entry));setMessage("");}}/>
        {attempted&&result.errors[q.id]?<p id={"conditional-"+q.id+"-error"} className="form-error" role="alert">{result.errors[q.id]}</p>:null}
      </div>)}
      <FormObservationContext template={template} entry={observation} onChange={changeObservation} revisions={profile.carePlanRevisions}/>
      <div className="row-actions"><button type="submit" className="secondary-button">Submit observation</button>
      <button type="button" className="secondary-button" ref={resetButton} disabled={!draft} onClick={()=>{setResetTarget({...draft});setMessage("");}}>Reset form</button></div>
      {resetTarget&&resetTarget.templateKey===template.id+":"+template.version?<section className="af-form-reset-confirm" aria-label="Confirm draft reset" onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();setResetTarget(null);setMessage("Draft retained.");resetButton.current?.focus();}}}><p>Discard the saved answers and observation context for {template.title} (v{template.version})? Submitted observations are not affected.</p><div className="row-actions"><button type="button" className="secondary-button" ref={keepDraftButton} onClick={()=>{setResetTarget(null);setMessage("Draft retained.");resetButton.current?.focus();}}>Keep draft</button><button type="button" className="secondary-button" onClick={()=>{if(draft?.id!==resetTarget.id||draft.updatedAt!==resetTarget.updatedAt||(draft.revision??0)!==(resetTarget.revision??0)){setMessage("Draft changed. Review the current answers before resetting.");setResetTarget(null);resetButton.current?.focus();return;}onUpdateFormWorkspace(current=>clearDraft(current,template,resetTarget));setResetTarget(null);setAttempted(false);setMessage("Draft reset.");document.getElementById("conditional-"+template.questions[0]?.id)?.focus();}}>Discard saved answers</button></div></section>:null}
    </form>
    {receipt?<RecordingReceipt className="af-form-receipt" heading={"Fictional form submitted. "+profile.name+" — "+receipt.template.title+" (v"+receipt.templateVersion+")"} recordedAt={receipt.recordedAt}><small>Published schema and submitted answers retained. Unfinished drafts are separate.</small>{receipt.observation?<small>Occurred {new Date(receipt.observation.occurredAt).toLocaleString()}{receipt.observation.planLink?" · Linked reference: "+receipt.observation.planLink.reference+" · revision "+receipt.observation.planLink.revision:""}</small>:null}</RecordingReceipt>:null}
    {message?<p role="status">{message}</p>:null}
    <h3>Recent submitted forms</h3>
    {/* Display recent records newest first from a copied slice. */}
    {(profile.formSubmissions??[]).slice(-5).reverse().map(s=><SubmittedForm key={s.id} submission={s} published={workspace.templates} planRevisions={profile.carePlanRevisions}/>)}
    {/* Display older records separately without altering source order. */}
    {(profile.formSubmissions??[]).length>5?<details className="af-older-submissions"><summary>Older submitted forms ({profile.formSubmissions.length-5})</summary>{profile.formSubmissions.slice(0,-5).reverse().map(s=><SubmittedForm key={s.id} submission={s} published={workspace.templates} planRevisions={profile.carePlanRevisions}/>)}</details>:null}
  </section>;
}
