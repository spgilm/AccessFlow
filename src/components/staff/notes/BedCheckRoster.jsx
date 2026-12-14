/** Roster editor owns draft settings for a selected date/unit. Saving and reusable assignment confirmation are explicit; existing charts remain immutable. */
import {useState,useMemo} from "react";
import {normalizeBedCheckNights,normalizeBedCheckPreference,previousUnitRoster,applySharedNightSchedule,reusableRosterChanges,rosterDraftSettings,previewNightRoster} from "../../../utils/unitBedChecks.js";

/** Render draft roster controls for profiles, date and unit. Save callbacks own persistence; reusable assignments never alter existing charts. */
export function RosterEditor({profiles,date,unit,onSave,onSaveRoster}){
 const [selected,setSelected]=useState(()=>Object.fromEntries(profiles.map(p=>[p.id,rosterDraftSettings(p,date,unit)]))),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [shared,setShared]=useState({start:"20:00",end:"06:00",interval:15}),[pendingRoster,setPendingRoster]=useState(null);
 // Apply validated shared settings to eligible draft members only; invalidate pending roster consent.
 function applyShared(){
  try{setSelected(applySharedNightSchedule(profiles,selected,date,unit,shared));setPendingRoster(null);setError("");setMessage("Shared times applied to selected new schedules. Review individual monitoring requirements before saving.");}catch(e){setError(e.message);}
 }
 // Merge a member draft patch and invalidate any previous roster confirmation.
 function update(p,patch){setPendingRoster(null);setSelected(old=>({...old,[p.id]:{...rosterDraftSettings(p,date,unit),...old[p.id],...patch}}));}
 // Submit only selected members without saved plans for the chosen night; surface callback errors.
 function submit(e){
  e.preventDefault();
  const roster=profiles.filter(p=>selected[p.id]?.included&&!normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date)).map(p=>({memberId:p.id,...selected[p.id]}));
  try{onSave(roster,date,unit);setError("");setMessage("Night schedules saved.");}catch(e){setError(e.message);}
 }
 // Copy prior schedule settings into a new draft, never observations.
 function copyPrevious(){
  const previous=previousUnitRoster(profiles,date,unit);
  if(!previous.roster.length){setError("No earlier chart for this unit.");return;}
  setPendingRoster(null);setSelected(Object.fromEntries(previous.roster.map(r=>[r.memberId,{...r,included:true}])));setError("");setMessage("Copied schedules from "+previous.date+". Review before saving; observations were not copied.");
 }
 // Project selected member IDs and draft settings in roster order.
 function selectedRoster(){return profiles.filter(p=>selected[p.id]?.included).map(p=>({memberId:p.id,...selected[p.id]}));}
 // Invoke the reusable preference save callback and update local feedback.
 function commitReusable(roster){
  try{onSaveRoster(roster,unit);setPendingRoster(null);setError("");setMessage("Reusable unit roster saved. Existing night schedules unchanged.");}catch(e){setError(e.message);}
 }
 // Request confirmation when future assignments would move or be removed; otherwise save directly.
 function saveReusable(){
  const roster=selectedRoster(),changes=reusableRosterChanges(profiles,roster,unit);
  if(changes.removed.length||changes.moved.length){setPendingRoster({roster,changes});setMessage("");setError("");return;}
  commitReusable(roster);
 }
 // Recheck the current draft against the reviewed proposal before saving.
 function confirmReusable(){
  const current=reusableRosterChanges(profiles,selectedRoster(),unit);
  if(JSON.stringify(current)!==JSON.stringify(pendingRoster.changes)||JSON.stringify(selectedRoster())!==JSON.stringify(pendingRoster.roster)){
   setPendingRoster(null);setError("Roster changed. Review the current selection before saving.");return;
  }
  commitReusable(pendingRoster.roster);
 }
 const selectedCount=profiles.filter(p=>selected[p.id]?.included&&!normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date)).length;
 const preview=useMemo(()=>previewNightRoster(profiles,selected,date,unit),[profiles,selected,date,unit]);
 return <details className="af-night-roster" open><summary>Choose members and configure check schedules</summary>
  <div className="af-night-setup-intro"><p><strong>{selectedCount}</strong> new member schedules selected. {selectedCount?"Review each selected member's interval and times before saving.":"Choose the residents who need schedules for this night."} Saved charts are not changed here.</p><button type="button" className="secondary-button" onClick={copyPrevious}>Copy previous night roster</button></div>
  <form onSubmit={submit}>
   <div className="af-night-roster-grid">{profiles.map(p=>{
    const nights=normalizeBedCheckNights(p.bedCheckNights),saved=nights.find(n=>n.date===date);
    const settings=selected[p.id]??rosterDraftSettings(p,date,unit);
    return <fieldset key={p.id} className="af-night-member"><legend>{p.name}</legend>
     {saved?<p>Chart saved for {saved.unit} · {saved.interval} min · {saved.start}–{saved.end}</p>:null}<>
      {normalizeBedCheckPreference(p.bedCheckPreference)?.unit&&normalizeBedCheckPreference(p.bedCheckPreference)?.unit!==unit.trim()?<p className="field-help">Reusable assignment: {normalizeBedCheckPreference(p.bedCheckPreference).unit}. Saving this roster moves the member's future assignment.</p>:null}
      <label className="checkbox-row"><input type="checkbox" checked={settings.included} onChange={e=>update(p,{...settings,included:e.target.checked})}/> {saved?"Include in future roster only":"Include in this night's roster"}</label>
      {settings.included?<details className="af-member-schedule-edit"><summary><span className="af-member-schedule-summary" data-interval={settings.interval} data-start={settings.start} data-end={settings.end}>Every {settings.interval} min · {settings.start||"—"}–{settings.end||"—"}</span><span className="af-member-schedule-edit-label">Edit schedule</span></summary><div className="af-adaptive-fields">
       <label>Interval<select value={settings.interval} onChange={e=>update(p,{interval:Number(e.target.value)})}>{[15,30,60].map(v=><option key={v} value={v}>{v} minutes</option>)}</select></label>
       <label>Start time<input type="time" required value={settings.start} onChange={e=>update(p,{start:e.target.value})}/></label>
       <label>End time<input type="time" required value={settings.end} onChange={e=>update(p,{end:e.target.value})}/></label>
      </div></details>:null}
     </>
    </fieldset>;
   })}</div>
   {selectedCount>1?<details className="af-night-shared-schedule"><summary>Use the same times for selected new schedules</summary><p>Apply only if these residents have the same prescribed monitoring requirements. Individual schedules can still be adjusted. Saved charts and future roster preferences are not changed until explicitly saved.</p><div className="af-adaptive-fields">
    <label>Shared interval<select value={shared.interval} onChange={e=>setShared(s=>({...s,interval:Number(e.target.value)}))}>{[15,30,60].map(v=><option key={v} value={v}>{v} minutes</option>)}</select></label>
    <label>Shared start<input type="time" value={shared.start} onChange={e=>setShared(s=>({...s,start:e.target.value}))}/></label><label>Shared end<input type="time" value={shared.end} onChange={e=>setShared(s=>({...s,end:e.target.value}))}/></label>
   </div><button type="button" className="secondary-button" onClick={applyShared}>Apply to {selectedCount} selected new schedules</button></details>:null}
   <p className="field-help">The date is the evening the chart starts. An earlier end time means the next day; a check at the end time is included when it falls on the interval. Saved charts preserve the original schedule.</p>
   {selectedCount?<section className="af-night-setup-preview" aria-label="New schedule summary"><p role="status"><strong>{selectedCount} new {selectedCount===1?"schedule":"schedules"}</strong> · {preview.totalChecks} planned checks{preview.errors.length?" across valid schedules":""}. No observations will be recorded.</p>{preview.errors.length?<ul role="alert">{preview.errors.map(e=><li key={e.memberId}>{e.name}: {e.message}</li>)}</ul>:null}</section>:null}
   <div className="row-actions"><button type="submit" className="primary-wide-button" disabled={!selectedCount||preview.errors.length>0}>Save selected member schedules</button></div><details className="af-night-reusable"><summary>Manage reusable roster for future nights</summary><p>Saving these preferences does not change existing charts.</p><button type="button" className="secondary-button" onClick={saveReusable}>Save reusable roster</button>
    {pendingRoster?<section className="af-roster-change-confirm" aria-label="Confirm future roster changes"><p><strong>Review changes to future assignments</strong></p><ul>{pendingRoster.changes.removed.map(m=><li key={m.memberId}>Remove {m.name} from future {unit} roster</li>)}{pendingRoster.changes.moved.map(m=><li key={m.memberId}>Move {m.name} from {m.from} to {unit} for future nights</li>)}</ul><p>Existing saved nightly charts and observations will remain unchanged.</p><div className="row-actions"><button type="button" className="secondary-button" onClick={()=>setPendingRoster(null)}>Keep existing roster</button><button type="button" className="secondary-button" onClick={confirmReusable}>Confirm future roster changes</button></div></section>:null}</details>
   {message?<p role="status">{message}</p>:null}
   {error?<p role="alert">{error}</p>:null}
  </form>
 </details>;
}
