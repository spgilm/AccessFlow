import { useState } from "react";
import { bedCheckSlots, completedBedCheckInput, minuteLabel, normalizeCareSchedule, parseMinute, validateCareSchedule } from "../../../utils/careSchedule.js";

export default function CareSchedulePanel({profile,date,onSave,onRecord}) {
  const [draft,setDraft]=useState(()=>normalizeCareSchedule(profile.careSchedule));
  const [message,setMessage]=useState("");
  const [now,setNow]=useState(()=>Date.now());
  const schedule=normalizeCareSchedule(profile.careSchedule);
  const slots=bedCheckSlots(date,schedule,profile.careObservations,now);
  function changeShift(id,patch) {
    setDraft(prev=>({...prev,shifts:prev.shifts.map(s=>s.id===id?{...s,...patch}:s)}));
  }
  function save(event) {
    event.preventDefault();
    try{onSave(validateCareSchedule(draft));setMessage("Schedule saved.");}
    catch(error){setMessage(error.message);}
  }
  return <details><summary>Configure shifts and bed-check plan</summary>
    <p className="field-help">Fictional planning only. Shift times use this device's time zone. Overlapping shifts are allowed; select each report separately. Schedule changes affect derived historical plans. Not a reminder or safety system.</p>
    <form onSubmit={save}>
      {draft.shifts.map(s=><fieldset key={s.id}>
        <legend>{s.label}</legend>
        <label>Name <input required maxLength={80} value={s.label} onChange={e=>changeShift(s.id,{label:e.target.value})}/></label>
        <label>Starts <input type="time" required value={minuteLabel(s.startMinute)} onChange={e=>{try{changeShift(s.id,{startMinute:parseMinute(e.target.value)});}catch{/* Retain previous valid time. */}}}/></label>
        <label>Ends <input type="time" required value={minuteLabel(s.endMinute)} onChange={e=>{try{changeShift(s.id,{endMinute:parseMinute(e.target.value)});}catch{/* Retain previous valid time. */}}}/></label>
      </fieldset>)}
      <label>Bed-check shift <select value={draft.bedCheckShift} onChange={e=>setDraft(p=>({...p,bedCheckShift:e.target.value}))}>{draft.shifts.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <label>Bed-check interval (minutes; 0 disables) <input type="number" min="0" max="480" step="1" value={draft.bedCheckInterval} onChange={e=>setDraft(p=>({...p,bedCheckInterval:Number(e.target.value)}))}/></label>
      <button type="submit" className="secondary-button">Save care schedule</button>
    </form>
    {message?<p role="status">{message}</p>:null}
    <h3>Planned checks for {date} ({schedule.shifts.find(s=>s.id===schedule.bedCheckShift)?.label})</h3>
    <p className="field-help">Slots start at shift start and repeat by elapsed minutes. Explicitly record a check only after performing it. As of {new Date(now).toLocaleString()}.</p>
    <button type="button" className="secondary-button" onClick={()=>setNow(Date.now())}>Refresh due status</button>
    {slots.length?<ul>{slots.map(slot=><li key={slot.scheduledFor}>{new Date(slot.scheduledFor).toLocaleString()} — {slot.status==="recorded"?"Recorded":slot.status==="due"?"Due / not recorded":"Upcoming"}
      {slot.status==="due"?<button type="button" className="secondary-button" onClick={()=>{try{const time=Date.now();onRecord(completedBedCheckInput(slot,time));setNow(time);setMessage("Completed check recorded.");}catch(error){setMessage(error.message);}}}>Record completed check</button>:null}
    </li>)}</ul>:<p>Bed-check planning disabled.</p>}
  </details>;
}
