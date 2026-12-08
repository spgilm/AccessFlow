import {useState,useMemo,useEffect} from "react";
import {createId} from "../../../utils/formatters.js";
import {defaultNightDate,normalizeBedCheckNights,saveUnitNight,appendBedCheck,unitNightRows,nightSummary,nightTimeLabel,currentCheck,checkStatuses} from "../../../utils/unitBedChecks.js";

function CheckCell({member,date,staff,now,onRecord}){
 const {night,slot,name,memberId}=member;
 const history=night.entries.filter(e=>e.scheduledFor===slot),latest=currentCheck(night,slot);
 const [status,setStatus]=useState(""),[note,setNote]=useState(""),[error,setError]=useState("");
 const label=nightTimeLabel(slot,night.zone);
 function save(e){
  e.preventDefault();
  try{
   onRecord(memberId,date,{id:createId("bed-check"),scheduledFor:slot,status,staff,note});
   setStatus("");setNote("");setError("");
  }catch(e){setError(e.message);}
 }
 return <article className="af-night-cell" data-check-state={latest?latest.status:slot<=now?"pending":"upcoming"}>
  <strong>{name}</strong><small>{label}</small>
  <span className="af-night-status">{latest?checkStatuses[latest.status]:slot<=now?"Due / not recorded":"Upcoming"}</span>
  {latest?<small>Recorded {nightTimeLabel(latest.recordedAt,night.zone)} · {latest.staff}{latest.note?" · "+latest.note:""}</small>:null}
  {slot<=now?<form onSubmit={save} className="af-night-entry">
   <label>{latest?"Revise status":"Status"}<select aria-label={name+" "+label+" status"} value={status} onChange={e=>{setStatus(e.target.value);setError("");}}>
    <option value="">Choose status</option>{Object.entries(checkStatuses).map(([key,value])=><option key={key} value={key}>{value}</option>)}
   </select></label>
   {status?<><label>{latest?"Correction reason":status==="other"||status==="unobserved"?"Required explanation":"Optional note"}<textarea maxLength={1000} required={Boolean(latest)||status==="other"||status==="unobserved"} value={note} onChange={e=>setNote(e.target.value)}/></label>
   <button className="secondary-button" type="submit">{latest?"Save correction":"Record check"}</button></>:null}
   {error?<p role="alert">{error}</p>:null}
  </form>:null}
  {history.length>1?<details><summary>Entry history ({history.length})</summary><ol>{history.map(e=><li key={e.id}>{checkStatuses[e.status]} · {nightTimeLabel(e.recordedAt,night.zone)} · {e.staff}{e.note?" · "+e.note:""}</li>)}</ol></details>:null}
 </article>;
}
function RosterEditor({profiles,date,unit,onSave}){
 const [selected,setSelected]=useState({}),[error,setError]=useState("");
 function update(p,patch){setSelected(old=>({...old,[p.id]:{included:false,start:"20:00",end:"06:00",interval:15,...old[p.id],...patch}}));}
 function submit(e){
  e.preventDefault();
  const roster=profiles.filter(p=>selected[p.id]?.included).map(p=>({memberId:p.id,...selected[p.id]}));
  try{onSave(roster,date,unit);setSelected({});setError("");}catch(e){setError(e.message);}
 }
 return <details className="af-night-roster" open><summary>Choose members and configure check schedules</summary>
  <form onSubmit={submit}>
   <div className="af-night-roster-grid">{profiles.map(p=>{
    const nights=normalizeBedCheckNights(p.bedCheckNights),saved=nights.find(n=>n.date===date),prior=nights.filter(n=>n.unit===unit&&n.date<date).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const settings=selected[p.id]??{included:false,start:prior?.start??"20:00",end:prior?.end??"06:00",interval:prior?.interval??15};
    return <fieldset key={p.id} className="af-night-member"><legend>{p.name}</legend>
     {saved?<p>Chart saved for {saved.unit} · {saved.interval} min · {saved.start}–{saved.end}</p>:<>
      <label className="checkbox-row"><input type="checkbox" checked={settings.included} onChange={e=>update(p,{...settings,included:e.target.checked})}/> Include in unit tonight</label>
      {settings.included?<div className="af-adaptive-fields">
       <label>Interval<select value={settings.interval} onChange={e=>update(p,{interval:Number(e.target.value)})}>{[15,30,60].map(v=><option key={v} value={v}>{v} minutes</option>)}</select></label>
       <label>Start time<input type="time" required value={settings.start} onChange={e=>update(p,{start:e.target.value})}/></label>
       <label>End time<input type="time" required value={settings.end} onChange={e=>update(p,{end:e.target.value})}/></label>
      </div>:null}
     </>}
    </fieldset>;
   })}</div>
   <p className="field-help">The date is the evening the chart starts. An earlier end time means the next day; a check at the end time is included when it falls on the interval. Saved charts preserve the original schedule.</p>
   <button type="submit" className="primary-wide-button">Save selected member schedules</button>
   {error?<p role="alert">{error}</p>:null}
  </form>
 </details>;
}
export default function UnitBedChecks({profiles,onSave,onRecord,initialDate}){
 const [date,setDate]=useState(initialDate??defaultNightDate()),[unit,setUnit]=useState("Unit A"),[staff,setStaff]=useState(""),[filter,setFilter]=useState("all"),[now,setNow]=useState(Date.now);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer);},[]);
 const names=useMemo(()=>[...new Set(profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).map(n=>n.unit)))].sort(),[profiles]);
 const chart=useMemo(()=>unitNightRows(profiles,date,unit.trim()),[profiles,date,unit]);
 const totals=chart.members.reduce((sum,m)=>{const c=nightSummary(m.night,now);for(const k of Object.keys(sum))sum[k]+=c[k];return sum;},{scheduled:0,observed:0,loa:0,unobserved:0,pending:0,upcoming:0});
 return <section className="panel af-night-dashboard" aria-label="Unit bed checks">
  <div className="section-heading-row"><div><p className="eyebrow">Residential · overnight</p><h2>Unit bed checks</h2><p>Choose the unit and night, then record each member's scheduled check.</p></div></div>
  <div className="af-adaptive-fields">
   <label>Night starting date<input type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value);}}/></label>
   <label>Unit name<input list="af-night-units" maxLength={80} value={unit} onChange={e=>setUnit(e.target.value)}/><datalist id="af-night-units">{names.map(n=><option key={n} value={n}/>)}</datalist></label>
   <label>Staff initials or display name<input maxLength={80} value={staff} onChange={e=>setStaff(e.target.value)} placeholder="Required to record"/></label>
  </div>
  <p className="field-help">Fictional documentation only; not a safety alarm or staffing substitute. Staff display names are self-entered, not authenticated. LOA and not observed are status reports, not direct checks. Record only what was actually observed or reported; late entries retain the real recording time.</p>
  <RosterEditor key={date+"|"+unit} profiles={profiles} date={date} unit={unit} onSave={onSave}/>
  <h3>{unit.trim()||"Unnamed unit"} — {date}</h3>
  <div className="af-night-counts">{Object.entries({scheduled:"Scheduled",observed:"Observed",loa:"LOA",unobserved:"Not observed",pending:"Due / unrecorded",upcoming:"Upcoming"}).map(([k,label])=><div key={k}><strong>{totals[k]}</strong><span>{label}</span></div>)}</div>
  <label>Show checks<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All scheduled checks</option><option value="pending">Due / not recorded</option><option value="recorded">Recorded entries</option></select></label>
  <button type="button" className="secondary-button" onClick={()=>setNow(Date.now())}>Refresh due status</button>
  {chart.members.length?<div className="af-night-timeline">{chart.rows.map(([slot,members])=>{
    const filtered=members.filter(m=>filter==="all"||(filter==="recorded"?Boolean(currentCheck(m.night,slot)):slot<=now&&!currentCheck(m.night,slot)));
    return filtered.length?<section className="af-night-row" key={slot}><h4>{nightTimeLabel(slot,filtered[0].night.zone)}</h4><div className="af-night-grid">{filtered.map(m=><CheckCell key={m.memberId+"-"+slot} member={m} date={date} staff={staff} now={now} onRecord={onRecord}/>)}</div></section>:null;
   })}</div>:<p>No saved member schedules for this unit and night.</p>}
 </section>;
}
