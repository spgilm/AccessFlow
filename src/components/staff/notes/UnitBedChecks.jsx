import {useState,useMemo,useEffect,useRef} from "react";
import {flushSync} from "react-dom";
import {createId} from "../../../utils/formatters.js";
import {recordedThrough} from "../../../utils/careSchedule.js";
import {defaultNightDate,normalizeBedCheckNights,saveUnitNight,appendBedCheck,unitNightRows,nightSummary,nightTimeLabel,currentCheck,checkStatuses,carriedCheck,currentRound,normalizeBedCheckPreference,unitHandoff,nightRangeSummary,nightSlots,previousUnitRoster,bedCheckHistory,unitOutstandingSummary,matrixNeighbor,bedCheckNightTrend,filterNightChart,outstandingRoundFor,outstandingRounds,nextOutstandingCheck,projectBedCheckProfiles,recordingRound,earlyLoaReturnOptions,recordingQueues,initialRecordingQueue,applySharedNightSchedule,reusableRosterChanges,rosterDraftSettings,previewNightRoster} from "../../../utils/unitBedChecks.js";

function CheckCell({member,date,staff,now,onRecord}){
 const {night,slot,name,memberId}=member;
 const history=night.entries.filter(e=>e.scheduledFor===slot),latest=currentCheck(night,slot);
 const [status,setStatus]=useState(""),[note,setNote]=useState(""),[error,setError]=useState(""),[loaThroughEnd,setLoaThroughEnd]=useState(false),[expectedEntry,setExpectedEntry]=useState(null);
 const carry=carriedCheck(night,slot);
 const label=nightTimeLabel(slot,night.zone);
 function record(value,range=false,reason=note){
  try{
   onRecord(memberId,date,{id:createId("bed-check"),scheduledFor:slot,status:value,staff,note:reason,loaThroughEnd:range,expectedEntryId:status?expectedEntry:(latest?.id??null)});
   setStatus("");setNote("");setError("");setLoaThroughEnd(false);
  }catch(e){setError(e.message);}
 }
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
function RosterEditor({profiles,date,unit,onSave,onSaveRoster}){
 const [selected,setSelected]=useState(()=>Object.fromEntries(profiles.map(p=>[p.id,rosterDraftSettings(p,date,unit)]))),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [shared,setShared]=useState({start:"20:00",end:"06:00",interval:15}),[pendingRoster,setPendingRoster]=useState(null);
 function applyShared(){
  try{setSelected(applySharedNightSchedule(profiles,selected,date,unit,shared));setPendingRoster(null);setError("");setMessage("Shared times applied to selected new schedules. Review individual monitoring requirements before saving.");}catch(e){setError(e.message);}
 }
 function update(p,patch){setPendingRoster(null);setSelected(old=>({...old,[p.id]:{...rosterDraftSettings(p,date,unit),...old[p.id],...patch}}));}
 function submit(e){
  e.preventDefault();
  const roster=profiles.filter(p=>selected[p.id]?.included&&!normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date)).map(p=>({memberId:p.id,...selected[p.id]}));
  try{onSave(roster,date,unit);setError("");setMessage("Night schedules saved.");}catch(e){setError(e.message);}
 }
 function copyPrevious(){
  const previous=previousUnitRoster(profiles,date,unit);
  if(!previous.roster.length){setError("No earlier chart for this unit.");return;}
  setPendingRoster(null);setSelected(Object.fromEntries(previous.roster.map(r=>[r.memberId,{...r,included:true}])));setError("");setMessage("Copied schedules from "+previous.date+". Review before saving; observations were not copied.");
 }
 function selectedRoster(){return profiles.filter(p=>selected[p.id]?.included).map(p=>({memberId:p.id,...selected[p.id]}));}
 function commitReusable(roster){
  try{onSaveRoster(roster,unit);setPendingRoster(null);setError("");setMessage("Reusable unit roster saved. Existing night schedules unchanged.");}catch(e){setError(e.message);}
 }
 function saveReusable(){
  const roster=selectedRoster(),changes=reusableRosterChanges(profiles,roster,unit);
  if(changes.removed.length||changes.moved.length){setPendingRoster({roster,changes});setMessage("");setError("");return;}
  commitReusable(roster);
 }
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
const shortStatus={awake:"Awake",asleep:"Asleep",toilet:"Toilet",loa:"LOA",other:"Other",unobserved:"Not observed"};
function NightMatrix({chart,now,date,staff,onRecord,filter}){
 const [selection,setSelection]=useState(null),[advance,setAdvance]=useState(false),[recordedId,setRecordedId]=useState(null);
 const editor=useRef(null),trigger=useRef(null),restoreFrame=useRef(null);
 const active=selection?chart.rows.find(([t])=>t===selection.slot)?.[1].find(m=>m.memberId===selection.memberId):null;
 useEffect(()=>{if(active)editor.current?.focus();},[selection]);
 useEffect(()=>()=>{if(restoreFrame.current!==null)cancelAnimationFrame(restoreFrame.current);},[]);
 function close(){setSelection(null);const button=trigger.current;restoreFrame.current=requestAnimationFrame(()=>{restoreFrame.current=null;if(button?.isConnected)button.focus();else matrix.current?.focus();});}
 const matrix=useRef(null);
 const nextDue=active&&filter!=="recorded"?nextOutstandingCheck(chart,active,now):null;
 function nextEditor(){if(!nextDue)return;const button=[...matrix.current.querySelectorAll(".af-night-matrix-box")].find(b=>b.dataset.member===nextDue.memberId&&Number(b.dataset.slot)===nextDue.slot);if(button){trigger.current=button;setSelection({memberId:nextDue.memberId,slot:nextDue.slot});}}
 useEffect(()=>{
  if(!recordedId||!active||!active.night.entries.some(e=>e.id===recordedId))return;
  setRecordedId(null);
  if(advance){if(nextDue)nextEditor();else close();}
 },[recordedId,active,advance,nextDue]);
 function recordAndAdvance(memberId,date,input){onRecord(memberId,date,input);if(advance&&filter!=="recorded")setRecordedId(input.id);}
 function navigate(e){
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const current=e.target.closest(".af-night-matrix-box");if(!current)return;
  const cells=[...e.currentTarget.querySelectorAll(".af-night-matrix-box")].map(button=>({row:button.closest("tr").rowIndex,column:button.closest("td").cellIndex,button}));
  const cell=cells.find(c=>c.button===current),next=matrixNeighbor(cells,cell,e.key);
  e.preventDefault();next?.button.focus();
 }
 function open(e,memberId,slot){if(restoreFrame.current!==null){cancelAnimationFrame(restoreFrame.current);restoreFrame.current=null;}trigger.current=e.currentTarget;setSelection({memberId,slot});}
 return <section className="af-night-matrix-panel" aria-label="Compact overnight matrix">
  <p className="field-help">Choose a cell to review or correct. Suggested statuses are not recorded. Scroll for more times and members.</p><details className="af-matrix-keyboard-help"><summary>Keyboard and navigation help</summary><p>Arrow keys move between scheduled boxes; Home and End move within a row. Enter opens a check. Moving focus never records an observation.</p></details>
  <label className="checkbox-row af-night-auto-advance"><input type="checkbox" checked={advance} disabled={filter==="recorded"} onChange={e=>setAdvance(e.target.checked)}/> Open next outstanding editor after recording</label>
  <div className="af-night-matrix-scroll" ref={matrix} tabIndex={0} role="region" aria-label="Scrollable overnight chart">
   <table className="af-night-matrix" onKeyDown={navigate}><caption className="sr-only">Overnight checks by time and member</caption><thead><tr><th scope="col">Time</th>{chart.members.map(m=><th scope="col" key={m.memberId}>{m.name}<small>{m.night.interval} min</small></th>)}</tr></thead>
    <tbody>{chart.rows.map(([slot,members])=>{
     const matching=m=>filter==="all"||(filter==="recorded"?Boolean(currentCheck(m.night,slot)):slot<=now&&!currentCheck(m.night,slot)&&!carriedCheck(m.night,slot)?.loaRange);
     if(!members.some(matching))return null;
     const label=nightTimeLabel(slot,members[0].night.zone);
     return <tr key={slot}><th scope="row">{label}</th>{chart.members.map(m=>{
      const member=members.find(x=>x.memberId===m.memberId);
      if(!member)return <td key={m.memberId}><span className="af-night-na">Not scheduled</span></td>;
      if(!matching(member))return <td key={m.memberId}>—</td>;
      const entry=currentCheck(member.night,slot),carry=carriedCheck(member.night,slot),state=entry?.status??carry?.status??(slot<=now?"pending":"upcoming");
      const type=entry?"Recorded":carry?.loaRange?"Reported range":carry?"Suggested":slot<=now?"Due":"Upcoming";
      return <td key={m.memberId}><button type="button" className="af-night-matrix-box" data-member={m.memberId} data-slot={slot} data-status={state} data-entry-type={type} aria-label={m.name+" "+label+": "+(shortStatus[state]??type)+"; "+type} aria-pressed={selection?.memberId===m.memberId&&selection?.slot===slot} onClick={e=>open(e,m.memberId,slot)}><strong>{shortStatus[state]??type}</strong><small>{type}</small></button></td>;
     })}</tr>;
    })}</tbody></table>
  </div>
  {active?<section className="af-night-matrix-editor" ref={editor} tabIndex={-1} aria-label="Selected check editor" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();close();}}}><div className="section-heading-row"><h3>Selected check</h3><button type="button" className="secondary-button" onClick={close}>Close check editor</button>{nextDue&&filter!=="recorded"?<button type="button" className="secondary-button" onClick={nextEditor}>Open next outstanding check</button>:null}</div><CheckCell key={active.memberId+"-"+active.slot} member={active} date={date} staff={staff} now={now} onRecord={recordAndAdvance}/></section>:null}
 </section>;
}
function HandoffSummary({chart,now}){
 const rows=unitHandoff(chart,now);
 const totals=rows.reduce((s,m)=>({scheduled:s.scheduled+m.summary.scheduled,observed:s.observed+m.summary.observed,loa:s.loa+m.summary.loa,range:s.range+m.range.loaRangeDue,unobserved:s.unobserved+m.summary.unobserved,outstanding:s.outstanding+m.range.actionableDue,upcoming:s.upcoming+m.summary.upcoming}),{scheduled:0,observed:0,loa:0,range:0,unobserved:0,outstanding:0,upcoming:0});
 return <div className="af-unit-handoff-report"><p>Unit totals: {totals.scheduled} scheduled · {totals.observed} direct observations · {totals.loa} LOA entries · {totals.range} due LOA range slots · {totals.unobserved} not observed · {totals.outstanding} outstanding · {totals.upcoming} upcoming.</p>{rows.map(m=><section className="af-unit-handoff-member" key={m.memberId}><h4>{m.name}</h4><p>{m.summary.observed} observed · {m.summary.loa} LOA entries · {m.range.loaRangeDue} due range slots · {m.summary.unobserved} not observed · {m.range.actionableDue} due/unrecorded · {m.summary.upcoming} upcoming (including {m.range.loaRangeUpcoming} range slots)</p></section>)}</div>;
}
function TrendRows({rows}){
 return <div className="af-night-trends">{rows.map(r=><section key={r.date} className="af-night-trend-row"><h4>{r.date}</h4><p>{r.members} members · {r.scheduled} scheduled</p><div className="af-night-trend-bar" role="img" aria-label={r.awake+" awake, "+r.asleep+" asleep, "+(r.scheduled-r.awake-r.asleep)+" other scheduled slots"}>{[["awake",r.awake],["asleep",r.asleep],["remaining",r.scheduled-r.awake-r.asleep]].map(([k,n])=><span key={k} data-segment={k} style={{flexGrow:n,display:n?"block":"none"}}/>)}</div><p className="field-help">Awake {r.awake} · Asleep {r.asleep} · Other scheduled {r.scheduled-r.awake-r.asleep}</p><dl>{Object.entries({awake:"Awake",asleep:"Asleep",otherObserved:"Other observed",loaEntries:"LOA entries",loaRangeDue:"Due LOA range",notObserved:"Not observed",outstanding:"Outstanding",upcoming:"Upcoming"}).map(([k,label])=><div key={k}><dt>{label}</dt><dd>{r[k]}</dd></div>)}</dl></section>)}</div>;
}
function HistoryPanel({profiles,unit,date,now,period,setPeriod,onPrint,cutoffDate,setCutoffDate}){
 const trend=useMemo(()=>bedCheckNightTrend(profiles,unit,date,period,now),[profiles,unit,date,period,now]);
 const history=useMemo(()=>bedCheckHistory(profiles,unit,date,period,now),[profiles,unit,date,period,now]);
 return <details className="af-night-history"><summary>Historical sleep observations</summary>
  <label>Reporting period<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="week">Seven nights ending selected date</option><option value="month">Month to selected date</option></select></label>
  <label>Recorded through (UTC, optional)<input className="af-night-history-cutoff" type="date" value={cutoffDate} onChange={e=>setCutoffDate(e.target.value)}/></label>
  {cutoffDate?<button type="button" className="secondary-button" onClick={()=>setCutoffDate("")}>Use latest recorded checks</button>:null}
  <p>{history.start} through {history.end} · night-start dates</p><button type="button" className="secondary-button" onClick={onPrint}>Print historical report</button>
  <p className="field-help">Counts are scheduled point observations, not continuous sleep duration. Suggested statuses never contribute to observed counts. LOA range coverage is separate. Historical corrections use the latest eligible recorded entry. A UTC recording cutoff excludes later-created charts and later-recorded entries; future slots are not classified as due before that cutoff.</p>
  {history.members.length?<div className="af-night-history-grid">{history.members.map(m=><section key={m.memberId} className="af-night-history-card"><h4>{m.name}</h4><p>{m.nights} recorded night schedules · {m.scheduled} scheduled checks</p><dl>{Object.entries({asleep:"Asleep observations",awake:"Awake observations",toilet:"Toilet observations",other:"Other observations",loa:"LOA entries",unobserved:"Not observed entries",loaRangeDue:"Due LOA range slots",actionableDue:"Due without entry or range",upcoming:"Upcoming"}).map(([k,label])=><div key={k}><dt>{label}</dt><dd>{m[k]}</dd></div>)}</dl></section>)}</div>:<p>No saved charts in this period.</p>}
  {trend.length?<section className="af-night-trend-panel"><h3>Night-by-night observation trends</h3><TrendRows rows={trend}/></section>:null}
 </details>;
}
function NightPrint({chart,date,unit,now,profiles,period,mode,historyNow,historyProfiles,cutoffDate}){
 if(mode==="handoff")return <section className="af-night-print"><h1>AccessFlow unit morning handoff — {unit} — {date}</h1><p>Night starting date. Printed {new Date(now).toLocaleString()}. Fictional documentation. Suggestions are not observations; LOA ranges are reported absences, not completed checks.</p><HandoffSummary chart={chart} now={now}/></section>;
 if(mode==="history"){
  const history=bedCheckHistory(historyProfiles,unit,date,period,historyNow),trend=bedCheckNightTrend(historyProfiles,unit,date,period,historyNow);
  return <section className="af-night-print"><h1>AccessFlow historical bed-check report — {unit}</h1><p>{history.start} through {history.end} (night-start dates). Printed {new Date(now).toLocaleString()}.</p><p>Confirmed point observations only; LOA ranges are reports, not observations. No continuous sleep duration is inferred. Latest eligible recorded correction per slot. {cutoffDate?"Recorded through "+cutoffDate+" UTC.":"Latest recorded entries."}</p><TrendRows rows={trend}/>{history.members.map(m=><section key={m.memberId}><h2>{m.name}</h2><p>{m.nights} schedules · {m.scheduled} scheduled · Awake {m.awake} · Asleep {m.asleep} · Toilet {m.toilet} · Other {m.other} · LOA entries {m.loa} · Due LOA range {m.loaRangeDue} · Not observed {m.unobserved} · Outstanding {m.actionableDue} · Upcoming {m.upcoming}</p></section>)}</section>;
 }
 return <section className="af-night-print"><h1>AccessFlow overnight chart — {unit} — {date}</h1><p>Fictional documentation. Suggested statuses are not observations. LOA ranges are staff-reported absences. Printed {new Date(now).toLocaleString()}.</p>
 {chart.members.map(m=><section key={m.memberId}><h2>{m.name} · {m.night.interval} min · {m.night.start}–{m.night.end}</h2><table><thead><tr><th>Scheduled</th><th>Recorded status / suggestion</th><th>Recorded time / staff / notes</th></tr></thead><tbody>{nightSlots(m.night).map(t=>{const entry=currentCheck(m.night,t),carry=carriedCheck(m.night,t);return <tr key={t}><td>{nightTimeLabel(t,m.night.zone)}</td><td>{entry?checkStatuses[entry.status]+(entry.loaThroughEnd?" (range through end)":""):carry?checkStatuses[carry.status]+(carry.loaRange?" (reported range)":" (suggested only)"):t<=now?"Unrecorded":"Upcoming"}</td><td>{entry?nightTimeLabel(entry.recordedAt,m.night.zone)+" · "+entry.staff+" · "+entry.note:"—"}{entry?.supersedes?<small> · Corrected (history retained in app)</small>:null}</td></tr>})}</tbody></table></section>)}
 </section>;
}
function QuickCheck({member,date,staff,onRecord,mode}){
 const {night,slot,name,memberId}=member,carry=carriedCheck(night,slot);
 const [exception,setException]=useState(""),[note,setNote]=useState(""),[range,setRange]=useState(false),[error,setError]=useState("");
 const ready=Boolean(staff.trim());
 function save(status){try{onRecord(memberId,date,{id:createId("bed-check"),scheduledFor:slot,status,staff,note:exception===status?note:"",loaThroughEnd:status==="loa"&&range,expectUnrecorded:true,expectCurrent:mode==="current"});setError("");}catch(e){setError(e.message);}}
 return <article className="af-quick-check" data-member-id={memberId} data-slot={slot}>
  <h4>{name}</h4><p className="af-quick-scheduled">{nightTimeLabel(slot,night.zone)} · {night.interval} minute schedule</p>
  <p className="af-quick-pending">Check not recorded</p>
  {carry?<p className="af-quick-suggestion">Previous status: <strong>{shortStatus[carry.status]}</strong> · suggestion only, not confirmed</p>:null}
  <div className="af-quick-actions" aria-label={"Record check for "+name}>{["awake","asleep","toilet"].map(status=><button type="button" key={status} data-status={status} data-suggested={carry?.status===status?"true":"false"} disabled={!ready} className="secondary-button" onClick={()=>save(status)}>{carry?.status===status?"Confirm ":"Record "}{shortStatus[status]}</button>)}</div>
  <details className="af-quick-exception"><summary>LOA, other or not observed</summary>
   <form onSubmit={e=>{e.preventDefault();save(exception);}}>
    <label>Report status<select value={exception} required onChange={e=>{setException(e.target.value);setRange(false);setNote("");}}><option value="">Choose status</option><option value="loa">LOA (leave of absence)</option><option value="other">Other observation</option><option value="unobserved">Not observed</option></select></label>
    {exception==="loa"?<label className="checkbox-row"><input type="checkbox" checked={range} onChange={e=>setRange(e.target.checked)}/> Report LOA through end of shift</label>:null}
    {exception?<><label>{exception==="loa"?"Optional note":"Required explanation"}<textarea maxLength={1000} required={exception!=="loa"} value={note} onChange={e=>setNote(e.target.value)}/></label><button type="submit" className="secondary-button" disabled={!ready}>Record {shortStatus[exception]}</button></>:null}
   </form>
  </details>{error?<p role="alert">{error}</p>:null}
 </article>;
}
function LoaReturnCard({member,date,staff,onRecord}){
 const [selected,setSelected]=useState(null),[error,setError]=useState("");
 const slot=member.slots.includes(selected)?selected:member.slots.at(-1);
 function record(status){try{onRecord(member.memberId,date,{id:createId("bed-check"),scheduledFor:slot,status,staff,expectUnrecorded:true,expectedLoaRangeId:member.rangeId,note:"Return from reported LOA; observed "+shortStatus[status]});setError("");}catch(e){setError(e.message);}}
 return <article className="af-loa-return-card" data-member-id={member.memberId}>
  <h4>{member.name}</h4><p>Reported LOA since {nightTimeLabel(member.from,member.night.zone)}.</p>
  {slot!==undefined?<><label>Scheduled check when return was observed<select value={slot} onChange={e=>setSelected(Number(e.target.value))}>{member.slots.map(t=><option key={t} value={t}>{nightTimeLabel(t,member.night.zone)}</option>)}</select></label>
  <p className="field-help">Choose the actual observed check. Earlier reported absence slots remain unchanged; later checks need confirmation.</p>
  <div className="af-quick-actions">{["awake","asleep"].map(s=><button key={s} type="button" data-return-status={s} disabled={!staff.trim()} className="secondary-button" onClick={()=>record(s)}>Returned — observed {shortStatus[s]}</button>)}</div></>:<p>No unrecorded due range slot yet. Use the chart to review existing documentation; do not record a future check.</p>}
  {error?<p role="alert">{error}</p>:null}
 </article>;
}
function RecordingView({chart,date,staff,now,onRecord,onReview,onSetup}){
 const [selected,setSelected]=useState(null),[chosenQueue,setChosenQueue]=useState(()=>initialRecordingQueue(chart,now)),[receipt,setReceipt]=useState(null),[correcting,setCorrecting]=useState(false);
 const {remaining,nextScheduled}=recordingRound(chart,null,now),queues=recordingQueues(chart,now);
 const mode=chosenQueue,rounds=queues[mode];
 const round=rounds.find(([t])=>t===selected)??rounds.find(([t])=>selected!==null&&t>selected)??rounds[0]??null;
 const returns=earlyLoaReturnOptions(chart,now);
 const savedMember=receipt?chart.rows.find(([t])=>t===receipt.slot)?.[1].find(m=>m.memberId===receipt.memberId):null;
 const savedEntry=savedMember?currentCheck(savedMember.night,savedMember.slot):null;
 const receiptConfirmed=savedEntry?.id===receipt?.id&&Boolean(receipt);
 const heading=useRef(null),feedback=useRef(null);
 useEffect(()=>{if(receiptConfirmed)feedback.current?.focus();},[receiptConfirmed,receipt?.id]);
 function record(memberId,date,input){onRecord(memberId,date,input);setReceipt({memberId,slot:input.scheduledFor,id:input.id});setCorrecting(false);}
 function changeQueue(value){setChosenQueue(value);setSelected(null);}
 return <section className="af-night-recording" aria-label="Perform bed checks">
  <h3>Perform checks</h3>
  {!chart.members.length?<><p>No saved member schedules for this unit and night.</p><button type="button" className="secondary-button" onClick={onSetup}>Set up this night</button></>:<>
   <p role="status" tabIndex={-1} ref={heading} className="af-quick-progress"><strong>{remaining}</strong> due checks left · {queues.currentCount} current · {queues.earlierCount} earlier</p>
   {receiptConfirmed?<section className="af-quick-receipt" aria-label="Last saved check"><p tabIndex={-1} ref={feedback} role="status"><strong>Saved: {savedMember.name} — {shortStatus[savedEntry.status]}</strong><span className="af-quick-receipt-time">Scheduled {nightTimeLabel(savedMember.slot,savedMember.night.zone)} · Recorded {nightTimeLabel(savedEntry.recordedAt,savedMember.night.zone)}</span></p><button type="button" className="secondary-button" aria-expanded={correcting} onClick={()=>setCorrecting(v=>!v)}>{correcting?"Close correction":"Correct last saved check"}</button>{correcting?<CheckCell key={savedEntry.id} member={savedMember} date={date} staff={staff} now={Math.max(now,savedEntry.recordedAt)} onRecord={record}/>:null}</section>:null}
   {!staff.trim()&&(remaining||returns.length)?<p className="af-quick-instruction">Enter your staff initials above to record checks.</p>:null}
   <div className="af-quick-queue-nav" aria-label="Recording queue"><button type="button" data-queue="current" aria-pressed={mode==="current"} className="secondary-button" onClick={()=>changeQueue("current")}>Current checks ({queues.currentCount})</button><button type="button" data-queue="earlier" aria-pressed={mode==="earlier"} className="secondary-button" onClick={()=>changeQueue("earlier")}>Earlier checks ({queues.earlierCount})</button></div>
   {mode==="earlier"&&queues.earlierCount?<p className="af-quick-earlier-note">Earlier scheduled checks. Document a past observation only if it actually occurred at that check. If missed, use Not observed; do not use a present observation for an earlier slot.</p>:null}
   {round?<><h4 className="af-quick-round-time">{mode==="current"?"Current scheduled round: ":"Earlier scheduled round: "}{nightTimeLabel(round[0],round[1][0].night.zone)}</h4>
    <p className="field-help">Record only what was actually observed at the scheduled check. If it was missed, report Not observed. A late entry retains its real recording time.</p>
    {rounds.length>1?<div className="af-quick-round-nav"><label>Choose outstanding round<select value={round[0]} onChange={e=>setSelected(Number(e.target.value))}>{rounds.map(([t,m])=><option key={t} value={t}>{nightTimeLabel(t,m[0].night.zone)} · {m.length} left</option>)}</select></label></div>:null}
    <div className="af-quick-grid">{round[1].map(m=><QuickCheck key={mode+"-"+m.memberId+"-"+m.slot} member={m} date={date} staff={staff} onRecord={record} mode={mode}/>)}</div>
   </>:<p className="af-quick-empty" role="status">{mode==="current"&&queues.earlierCount?(queues.active?"No current checks outstanding. ":"Current monitoring intervals have ended. ")+"Earlier checks still need documentation. Select Earlier checks to review them.":remaining?"No outstanding checks in this queue. Select Current checks to review due work.":nextScheduled?"No checks due yet or outstanding. Next scheduled round: "+nightTimeLabel(nextScheduled,chart.rows.find(([t])=>t===nextScheduled)[1][0].night.zone):"No outstanding due checks in this saved night."}</p>}
   {returns.length?<details className="af-loa-returns"><summary>Reported away — {returns.length} {returns.length===1?"member":"members"} · document return</summary><p>Report an early return only when actually observed at a due scheduled check. No earlier checks are backfilled.</p>{returns.map(m=><LoaReturnCard key={m.memberId+"|"+m.rangeId} member={m} date={date} staff={staff} onRecord={record}/>)}</details>:null}
   <button type="button" className="secondary-button" onClick={onReview}>Review or correct a saved check</button>
  </>}
 </section>;
}
export default function UnitBedChecks({profiles,onSave,onRecord,onSaveRoster,initialDate}){
 const [date,setDate]=useState(initialDate??defaultNightDate()),[unit,setUnit]=useState("Unit A"),[staff,setStaff]=useState(""),[filter,setFilter]=useState("all"),[now,setNow]=useState(Date.now),[view,setView]=useState("guided"),[roundSlot,setRoundSlot]=useState(null),[historyPeriod,setHistoryPeriod]=useState("week"),[printMode,setPrintMode]=useState("night"),[memberFilter,setMemberFilter]=useState("all"),[historyCutoff,setHistoryCutoff]=useState("");
 function print(mode){flushSync(()=>setPrintMode(mode));window.print();}
 useEffect(()=>{const reset=()=>setPrintMode("night");window.addEventListener("afterprint",reset);return()=>window.removeEventListener("afterprint",reset);},[]);
 useEffect(()=>{setRoundSlot(null);setMemberFilter("all");},[date,unit]);
 useEffect(()=>{
  const refresh=()=>setNow(Date.now()),timer=setInterval(refresh,30000);
  window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
  return()=>{clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};
 },[]);
 const names=useMemo(()=>[...new Set(profiles.flatMap(p=>[...normalizeBedCheckNights(p.bedCheckNights).map(n=>n.unit),normalizeBedCheckPreference(p.bedCheckPreference)?.unit].filter(Boolean)))].sort(),[profiles]);
 const chart=useMemo(()=>unitNightRows(profiles,date,unit.trim()),[profiles,date,unit]);
 const historyNow=historyCutoff?Math.min(now,recordedThrough(historyCutoff,"UTC")):now;
 const historyProfiles=useMemo(()=>historyCutoff?projectBedCheckProfiles(profiles,historyNow):profiles,[profiles,historyCutoff,historyNow]);
 const report=unitHandoff(chart,now),outstanding=unitOutstandingSummary(chart,now);
 const visibleChart=useMemo(()=>filterNightChart(chart,memberFilter),[chart,memberFilter]);
 const visibleOutstanding=unitOutstandingSummary(visibleChart,now),recommended=currentRound(visibleChart,now);
 const round=filter==="pending"?outstandingRoundFor(visibleChart,roundSlot,now):visibleChart.rows.find(([t])=>t===roundSlot)??recommended;
 function openOutstanding(slot,member="all"){setView("round");setFilter("pending");setMemberFilter(member);setRoundSlot(slot);}
 const coverage=report.reduce((sum,m)=>sum+m.range.loaRangeDue,0),futureCoverage=report.reduce((sum,m)=>sum+m.range.loaRangeUpcoming,0);
 const totals=chart.members.reduce((sum,m)=>{const c=nightSummary(m.night,now);for(const k of Object.keys(sum))sum[k]+=c[k];return sum;},{scheduled:0,observed:0,loa:0,unobserved:0,pending:0,upcoming:0});
 return <section className="panel af-night-dashboard" aria-label="Unit bed checks">
  <div className="section-heading-row"><div><p className="eyebrow">Residential · overnight</p><h2>Unit bed checks</h2><p>Set up the night, perform checks, or review the saved record.</p></div></div>
  <div className="af-adaptive-fields">
   <label>Night starting date (evening)<input className="af-night-date" type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value);}}/></label>
   <label>Unit name<input list="af-night-units" maxLength={80} value={unit} onChange={e=>setUnit(e.target.value)}/><datalist id="af-night-units">{names.map(n=><option key={n} value={n}/>)}</datalist></label>
   <label>Staff initials or display name<input maxLength={80} value={staff} onChange={e=>setStaff(e.target.value)} placeholder="Required to record"/></label>
  </div>
  <p className="field-help">Fictional documentation only. Staff names are self-entered. Awake and Asleep must be confirmed at every actual check.</p>
  <nav className="af-night-task-nav" aria-label="Bed-check tasks">{[["guided","Perform checks"],["setup","Set up night"],["matrix","Review chart"],["reports","Reports"]].map(([id,label])=><button type="button" key={id} className="secondary-button" aria-pressed={id==="matrix"?["matrix","chart","round"].includes(view):view===id} onClick={()=>{setView(id);setFilter("all");setMemberFilter("all");setRoundSlot(null);}}>{label}</button>)}</nav>
  {view==="guided"?<RecordingView key={date+"|"+unit} chart={chart} date={date} staff={staff} now={now} onRecord={onRecord} onReview={()=>{setView("matrix");setFilter("all");setMemberFilter("all");}} onSetup={()=>setView("setup")}/>:null}
  {view==="setup"?<><h3>Set up night</h3><p>Choose members, monitoring intervals and times. Copy the previous roster if available; observations are never copied.</p></>:null}
  {view==="setup"?<RosterEditor key={date+"|"+unit} profiles={profiles} date={date} unit={unit} onSave={onSave} onSaveRoster={onSaveRoster}/>:null}
  {view==="setup"?<button type="button" className="secondary-button" onClick={()=>setView("guided")}>Return to perform checks</button>:null}
  {["matrix","chart","round","reports"].includes(view)?<>
  <h3>{unit.trim()||"Unnamed unit"} — {date}</h3>
  <div className="af-night-counts">{Object.entries({observed:"Observed",pending:"Outstanding",loa:"LOA entries",unobserved:"Not observed"}).map(([k,label])=><div key={k}><strong>{k==="pending"?totals.pending-coverage:totals[k]}</strong><span>{label}</span></div>)}</div>
  <details className="af-night-range-details"><summary>Schedule and reported absence totals</summary><p className="af-night-range-summary">{totals.scheduled} scheduled · {totals.upcoming} upcoming (includes future LOA range). Due LOA range slots: {coverage} · future reported-range slots: {futureCoverage} · due without entry or LOA range: {totals.pending-coverage}. Range slots are not individually confirmed.</p></details>
  {view!=="reports"?<div className="row-actions af-night-view"><button type="button" aria-pressed={view==="chart"} onClick={()=>setView("chart")}>Full chart</button><button type="button" aria-pressed={view==="matrix"} onClick={()=>setView("matrix")}>Compact matrix</button><button type="button" aria-pressed={view==="round"} onClick={()=>{setView("round");setRoundSlot(null);}}>Current round</button><button type="button" className="secondary-button" onClick={()=>print("night")}>Print overnight chart</button></div>:<button type="button" className="secondary-button" onClick={()=>print("night")}>Print overnight chart</button>}
  <details className="af-night-outstanding"><summary>Outstanding checks — {outstanding.checkCount} across {outstanding.roundCount} rounds</summary>
   <p role="status">{outstanding.checkCount?"Due checks without a recorded entry or reported LOA range. Suggested Awake or Asleep still require confirmation.":"No due checks without an entry or reported LOA range in this saved chart."}</p>
   {outstanding.earliest!==null?<button type="button" className="secondary-button" onClick={()=>openOutstanding(null)}>Open earliest outstanding round</button>:null}
   {outstanding.members.map(m=><div key={m.memberId} className="af-night-outstanding-member" data-member-id={m.memberId}><strong>{m.name}</strong><span>{m.count} outstanding</span>{m.earliest!==null?<button type="button" className="secondary-button" onClick={()=>openOutstanding(m.earliest,m.memberId)}>Review {nightTimeLabel(m.earliest,m.zone)}</button>:null}</div>)}
  </details>
  <details className="af-night-handoff"><summary>Morning handoff summary</summary><button type="button" className="secondary-button" onClick={()=>print("handoff")}>Print unit handoff</button><HandoffSummary chart={chart} now={now}/></details>
  {view!=="reports"?<>
  {view==="round"&&round?<><button type="button" className="secondary-button" onClick={()=>{setRoundSlot(null);setFilter("all");}}>Go to next outstanding round</button><label>Check round<select className="af-night-round-select" value={round[0]} onChange={e=>setRoundSlot(Number(e.target.value))}>{(filter==="pending"?outstandingRounds(visibleChart,now):visibleChart.rows).map(([t,m])=><option key={t} value={t}>{nightTimeLabel(t,m[0].night.zone)} · {m.length} scheduled</option>)}</select></label></>:null}
  {view==="round"?<button type="button" className="secondary-button" onClick={()=>{setRoundSlot(null);setFilter("pending");}}>Review outstanding only</button>:null}
  <label>Member filter<select className="af-night-member-filter" value={memberFilter} onChange={e=>{setMemberFilter(e.target.value);setRoundSlot(null);}}><option value="all">All unit members</option>{chart.members.map(m=><option key={m.memberId} value={m.memberId}>{m.name}</option>)}</select></label>
  <label>Show checks<select className="af-night-filter" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All scheduled checks</option><option value="pending">Due / not recorded</option><option value="recorded">Recorded entries</option></select></label>
  <button type="button" className="secondary-button" onClick={()=>setNow(Date.now())}>Refresh due status</button>
  {filter==="pending"&&visibleOutstanding.checkCount===0&&chart.members.length?<p role="status">No outstanding checks in the selected member view.</p>:null}
  {chart.members.length?(view==="matrix"?<NightMatrix key={date+"|"+unit+"|"+memberFilter+"|"+filter} chart={visibleChart} now={now} date={date} staff={staff} onRecord={onRecord} filter={filter}/>:<div className="af-night-timeline">{(view==="round"?(round?[round]:[]):visibleChart.rows).map(([slot,members])=>{
    const filtered=members.filter(m=>filter==="all"||(filter==="recorded"?Boolean(currentCheck(m.night,slot)):slot<=now&&!currentCheck(m.night,slot)&&!carriedCheck(m.night,slot)?.loaRange));
    return filtered.length?<section className="af-night-row" key={slot}><h4>{nightTimeLabel(slot,filtered[0].night.zone)}</h4><div className="af-night-grid">{filtered.map(m=><CheckCell key={m.memberId+"-"+slot} member={m} date={date} staff={staff} now={now} onRecord={onRecord}/>)}</div></section>:null;
   })}</div>):<p>No saved member schedules for this unit and night.</p>}
  </>:null}
  <HistoryPanel profiles={historyProfiles} unit={unit} date={date} now={historyNow} period={historyPeriod} setPeriod={setHistoryPeriod} cutoffDate={historyCutoff} setCutoffDate={setHistoryCutoff} onPrint={()=>print("history")}/>
  </>:null}
  <NightPrint chart={chart} date={date} unit={unit} now={now} profiles={profiles} period={historyPeriod} mode={printMode} historyNow={historyNow} historyProfiles={historyProfiles} cutoffDate={historyCutoff}/>
 </section>;
}
