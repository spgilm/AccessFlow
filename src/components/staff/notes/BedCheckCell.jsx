/** One scheduled member-slot editor. Local draft, correction target and explicit status remain separate from saved history; onRecord owns validation and persistence. */
import {useState} from "react";
import {createId} from "../../../utils/formatters.js";
import {nightTimeLabel,currentCheck,checkStatuses,carriedCheck} from "../../../utils/unitBedChecks.js";

/** Render one saved or scheduled cell. Local draft state is discarded on successful explicit recording; correction requests carry expected entry identity. */
export function CheckCell({member,date,staff,now,onRecord}){
 const {night,slot,name,memberId}=member;
 const history=night.entries.filter(e=>e.scheduledFor===slot),latest=currentCheck(night,slot);
 const [status,setStatus]=useState(""),[note,setNote]=useState(""),[error,setError]=useState(""),[loaThroughEnd,setLoaThroughEnd]=useState(false),[expectedEntry,setExpectedEntry]=useState(null);
 const carry=carriedCheck(night,slot);
 const label=nightTimeLabel(slot,night.zone);
 // Submit an explicitly chosen status through the supplied callback; keep local feedback or receipt state aligned with the result.
 function record(value,range=false,reason=note){
  try{
   onRecord(memberId,date,{id:createId("bed-check"),scheduledFor:slot,status:value,staff,note:reason,loaThroughEnd:range,expectedEntryId:status?expectedEntry:(latest?.id??null)});
   setStatus("");setNote("");setError("");setLoaThroughEnd(false);
  }catch(e){setError(e.message);}
 }
 // Submit the selected status from the user action, preserving the scheduled slot and existing validation guards.
 function save(e){e.preventDefault();record(status,status==="loa"&&loaThroughEnd);}
 return <article className="af-night-cell" data-check-state={latest?latest.status:slot<=now?"pending":"upcoming"}>
  <strong>{name}</strong><small>{label}</small>
  <span className="af-night-status">{latest?checkStatuses[latest.status]:slot<=now?"Due / not recorded":"Upcoming"}</span>
  {carry?<span className="af-night-carry" data-carry-status={carry.status}>{checkStatuses[carry.status]} · {carry.loaRange?"LOA through end (reported range)":"Suggested · not confirmed"}</span>:null}
  {latest?.loaThroughEnd?<small>LOA reported through end of shift unless ongoing status changes.</small>:null}
  {latest?<small>Recorded {nightTimeLabel(latest.recordedAt,night.zone)} · {latest.staff}{latest.note?" · "+latest.note:""}</small>:null}
  {!latest&&carry&&!carry.loaRange&&slot<=now&&!status?<button type="button" className="secondary-button af-night-confirm" onClick={()=>record(carry.status,false,"")}>Confirm {checkStatuses[carry.status]}</button>:null}
  {slot<=now?<form onSubmit={save} className="af-night-entry">
   <label>{latest?"Revise status":"Status"}<select aria-label={name+" "+label+" status"} value={status} onChange={e=>{setStatus(e.target.value);setExpectedEntry(latest?.id??null);setError("");setLoaThroughEnd(false);}}>
    <option value="">Choose status</option>{Object.entries(checkStatuses).map(([key,value])=><option key={key} value={key}>{value}</option>)}
   </select></label>
   {status==="loa"?<label className="checkbox-row"><input type="checkbox" checked={loaThroughEnd} onChange={e=>setLoaThroughEnd(e.target.checked)}/> LOA through end of shift</label>:null}
   {status?<><label>{latest?"Correction reason":status==="other"||status==="unobserved"?"Required explanation":"Optional note"}<textarea maxLength={1000} required={Boolean(latest)||status==="other"||status==="unobserved"} value={note} onChange={e=>setNote(e.target.value)}/></label>
   <button className="secondary-button" type="submit">{latest?"Save correction":"Record check"}</button></>:null}
   {error?<p role="alert">{error}</p>:null}
  </form>:null}
  {history.length>1?<details><summary>Entry history ({history.length})</summary><ol>{history.map(e=><li key={e.id}>{checkStatuses[e.status]} · {nightTimeLabel(e.recordedAt,night.zone)} · {e.staff}{e.note?" · "+e.note:""}</li>)}</ol></details>:null}
 </article>;
}
