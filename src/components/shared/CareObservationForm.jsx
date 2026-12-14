/** Controlled observation entry for member or staff. Local drafts are distinct from persisted records; explicit source, status and plan link are validated before the onRecord callback. */
import { useState } from "react";
import RecordingReceipt from "./RecordingReceipt.jsx";
import { careKinds, careSources, careStatuses, createCareObservation } from "../../utils/careObservations.js";
import { convertMeasurement, volumeUnit } from "../../utils/measurement.js";
import { createId } from "../../utils/formatters.js";
import {eligibleCarePlans,carePlanLink} from "../../utils/carePlanRegister.js";

const labels = {slept:"Slept",awake:"Awake",ate:"Ate",drank:"Drank",occurred:"Occurred",
  independent:"Independent",verbal:"Verbal prompting",gesture:"Gesture prompting",model:"Modeling",physical:"Physical assistance",declined:"Declined",
  none:"Did not occur",unknown:"Not sure / unknown",completed:"Completed","not-completed":"Not completed"};
const memberKinds = ["sleep","meal","drink","bowel","task-assistance"];
const sources = {member:["member","assisted"],staff:["observed","reported","other","unspecified"]};

/** Capture explicit member or staff reports; callbacks persist validated records, not checklist changes. */
export default function CareObservationForm({channel,unitSystem,onRecord,memberName,savedRecords,visibleRecords,planRevisions}) {
  const [kind,setKind] = useState("sleep");
  const [source,setSource] = useState(channel==="member"?"member":"");
  const [status,setStatus] = useState("");
  const [amount,setAmount] = useState("");
  const [unit,setUnit] = useState(volumeUnit(unitSystem));
  const [when,setWhen] = useState("");
  const [notes,setNotes] = useState("");
  const [task,setTask] = useState("");
  const [planReference,setPlanReference] = useState("");
  const [planId,setPlanId]=useState("");
  const [feedback,setFeedback] = useState(null);
  const [receiptId,setReceiptId]=useState(null);
  const receipt=savedRecords?.find(r=>r.id===receiptId);
  const member = channel === "member";
  const now=Date.now();
  const eligible=member?[]:eligibleCarePlans(planRevisions,kind,when?new Date(when).getTime():now,now);
  const selectedPlan=eligible.find(row=>row.id===planId);
  const stalePlan=Boolean(planId&&!selectedPlan);
  const quantitative = (kind==="sleep"&&status==="slept") || (kind==="meal"&&status==="ate") || (kind==="drink"&&status==="drank");
  /** Capture actual recording time, validate the chosen source and submit only on an explicit action. */

  /** Validate the submitted draft and pass an explicit observation to the owning record handler. */
  function submit(event) {
    event.preventDefault();
    try {
      const now = Date.now();
      const input = {id:createId("care"),kind,source,status,occurredAt:when?new Date(when).getTime():now,
        recordedAt:now,notes,task,planReference,sleepMinutes:amount,mealPercent:amount,quantity:{value:amount,unit}};
      if(planId){
        const plan=eligibleCarePlans(planRevisions,kind,input.occurredAt,input.recordedAt).find(row=>row.id===planId);
        if(!plan)throw Error("Plan revision is no longer eligible; clear the link or choose another");
        input.planLink=carePlanLink(plan);
      }
      createCareObservation(input);
      onRecord(input);
      setStatus("");setAmount("");setWhen("");setNotes("");setTask("");setPlanReference("");setPlanId("");
      if(!member)setSource("");
      setReceiptId(input.id);
      setFeedback(savedRecords?null:{text:member?"Your report was saved.":"Observation saved."});
    } catch(error) {setFeedback({error:true,text:error.message});}
  }
  /** Convert the entered amount on an explicit unit change. */

  /** Change measurement display unit using the existing conversion rules. */
  function changeUnit(next) {
    if(amount.trim()) {
      try {setAmount(String(convertMeasurement(amount,unit,next)));}
      catch {setAmount("");}
    }
    setUnit(next);
  }
  return <form className="panel af-care-form" onSubmit={submit} aria-label={member?"My care report":"Staff care observation"}>
    <p>{member?"Share what you want to report. Staff can see saved reports in this demo. You can choose not to answer.":"Choose the actual information source. A member's account is not direct staff observation."}</p>
    {!member&&memberName?<p className="field-help">Recording for <strong>{memberName}</strong>. The report date below does not change this observation's time.</p>:null}
    <fieldset className="af-care-choice"><legend>What are you reporting?</legend><div className="af-care-kind-grid">
      {(member?memberKinds:Object.keys(careKinds)).map(k=><button type="button" key={k} aria-pressed={kind===k} data-care-kind={k} className="secondary-button" onClick={()=>{setKind(k);setStatus("");setAmount("");setTask("");setPlanReference("");setPlanId("");setFeedback(null);}}>{careKinds[k]}</button>)}
    </div></fieldset>
    {kind==="task-assistance"?<div className="af-adaptive-fields af-task-assistance-fields">
      <label>Task or skill <input className="af-assistance-task" required maxLength={200} value={task} onChange={e=>setTask(e.target.value)}/></label>
      <p className="field-help">Record what was reported or directly observed, not checklist completion. {member?"You can choose not to report.":"A reference identifies an existing plan; this demo does not verify approval or supply clinical instructions."}</p>
    </div>:null}
    {!member&&kind!=="bed-check"?<div>
      <label>Existing approved care-plan reference (optional) <input className="af-assistance-plan" maxLength={200} value={planReference} onChange={e=>setPlanReference(e.target.value)}/></label>
      <p className="field-help">Enter the existing plan identifier and revision if known. This is an external reference, not verification of approval or clinical instructions.</p>
    </div>:null}
    <label>Information source <select required value={source} onChange={e=>setSource(e.target.value)}>
      {!member?<option value="">Choose how you know</option>:null}
      {sources[channel].map(s=><option key={s} value={s}>{careSources[s]}</option>)}
    </select></label>
    <label>What happened? <select required value={status} onChange={e=>{setStatus(e.target.value);setAmount("");}}>
      <option value="">Choose an answer</option>{careStatuses(kind).map(s=><option key={s} value={s}>{labels[s]}</option>)}
    </select></label>
    {quantitative?<label>{kind==="sleep"?"Sleep duration (minutes, optional)":kind==="meal"?"Food consumed (%, optional)":"Amount drunk (optional)"} <input type="number" min="0" step={kind==="sleep"?1:"any"} value={amount} onChange={e=>setAmount(e.target.value)}/></label>:null}
    {quantitative&&kind==="drink"?<label>Volume unit <select value={unit} onChange={e=>changeUnit(e.target.value)}><option value="us_fl_oz">US fl oz</option><option value="mL">mL</option></select></label>:null}
    <details className="af-care-extra"><summary>Optional time and notes{when||notes?" (entered)":""}</summary><label>When did it happen? (defaults to now) <input type="datetime-local" value={when} onChange={e=>setWhen(e.target.value)}/></label>
    <label>Anything else? <textarea maxLength={2000} value={notes} onChange={e=>setNotes(e.target.value)}/></label></details>
    {!member&&kind!=="bed-check"&&(eligible.length>0||planId)?<div className="af-plan-link">
      <label>Reviewed plan reference (optional) <select value={planId} onChange={e=>setPlanId(e.target.value)}><option value="">No linked revision</option>{stalePlan?<option value={planId}>Previously selected revision is unavailable</option>:null}{/* Offer only exact eligible revisions; no default selection. */}{eligible.map(row=><option key={row.id} value={row.id}>{row.reference} · revision {row.revision}</option>)}</select></label>
      <p className="field-help">{stalePlan?"Clear the link or choose another revision. You can still record factual observations without a link.":"Optional external reference; review is not verified clinical approval."}</p>
      {selectedPlan?.reviewDueAt!==undefined&&selectedPlan.reviewDueAt<now?<p role="status">Review due date has passed; confirm the external plan with the care team.</p>:null}
    </div>:null}
    <button type="submit" className="primary-wide-button" disabled={!status||!source||stalePlan||(kind==="task-assistance"&&!task.trim())}>{member?"Save my report":"Save observation"}</button>
    {receipt&&!feedback?.error?<RecordingReceipt className="af-care-receipt" heading={(member?"Your report was saved":"Observation saved")+": "+careKinds[receipt.kind]+" — "+labels[receipt.status]+(memberName?" — "+memberName:"")} recordedAt={receipt.recordedAt}>
      {receipt.task?<small>Task: {receipt.task}</small>:null}{receipt.planReference?<small>Plan reference: {receipt.planReference}</small>:null}
      {receipt.planLink?<small>Linked reference: {receipt.planLink.reference} · revision {receipt.planLink.revision} (client-entered review)</small>:null}
      <small>Occurred {new Date(receipt.occurredAt).toLocaleString()} · {careSources[receipt.source]}.</small>
      {visibleRecords?<small>{visibleRecords.some(r=>r.id===receipt.id)?"Included in the selected report.":"Outside the selected report filter."}</small>:null}
    </RecordingReceipt>:null}
    {feedback?<p role={feedback.error?"alert":"status"}>{feedback.text}</p>:null}
  </form>;
}
