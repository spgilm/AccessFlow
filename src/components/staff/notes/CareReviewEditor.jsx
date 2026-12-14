/** Advisory review and addendum editor. Local reason and disposition are submitted against exact observation IDs; originals and source totals remain unchanged. */
import {useState} from "react";
import {createId} from "../../../utils/formatters.js";
import {dispositionLabels,reviewerLabel} from "../../../utils/careReviewEvents.js";

export default function CareReviewEditor({history,observationId,otherId,onRecord}){
 const pair=otherId!==undefined;
 const [decision,setDecision]=useState("uncertain");
 const [note,setNote]=useState("");
 const [message,setMessage]=useState("");
 const latest=history.at(-1);
 function save(event){
  event.preventDefault();
  if(!note.trim()){setMessage("Enter a reason or addendum.");return;}
  try{onRecord({id:createId("care-review"),type:pair?"disposition":"addendum",observationId,otherId,disposition:decision,note,recordedAt:Date.now()});}catch(error){setMessage(error.message);return;}
  setNote("");setMessage(pair?"Review decision recorded. Originals and totals unchanged.":"Addendum recorded. Original unchanged.");
 }
 return <details className="af-care-review-editor">
  <summary>{pair?(latest?"Review: "+dispositionLabels[latest.disposition]:"Record review decision"):"Observation addenda ("+history.length+")"}</summary>
  {history.length?<ol className="af-review-history">{history.map(e=><li key={e.id}>
   <strong>{pair?dispositionLabels[e.disposition]:"Staff addendum"}</strong>
   <p>{e.note}</p><small>{reviewerLabel(e)} · {new Date(e.recordedAt).toLocaleString()}</small>
  </li>)}</ol>:<p className="field-help">No review history yet.</p>}
  <form className="af-review-form" onSubmit={save}>
   {pair?<label>Disposition<select value={decision} onChange={e=>setDecision(e.target.value)}>{Object.entries(dispositionLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>:null}
   <label>{pair?"Reason for decision":"Addendum (clarification or correction note)"}<textarea required maxLength={2000} value={note} onChange={e=>{setNote(e.target.value);setMessage("");}}/></label>
   <p className="field-help">This appends a staff review record; it does not edit the original, change the source or recalculate totals.</p>
   <button className="secondary-button" type="submit">{pair?"Save review decision":"Save addendum"}</button>
  </form>
  {message?<p role="status">{message}</p>:null}
 </details>;
}
