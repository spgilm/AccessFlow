/** Profile-local care-plan register. Drafts, reviews and retirements append revisions through the supplied callback; stable plan identity and expected revision protect prior history. */
import {useState} from "react";
import {planCategories,latestCarePlanRevisions,normalizeCarePlanRevisions} from "../../../utils/carePlanRegister.js";
import {createId} from "../../../utils/formatters.js";
/** Staff prototype register; explicitly save drafts, review or retire without modifying earlier records. */
export default function CarePlanRegisterPanel({revisions,onSave}){
 const [planId,setPlanId]=useState("");
 const [reference,setReference]=useState("");
 const [categories,setCategories]=useState([]);
 const [effective,setEffective]=useState("");
 const [due,setDue]=useState("");
 const [reviewer,setReviewer]=useState("");
 const [message,setMessage]=useState("");
 const latest=latestCarePlanRevisions(revisions);
 const history=normalizeCarePlanRevisions(revisions);
 /** Select a saved identity and copy its editable fields for a new draft. */
 function choose(id){
  const row=latest.find(r=>r.planId===id);
  setPlanId(id);setReference(row?.reference??"");setCategories(row?.categories??[]);
  setEffective("");setDue("");setMessage("");
 }
 /** Submit a new draft with actual recording time supplied by the parent. */
 function draft(e){
  e.preventDefault();
  try{
   onSave({planId:planId||createId("plan"),expectedRevision:latest.find(r=>r.planId===planId)?.revision??0,state:"draft",reference,categories,effectiveAt:effective?new Date(effective).getTime():Date.now(),...(due?{reviewDueAt:new Date(due).getTime()}: {})});
   choose("");setMessage("Draft revision saved.");
  }catch(error){setMessage(error.message);}
 }
 /** Review or retire exactly the visible revision, with explicit client attribution. */
 function transition(row,state){
  try{onSave({planId:row.planId,expectedRevision:row.revision,state,reviewer});setMessage(state==="reviewed"?"Review recorded. Not verified clinical approval.":"Retirement recorded.");}
  catch(error){setMessage(error.message);}
 }
 return <details className="panel af-care-plan-register">
  <summary>Individualized care-plan reference register</summary>
  <p className="field-help">Fictional external references only. Review attribution is self-entered, not verified approval. No clinical instructions are generated.</p>
  <form onSubmit={draft}>
   <label>Plan identity <select className="af-plan-identity" value={planId} onChange={e=>choose(e.target.value)}><option value="">New plan</option>{/* Display latest identities in first-seen order. */}{latest.map(row=><option key={row.planId} value={row.planId}>{row.reference}</option>)}</select></label>
   <label>External plan identifier / revision <input className="af-plan-reference" required maxLength={200} value={reference} onChange={e=>setReference(e.target.value)}/></label>
   <fieldset><legend>Applicable observation categories</legend>{/* Toggle only the selected category; preserve the others. */}{Object.entries(planCategories).map(([key,label])=><label className="checkbox-row" key={key}><input type="checkbox" value={key} checked={categories.includes(key)} onChange={e=>setCategories(old=>e.target.checked?[...old,key]:old.filter(k=>k!==key))}/>{label}</label>)}</fieldset>
   <label>Effective date and time (defaults to now) <input type="datetime-local" value={effective} onChange={e=>setEffective(e.target.value)}/></label>
   <label>Review due (optional) <input type="datetime-local" value={due} onChange={e=>setDue(e.target.value)}/></label>
   <button type="submit" className="secondary-button" disabled={!reference.trim()||!categories.length}>Save plan draft</button>
  </form>
  <label>Reviewer attribution (required for review or retirement) <input className="af-plan-reviewer" maxLength={80} value={reviewer} onChange={e=>setReviewer(e.target.value)}/></label>
  <h4>Latest revisions</h4>
  {latest.length?<ul>{/* Explicit transitions target the exact latest revision. */}{latest.map(row=><li key={row.id}><strong>{row.reference}</strong> · revision {row.revision} · {row.state}<div className="row-actions">{row.state==="draft"?<button type="button" className="secondary-button" disabled={!reviewer.trim()} onClick={()=>transition(row,"reviewed")}>Record review</button>:null}{history.findLast(r=>r.planId===row.planId&&r.state!=="draft")?.state==="reviewed"?<button type="button" className="secondary-button" disabled={!reviewer.trim()} onClick={()=>transition(row,"retired")}>Retire reference</button>:null}</div></li>)}</ul>:<p>No plan references recorded.</p>}
  <details><summary>Immutable revision history ({history.length})</summary><ul>{/* Display original append order and attribution, never editable rows. */}{history.map(row=><li key={row.id}>{row.reference} · revision {row.revision} · {row.state} · effective {new Date(row.effectiveAt).toLocaleString()} · recorded {new Date(row.recordedAt).toLocaleString()}{row.reviewer?" · "+row.reviewer:""}{row.reviewDueAt!==undefined?" · review due "+new Date(row.reviewDueAt).toLocaleString():""}</li>)}</ul></details>
  {message?<p role="status">{message}</p>:null}
 </details>;
}
