import { useMemo, useState } from "react";
import CareObservationForm from "../../shared/CareObservationForm.jsx";
import { careKinds,careSources,careSourceGroup,careTimeline } from "../../../utils/careObservations.js";
import { localDateKey,recordsInWindow,reportPeriods,reportingWindow } from "../../../utils/residentialReporting.js";
import { units } from "../../../utils/measurement.js";

const groups = {observed:"Direct staff observations","self-report":"Member-reported information",other:"Other / unspecified source"};
export default function ResidentialCarePanel({profile,onRecord,onSetSelfReport}) {
  const [date,setDate] = useState(()=>localDateKey(Date.now()));
  const [period,setPeriod] = useState("day");
  const [source,setSource] = useState("all");
  const [kind,setKind] = useState("all");
  const timeline = useMemo(()=>careTimeline(profile),[profile?.careObservations,profile?.formSubmissions]);
  const filtered = recordsInWindow(timeline,date,period).filter(r=>(kind==="all"||r.kind===kind)&&(source==="all"||careSourceGroup(r.source)===source));
  if(!profile)return null;
  return <section className="panel" aria-label="Residential care dashboard">
    <h2>Residential care dashboard</h2>
    <p>Fictional records only. Member reports remain separate from direct staff observations; neither is automatically verified.</p>
    <label><input type="checkbox" checked={Boolean(profile.careSelfReportEnabled)} onChange={e=>onSetSelfReport(e.target.checked)}/> Enable member self-reporting in About me</label>
    <details><summary>Record a staff care observation</summary><CareObservationForm channel="staff" unitSystem={profile.tracking?.unitSystem} onRecord={onRecord}/></details>
    <div className="row-actions">
      <label>Period <select value={period} onChange={e=>setPeriod(e.target.value)}>{reportPeriods.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      {period!=="all"?<label>Start date <input type="date" value={date} onChange={e=>{try{reportingWindow(e.target.value,"day");setDate(e.target.value);}catch{/* Retain valid date. */}}}/></label>:null}
      <label>Category <select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All</option>{Object.entries(careKinds).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
      <label>Source <select value={source} onChange={e=>setSource(e.target.value)}><option value="all">All sources</option>{Object.entries(groups).map(([s,label])=><option key={s} value={s}>{label}</option>)}</select></label>
    </div>
    {Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=>{
      const rows=filtered.filter(r=>careSourceGroup(r.source)===g);
      return <section key={g}><h3>{label} — {rows.length}</h3>
        {rows.length?<ul>{rows.map(r=><li key={r.id}><strong>{careKinds[r.kind]} — {r.status}</strong> · {new Date(r.occurredAt).toLocaleString()} · {careSources[r.source]}
          {r.sleepMinutes!==undefined?" · "+r.sleepMinutes+" min":""}{r.mealPercent!==undefined?" · "+r.mealPercent+"%":""}
          {r.quantity?" · "+r.quantity.originalValue+" "+units[r.quantity.originalUnit].label:""}
          {r.notes?<p>{r.notes}</p>:null}<small>Recorded {new Date(r.recordedAt).toLocaleString()}{r.submissionId?" · Linked form":""}</small>
        </li>)}</ul>:<p>No entries in this selection.</p>}
      </section>;
    })}
    <p className="field-help">Care observations and legacy forms share a timeline. Fluid quantities are not added to the existing tracking total automatically; avoid entering the same event twice. This demo does not enforce private member accounts.</p>
  </section>;
}
