import { useState } from "react";
import RecordingReceipt from "./RecordingReceipt.jsx";
import { careKinds, careSources, careStatuses, createCareObservation } from "../../utils/careObservations.js";
import { convertMeasurement, volumeUnit } from "../../utils/measurement.js";
import { createId } from "../../utils/formatters.js";

const labels = {slept:"Slept",awake:"Awake",ate:"Ate",drank:"Drank",occurred:"Occurred",
  none:"Did not occur",unknown:"Not sure / unknown",completed:"Completed","not-completed":"Not completed"};
const memberKinds = ["sleep","meal","drink","bowel"];
const sources = {member:["member","assisted"],staff:["observed","reported","other","unspecified"]};

export default function CareObservationForm({channel,unitSystem,onRecord,memberName,savedRecords,visibleRecords}) {
  const [kind,setKind] = useState("sleep");
  const [source,setSource] = useState(channel==="member"?"member":"");
  const [status,setStatus] = useState("");
  const [amount,setAmount] = useState("");
  const [unit,setUnit] = useState(volumeUnit(unitSystem));
  const [when,setWhen] = useState("");
  const [notes,setNotes] = useState("");
  const [feedback,setFeedback] = useState(null);
  const [receiptId,setReceiptId]=useState(null);
  const receipt=savedRecords?.find(r=>r.id===receiptId);
  const member = channel === "member";
  const quantitative = (kind==="sleep"&&status==="slept") || (kind==="meal"&&status==="ate") || (kind==="drink"&&status==="drank");
  function submit(event) {
    event.preventDefault();
    try {
      const now = Date.now();
      const input = {id:createId("care"),kind,source,status,occurredAt:when?new Date(when).getTime():now,
        recordedAt:now,notes,sleepMinutes:amount,mealPercent:amount,quantity:{value:amount,unit}};
      createCareObservation(input);
      onRecord(input);
      setStatus("");setAmount("");setWhen("");setNotes("");
      if(!member)setSource("");
      setReceiptId(input.id);
      setFeedback(savedRecords?null:{text:member?"Your report was saved.":"Observation saved."});
    } catch(error) {setFeedback({error:true,text:error.message});}
  }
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
      {(member?memberKinds:Object.keys(careKinds)).map(k=><button type="button" key={k} aria-pressed={kind===k} data-care-kind={k} className="secondary-button" onClick={()=>{setKind(k);setStatus("");setAmount("");setFeedback(null);}}>{careKinds[k]}</button>)}
    </div></fieldset>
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
    <button type="submit" className="primary-wide-button" disabled={!status||!source}>{member?"Save my report":"Save observation"}</button>
    {receipt&&!feedback?.error?<RecordingReceipt className="af-care-receipt" heading={(member?"Your report was saved":"Observation saved")+": "+careKinds[receipt.kind]+" — "+labels[receipt.status]+(memberName?" — "+memberName:"")} recordedAt={receipt.recordedAt}>
      <small>Occurred {new Date(receipt.occurredAt).toLocaleString()} · {careSources[receipt.source]}.</small>
      {visibleRecords?<small>{visibleRecords.some(r=>r.id===receipt.id)?"Included in the selected report.":"Outside the selected report filter."}</small>:null}
    </RecordingReceipt>:null}
    {feedback?<p role={feedback.error?"alert":"status"}>{feedback.text}</p>:null}
  </form>;
}
