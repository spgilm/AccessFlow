/** Versioned care schedule editor. Draft and future cancellation state are local; save and record callbacks enforce historical and effective-date rules. */
import { useState } from "react";
import { bedCheckSlots, completedBedCheckInput, minuteLabel, careScheduleAt, normalizeCareScheduleRevisions, localDateKey, deviceScheduleZone, scheduleDateKey, parseMinute, validateCareSchedule } from "../../../utils/careSchedule.js";

export default function CareSchedulePanel({profile,date,onSave,onRecord}) {
  const [draft,setDraft]=useState(()=>careScheduleAt(profile,localDateKey(Date.now())).schedule);
  const [effectiveDate,setEffectiveDate]=useState(()=>localDateKey(Date.now())),[reason,setReason]=useState("");
  const [message,setMessage]=useState("");
  const [reviewer,setReviewer]=useState(""),[cancelTarget,setCancelTarget]=useState(null),[cancelReason,setCancelReason]=useState("");
  const [now,setNow]=useState(()=>Date.now());
  const {schedule,revision}=careScheduleAt(profile,date);
  const history=normalizeCareScheduleRevisions(profile.careScheduleRevisions);
  const canCancel=r=>r.action!=="cancel"&&r.effectiveDate>scheduleDateKey(Date.now(),r.schedule.zone)&&history.filter(v=>v.effectiveDate===r.effectiveDate).at(-1)?.id===r.id;
  function cancel(e){
    e.preventDefault();
    try{onSave({action:"cancel",targetId:cancelTarget.id,effectiveDate:cancelTarget.effectiveDate,reason:cancelReason,reviewer});setCancelTarget(null);setCancelReason("");setMessage("Future effective date canceled. Original versions retained.");}
    catch(error){setMessage(error.message);}
  }
  const slots=bedCheckSlots(date,schedule,profile.careObservations,now);
  function changeShift(id,patch) {
    setDraft(prev=>({...prev,shifts:prev.shifts.map(s=>s.id===id?{...s,...patch}:s)}));
  }
  function save(event) {
    event.preventDefault();
    try{onSave({schedule:validateCareSchedule(draft),effectiveDate,reason,reviewer});setReason("");setMessage("Schedule revision saved.");}
    catch(error){setMessage(error.message);}
  }
  return <details className="af-care-schedule"><summary>Configure shifts and bed-check plan</summary>
    <p className="field-help">Fictional planning only. New revisions retain their reporting time zone. Unversioned schedules without a saved zone use this device's time zone. Overlapping shifts are allowed; select each report separately. New revisions take effect on the selected date and retain prior definitions. The unversioned baseline has no verified effective date. Not a reminder or safety system.</p>
    <p className="af-care-schedule-version">Selected report: {revision?"Version "+revision.version+" · effective "+revision.effectiveDate+" · "+(revision.schedule.zone??"device-local (legacy)"):"Unversioned baseline (historical effective date unknown)"}</p>
    <label>Schedule reviewer (optional, self-entered)<input className="af-schedule-reviewer" maxLength={80} value={reviewer} onChange={e=>setReviewer(e.target.value)}/></label>
    <form onSubmit={save}>
      <label>Effective date<input className="af-schedule-effective" type="date" required min={localDateKey(Date.now())} value={effectiveDate} onChange={e=>setEffectiveDate(e.target.value)}/></label>
      <p className="field-help">Reporting zone: {draft.zone??deviceScheduleZone()}. To replace a future revision, load its original definition and save a new revision on the same date. Existing versions remain in history.</p>
      <label>Revision reason<input className="af-schedule-reason" required maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)}/></label>
      {draft.shifts.map(s=><fieldset key={s.id}>
        <legend>{s.label}</legend>
        <label>Name <input className="af-schedule-shift-name" required maxLength={80} value={s.label} onChange={e=>changeShift(s.id,{label:e.target.value})}/></label>
        <label>Starts <input type="time" required value={minuteLabel(s.startMinute)} onChange={e=>{try{changeShift(s.id,{startMinute:parseMinute(e.target.value)});}catch{/* Retain previous valid time. */}}}/></label>
        <label>Ends <input type="time" required value={minuteLabel(s.endMinute)} onChange={e=>{try{changeShift(s.id,{endMinute:parseMinute(e.target.value)});}catch{/* Retain previous valid time. */}}}/></label>
      </fieldset>)}
      <label>Bed-check shift <select value={draft.bedCheckShift} onChange={e=>setDraft(p=>({...p,bedCheckShift:e.target.value}))}>{draft.shifts.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <label>Bed-check interval (minutes; 0 disables) <input type="number" min="0" max="480" step="1" value={draft.bedCheckInterval} onChange={e=>setDraft(p=>({...p,bedCheckInterval:Number(e.target.value)}))}/></label>
      <button type="submit" className="secondary-button">Save care schedule</button>
    </form>
    {message?<p role="status">{message}</p>:null}
    {history.length?<details className="af-schedule-history"><summary>Schedule revision history ({history.length})</summary><ol>{history.map(r=><li key={r.id}>Version {r.version} · effective {r.effectiveDate} · recorded {new Date(r.recordedAt).toLocaleString()} · {r.reason} · {r.schedule?.zone??r.zone??"device-local (legacy)"} · {r.reviewer?r.reviewer+" (self-entered)":"Reviewer unspecified"}{r.action==="cancel"?<strong> · Canceled planned date (target {history.find(v=>v.id===r.targetId)?.version})</strong>:null}{r.action!=="cancel"&&r.effectiveDate>localDateKey(now)?<button type="button" className="secondary-button af-future-schedule-load" onClick={()=>{setDraft(r.schedule);setEffectiveDate(r.effectiveDate);setReason("");setMessage("Loaded version "+r.version+" into the editor. Saving creates another revision.");}}>Load future version {r.version}</button>:null}{canCancel(r)?<button type="button" className="secondary-button af-cancel-future" onClick={()=>{setCancelTarget(r);setCancelReason("");}}>Cancel planned date for version {r.version}</button>:null}<ul>{r.schedule?.shifts.map(s=><li key={s.id}>{s.label} {minuteLabel(s.startMinute)}–{minuteLabel(s.endMinute)}</li>)}</ul></li>)}</ol>{cancelTarget?<form className="af-schedule-cancel-form" onSubmit={cancel}><p>Cancel all planned versions for {cancelTarget.effectiveDate} through version {cancelTarget.version}. The preceding effective schedule will apply; history remains available.</p><label>Cancellation reason<input required maxLength={1000} value={cancelReason} onChange={e=>setCancelReason(e.target.value)}/></label><button type="submit" className="secondary-button">Confirm future cancellation</button><button type="button" className="secondary-button" onClick={()=>setCancelTarget(null)}>Keep planned date</button></form>:null}</details>:null}
    <h3>Planned checks for {date} ({schedule.shifts.find(s=>s.id===schedule.bedCheckShift)?.label})</h3>
    <p className="field-help">Slots start at shift start and repeat by elapsed minutes. Explicitly record a check only after performing it. As of {new Date(now).toLocaleString()}.</p>
    <button type="button" className="secondary-button" onClick={()=>setNow(Date.now())}>Refresh due status</button>
    {slots.length?<ul>{slots.map(slot=><li key={slot.scheduledFor}>{new Date(slot.scheduledFor).toLocaleString()} — {slot.status==="recorded"?"Recorded":slot.status==="due"?"Due / not recorded":"Upcoming"}
      {slot.status==="due"?<button type="button" className="secondary-button" onClick={()=>{try{const time=Date.now();onRecord(completedBedCheckInput(slot,time));setNow(time);setMessage("Completed check recorded.");}catch(error){setMessage(error.message);}}}>Record completed check</button>:null}
    </li>)}</ul>:<p>Bed-check planning disabled.</p>}
  </details>;
}
