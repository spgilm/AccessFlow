import {useState,useMemo,useEffect} from "react";
import {createId} from "../../../utils/formatters.js";
import {defaultNightDate,normalizeBedCheckNights,saveUnitNight,appendBedCheck,unitNightRows,nightSummary,nightTimeLabel,currentCheck,checkStatuses,carriedCheck,currentRound,normalizeBedCheckPreference,unitHandoff,nightRangeSummary,nightSlots} from "../../../utils/unitBedChecks.js";

function CheckCell({member,date,staff,now,onRecord}){
 const {night,slot,name,memberId}=member;
 const history=night.entries.filter(e=>e.scheduledFor===slot),latest=currentCheck(night,slot);
 const [status,setStatus]=useState(""),[note,setNote]=useState(""),[error,setError]=useState(""),[loaThroughEnd,setLoaThroughEnd]=useState(false);
 const carry=carriedCheck(night,slot);
 const label=nightTimeLabel(slot,night.zone);
 function record(value,range=false,reason=note){
  try{
   onRecord(memberId,date,{id:createId("bed-check"),scheduledFor:slot,status:value,staff,note:reason,loaThroughEnd:range});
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
   <label>{latest?"Revise status":"Status"}<select aria-label={name+" "+label+" status"} value={status} onChange={e=>{setStatus(e.target.value);setError("");setLoaThroughEnd(false);}}>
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
 const [selected,setSelected]=useState(()=>Object.fromEntries(profiles.flatMap(p=>{const pref=normalizeBedCheckPreference(p.bedCheckPreference);return pref?.unit===unit.trim()?[[p.id,{...pref,included:true}]]:[];}))),[error,setError]=useState(""),[message,setMessage]=useState("");
 function update(p,patch){setSelected(old=>({...old,[p.id]:{included:false,start:"20:00",end:"06:00",interval:15,...old[p.id],...patch}}));}
 function submit(e){
  e.preventDefault();
  const roster=profiles.filter(p=>selected[p.id]?.included&&!normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date)).map(p=>({memberId:p.id,...selected[p.id]}));
  try{onSave(roster,date,unit);setError("");setMessage("Night schedules saved.");}catch(e){setError(e.message);}
 }
 function saveReusable(){
  try{onSaveRoster(profiles.filter(p=>selected[p.id]?.included).map(p=>({memberId:p.id,...selected[p.id]})),unit);setError("");setMessage("Reusable unit roster saved. Existing night schedules unchanged.");}catch(e){setError(e.message);}
 }
 return <details className="af-night-roster" open><summary>Choose members and configure check schedules</summary>
  <form onSubmit={submit}>
   <div className="af-night-roster-grid">{profiles.map(p=>{
    const nights=normalizeBedCheckNights(p.bedCheckNights),saved=nights.find(n=>n.date===date),prior=nights.filter(n=>n.unit===unit&&n.date<date).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const settings=selected[p.id]??{included:false,start:prior?.start??"20:00",end:prior?.end??"06:00",interval:prior?.interval??15};
    return <fieldset key={p.id} className="af-night-member"><legend>{p.name}</legend>
     {saved?<p>Chart saved for {saved.unit} · {saved.interval} min · {saved.start}–{saved.end}</p>:null}<>
      {normalizeBedCheckPreference(p.bedCheckPreference)?.unit&&normalizeBedCheckPreference(p.bedCheckPreference)?.unit!==unit.trim()?<p className="field-help">Reusable assignment: {normalizeBedCheckPreference(p.bedCheckPreference).unit}. Saving this roster moves the member's future assignment.</p>:null}
      <label className="checkbox-row"><input type="checkbox" checked={settings.included} onChange={e=>update(p,{...settings,included:e.target.checked})}/> Include in unit roster</label>
      {settings.included?<div className="af-adaptive-fields">
       <label>Interval<select value={settings.interval} onChange={e=>update(p,{interval:Number(e.target.value)})}>{[15,30,60].map(v=><option key={v} value={v}>{v} minutes</option>)}</select></label>
       <label>Start time<input type="time" required value={settings.start} onChange={e=>update(p,{start:e.target.value})}/></label>
       <label>End time<input type="time" required value={settings.end} onChange={e=>update(p,{end:e.target.value})}/></label>
      </div>:null}
     </>
    </fieldset>;
   })}</div>
   <p className="field-help">The date is the evening the chart starts. An earlier end time means the next day; a check at the end time is included when it falls on the interval. Saved charts preserve the original schedule.</p>
   <div className="row-actions"><button type="button" className="secondary-button" onClick={saveReusable}>Save reusable roster</button><button type="submit" className="primary-wide-button">Save selected member schedules</button></div>
   {message?<p role="status">{message}</p>:null}
   {error?<p role="alert">{error}</p>:null}
  </form>
 </details>;
}
function NightPrint({chart,date,unit,now}){
 return <section className="af-night-print"><h1>AccessFlow overnight chart — {unit} — {date}</h1><p>Fictional documentation. Suggested statuses are not observations. LOA ranges are staff-reported absences. Printed {new Date(now).toLocaleString()}.</p>
 {chart.members.map(m=><section key={m.memberId}><h2>{m.name} · {m.night.interval} min · {m.night.start}–{m.night.end}</h2><table><thead><tr><th>Scheduled</th><th>Recorded status / suggestion</th><th>Recorded time / staff / notes</th></tr></thead><tbody>{nightSlots(m.night).map(t=>{const entry=currentCheck(m.night,t),carry=carriedCheck(m.night,t);return <tr key={t}><td>{nightTimeLabel(t,m.night.zone)}</td><td>{entry?checkStatuses[entry.status]+(entry.loaThroughEnd?" (range through end)":""):carry?checkStatuses[carry.status]+(carry.loaRange?" (reported range)":" (suggested only)"):t<=now?"Unrecorded":"Upcoming"}</td><td>{entry?nightTimeLabel(entry.recordedAt,m.night.zone)+" · "+entry.staff+" · "+entry.note:"—"}</td></tr>})}</tbody></table></section>)}
 </section>;
}
export default function UnitBedChecks({profiles,onSave,onRecord,onSaveRoster,initialDate}){
 const [date,setDate]=useState(initialDate??defaultNightDate()),[unit,setUnit]=useState("Unit A"),[staff,setStaff]=useState(""),[filter,setFilter]=useState("all"),[now,setNow]=useState(Date.now),[view,setView]=useState("chart"),[roundSlot,setRoundSlot]=useState(null);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer);},[]);
 const names=useMemo(()=>[...new Set(profiles.flatMap(p=>[...normalizeBedCheckNights(p.bedCheckNights).map(n=>n.unit),normalizeBedCheckPreference(p.bedCheckPreference)?.unit].filter(Boolean)))].sort(),[profiles]);
 const chart=useMemo(()=>unitNightRows(profiles,date,unit.trim()),[profiles,date,unit]);
 const report=unitHandoff(chart,now),recommended=currentRound(chart,now),round=chart.rows.find(([t])=>t===roundSlot)??recommended;
 const coverage=report.reduce((sum,m)=>sum+m.range.loaRangeDue,0),futureCoverage=report.reduce((sum,m)=>sum+m.range.loaRangeUpcoming,0);
 const totals=chart.members.reduce((sum,m)=>{const c=nightSummary(m.night,now);for(const k of Object.keys(sum))sum[k]+=c[k];return sum;},{scheduled:0,observed:0,loa:0,unobserved:0,pending:0,upcoming:0});
 return <section className="panel af-night-dashboard" aria-label="Unit bed checks">
  <div className="section-heading-row"><div><p className="eyebrow">Residential · overnight</p><h2>Unit bed checks</h2><p>Choose the unit and night, then record each member's scheduled check.</p></div></div>
  <div className="af-adaptive-fields">
   <label>Night starting date<input type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value);}}/></label>
   <label>Unit name<input list="af-night-units" maxLength={80} value={unit} onChange={e=>setUnit(e.target.value)}/><datalist id="af-night-units">{names.map(n=><option key={n} value={n}/>)}</datalist></label>
   <label>Staff initials or display name<input maxLength={80} value={staff} onChange={e=>setStaff(e.target.value)} placeholder="Required to record"/></label>
  </div>
  <p className="field-help">Fictional documentation only; not a safety alarm or staffing substitute. Staff display names are self-entered, not authenticated. LOA and not observed are status reports, not direct checks. Record only what was actually observed or reported; late entries retain the real recording time.</p>
  <RosterEditor key={date+"|"+unit} profiles={profiles} date={date} unit={unit} onSave={onSave} onSaveRoster={onSaveRoster}/>
  <h3>{unit.trim()||"Unnamed unit"} — {date}</h3>
  <div className="af-night-counts">{Object.entries({scheduled:"Scheduled",observed:"Observed",loa:"LOA",unobserved:"Not observed",pending:"Due / unrecorded",upcoming:"Upcoming"}).map(([k,label])=><div key={k}><strong>{totals[k]}</strong><span>{label}</span></div>)}</div>
  <p className="af-night-range-summary">Due LOA range slots: {coverage} · future reported-range slots: {futureCoverage} · due without entry or LOA range: {totals.pending-coverage}. Range slots are not individually confirmed.</p>
  <div className="row-actions af-night-view"><button type="button" aria-pressed={view==="chart"} onClick={()=>setView("chart")}>Full chart</button><button type="button" aria-pressed={view==="round"} onClick={()=>{setView("round");setRoundSlot(null);}}>Current round</button><button type="button" className="secondary-button" onClick={()=>window.print()}>Print overnight chart</button></div>
  <details className="af-night-handoff"><summary>Morning handoff summary</summary>{report.map(m=><p key={m.memberId}><strong>{m.name}</strong> · {m.summary.observed} observed · {m.summary.loa} LOA entries · {m.range.loaRangeDue} due range slots · {m.summary.unobserved} not observed · {m.range.actionableDue} due/unrecorded · {m.summary.upcoming} upcoming (including {m.range.loaRangeUpcoming} range slots)</p>)}</details>
  {view==="round"&&round?<label>Check round<select value={round[0]} onChange={e=>setRoundSlot(Number(e.target.value))}>{chart.rows.map(([t,m])=><option key={t} value={t}>{nightTimeLabel(t,m[0].night.zone)} · {m.length} scheduled</option>)}</select></label>:null}
  <label>Show checks<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All scheduled checks</option><option value="pending">Due / not recorded</option><option value="recorded">Recorded entries</option></select></label>
  <button type="button" className="secondary-button" onClick={()=>setNow(Date.now())}>Refresh due status</button>
  {chart.members.length?<div className="af-night-timeline">{(view==="round"?(round?[round]:[]):chart.rows).map(([slot,members])=>{
    const filtered=members.filter(m=>filter==="all"||(filter==="recorded"?Boolean(currentCheck(m.night,slot)):slot<=now&&!currentCheck(m.night,slot)&&!carriedCheck(m.night,slot)?.loaRange));
    return filtered.length?<section className="af-night-row" key={slot}><h4>{nightTimeLabel(slot,filtered[0].night.zone)}</h4><div className="af-night-grid">{filtered.map(m=><CheckCell key={m.memberId+"-"+slot} member={m} date={date} staff={staff} now={now} onRecord={onRecord}/>)}</div></section>:null;
   })}</div>:<p>No saved member schedules for this unit and night.</p>}
  <NightPrint chart={chart} date={date} unit={unit} now={now}/>
 </section>;
}
