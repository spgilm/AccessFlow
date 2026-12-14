/** Fictional training assignment interface. Explicit actions operate on identified assignment rows through the supplied training-state contract. */
import {useState} from "react";
import {createId} from "../../../utils/formatters.js";
import {createTrainingAssignment,trainingAssignmentStatus,trainingValidity} from "../../../utils/trainingAssignments.js";
import {localDateKey,reportingWindow} from "../../../utils/careSchedule.js";

export default function TrainingAssignments({modules,selectedModule,assignments,attempts,onAssign,onCancel}){
  const [participant,setParticipant]=useState("Demo staff");
  const [due,setDue]=useState(()=>localDateKey(Date.now()));
  const [validDays,setValidDays]=useState("");
  const [feedback,setFeedback]=useState("");
  const [error,setError]=useState("");
  return <details className="af-training-assignments"><summary>Training assignments ({assignments.length})</summary>
    <p>Assign the selected module version to a fictional staff alias. Only a matching passed attempt at or after assignment counts. This is not verified employee identity.</p>
    <form className="af-training-form" onSubmit={event=>{
      event.preventDefault();
      try{
        const row=createTrainingAssignment(modules,{id:createId("training-assignment"),moduleId:selectedModule.id,moduleVersion:selectedModule.version,participant,assignedAt:Date.now(),dueAt:reportingWindow(due,"day").end-1,validDays:validDays===""?null:Number(validDays)});
        onAssign(row);setFeedback("Training assignment saved.");setError("");
      }catch(e){setError(e.message);setFeedback("");}
    }}>
      <p>Module: <strong>{selectedModule.title} (v{selectedModule.version})</strong></p>
      <div className="af-adaptive-fields"><label>Fictional staff alias<input required maxLength={80} value={participant} onChange={e=>setParticipant(e.target.value)}/></label>
        <label>Due date<input required type="date" min={localDateKey(Date.now())} value={due} onChange={e=>setDue(e.target.value)}/></label>
        <label>Renew after (days, optional)<input type="number" min="1" max="3650" value={validDays} onChange={e=>setValidDays(e.target.value)}/></label></div>
      <button type="submit" className="secondary-button">Assign training</button>
      {feedback?<p role="status">{feedback}</p>:null}{error?<p role="alert">{error}</p>:null}
    </form>
    <ul className="af-training-history">{assignments.slice().reverse().map(row=>{
      const now=Date.now(),status=trainingAssignmentStatus(row,attempts,now),validity=trainingValidity(row,attempts,now);
      return <li key={row.id}><strong>{row.participant} · {modules.find(m=>m.id===row.moduleId&&m.version===row.moduleVersion)?.title} (v{row.moduleVersion})</strong>
        <span>{status} · Due {new Date(row.dueAt).toLocaleDateString()}</span>
        {validity.validUntil!==null?<span>{validity.status} · Expires {new Date(validity.validUntil).toLocaleString()}</span>:validity.status==="No renewal interval"?<span>Passed; no renewal interval configured</span>:null}
        {status==="Assigned"||status==="Past due"?<button type="button" className="secondary-button" onClick={()=>onCancel(row.id)}>Cancel assignment</button>:null}
      </li>;
    })}</ul>
  </details>;
}
