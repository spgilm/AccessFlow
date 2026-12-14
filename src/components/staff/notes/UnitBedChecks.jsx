/** Coordinates overnight roster, matrix, guided recording and reporting. Clock and filters are local presentation; explicit status and historical cutoff semantics are delegated to the bed-check domain. */
import {useState,useMemo,useEffect} from "react";
import {flushSync} from "react-dom";
import {recordedThrough} from "../../../utils/careSchedule.js";
import {defaultNightDate,normalizeBedCheckNights,unitNightRows,nightSummary,nightTimeLabel,currentRound,normalizeBedCheckPreference,unitHandoff,unitOutstandingSummary,filterNightChart,outstandingRoundFor,outstandingRounds,projectBedCheckProfiles,matchesBedCheckFilter} from "../../../utils/unitBedChecks.js";
import {CheckCell} from "./BedCheckCell.jsx";
import {RosterEditor} from "./BedCheckRoster.jsx";
import {NightMatrix} from "./BedCheckMatrix.jsx";
import {HandoffSummary,HistoryPanel,NightPrint} from "./BedCheckReports.jsx";
import {RecordingView} from "./BedCheckRecording.jsx";

/** Coordinate date, unit, staff, navigation, clock refresh, historical cutoff and printing; persistence is delegated to supplied callbacks. */
export default function UnitBedChecks({profiles,onSave,onRecord,onSaveRoster,initialDate}){
 const [date,setDate]=useState(initialDate??defaultNightDate()),[unit,setUnit]=useState("Unit A"),[staff,setStaff]=useState(""),[filter,setFilter]=useState("all"),[now,setNow]=useState(Date.now),[view,setView]=useState("guided"),[roundSlot,setRoundSlot]=useState(null),[historyPeriod,setHistoryPeriod]=useState("week"),[printMode,setPrintMode]=useState("night"),[memberFilter,setMemberFilter]=useState("all"),[historyCutoff,setHistoryCutoff]=useState("");
 // Synchronously select print content before opening the browser print dialog.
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
 // Navigate to an outstanding round and optional member filter without modifying records.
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
    const filtered=members.filter(m=>matchesBedCheckFilter(m.night,slot,filter,now));
    return filtered.length?<section className="af-night-row" key={slot}><h4>{nightTimeLabel(slot,filtered[0].night.zone)}</h4><div className="af-night-grid">{filtered.map(m=><CheckCell key={m.memberId+"-"+slot} member={m} date={date} staff={staff} now={now} onRecord={onRecord}/>)}</div></section>:null;
   })}</div>):<p>No saved member schedules for this unit and night.</p>}
  </>:null}
  <HistoryPanel profiles={historyProfiles} unit={unit} date={date} now={historyNow} period={historyPeriod} setPeriod={setHistoryPeriod} cutoffDate={historyCutoff} setCutoffDate={setHistoryCutoff} onPrint={()=>print("history")}/>
  </>:null}
  <NightPrint chart={chart} date={date} unit={unit} now={now} profiles={profiles} period={historyPeriod} mode={printMode} historyNow={historyNow} historyProfiles={historyProfiles} cutoffDate={historyCutoff}/>
 </section>;
}
