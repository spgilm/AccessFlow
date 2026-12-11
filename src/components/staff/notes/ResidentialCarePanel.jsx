import { useMemo, useState, useEffect } from "react";
import {flushSync} from "react-dom";
import CareObservationForm from "../../shared/CareObservationForm.jsx";
import CarePlanRegisterPanel from "./CarePlanRegisterPanel.jsx";
import {SubmittedForm} from "./SubmittedForm.jsx";
import {normalizeCarePlanRevisions,matchesCarePlanLink} from "../../../utils/carePlanRegister.js";
import { careKinds,careSources,careSourceGroup,careTimeline } from "../../../utils/careObservations.js";
import { fluidTotalsBySource,localDateKey,recordsInWindow,reportingWindow,timestampedCareReport } from "../../../utils/residentialReporting.js";
import {careScheduleAt,deviceScheduleZone,recordedThrough} from "../../../utils/careSchedule.js";
import { units,volumeUnit } from "../../../utils/measurement.js";
import { trackingForProfile } from "../../../utils/tracking.js";
import ReportPeriodPicker from "../../shared/ReportPeriodPicker.jsx";
import CareSchedulePanel from "./CareSchedulePanel.jsx";
import {possibleCarePairs} from "../../../utils/datedReview.js";
import {normalizeCareReviewEvents,reviewHistory,pairKey,amendmentHistory,quantitativeField,latestPairDecisions,isUnresolvedPair,reviewerLabel} from "../../../utils/careReviewEvents.js";
import CareReviewEditor from "./CareReviewEditor.jsx";
import QuantitativeAmendmentEditor from "./QuantitativeAmendmentEditor.jsx";

const groups = {observed:"Direct staff observations","self-report":"Member-reported information",other:"Other / unspecified source"};
export default function ResidentialCarePanel({profile,onRecord,onSetSelfReport,onSaveSchedule,onRecordReview,reviewContext,onSaveCarePlan}) {
  const [date,setDate] = useState(()=>localDateKey(Date.now()));
  const [period,setPeriod] = useState("day");
  const [source,setSource] = useState("all");
  const [kind,setKind] = useState("all");
  const schedule=useMemo(()=>careScheduleAt(profile,date),[profile?.careSchedule,profile?.careScheduleRevisions,date]);
  const timeline = useMemo(()=>careTimeline(profile),[profile?.careObservations,profile?.formSubmissions]);
  const windowRows=useMemo(()=>recordsInWindow(timeline,date,period,"occurredAt",schedule.schedule).filter(r=>kind==="all"||r.kind===kind),[timeline,date,period,kind,schedule]);
  const filtered=useMemo(()=>windowRows.filter(r=>source==="all"||careSourceGroup(r.source)===source),[windowRows,source]);
  const [queue,setQueue]=useState("all");
  const [projectionDate,setProjectionDate]=useState("");
  const [reviewer,setReviewer]=useState("");
  const reviews=useMemo(()=>normalizeCareReviewEvents(profile),[profile?.careReviewEvents,profile?.careObservations,profile?.formSubmissions]);
  const decisions=useMemo(()=>latestPairDecisions(reviews),[reviews]);
  const candidates=useMemo(()=>possibleCarePairs(windowRows,31,source,(a,b)=>queue==="all"||(queue==="unresolved"?isUnresolvedPair(a,b,decisions):!isUnresolvedPair(a,b,decisions))),[windowRows,source,queue,decisions]);
  const outstanding=useMemo(()=>possibleCarePairs(windowRows,31,source,(a,b)=>isUnresolvedPair(a,b,decisions)).length,[windowRows,source,decisions]);
  const [cutoffZone,setCutoffZone]=useState(()=>careScheduleAt(profile,localDateKey(Date.now())).schedule.zone??deviceScheduleZone());
  const zones=[...new Set([cutoffZone,deviceScheduleZone(),"UTC",...((profile?.careScheduleRevisions??[]).map(r=>r.schedule?.zone).filter(Boolean))])];
  const [printing,setPrinting]=useState(false);
  useEffect(()=>{const reset=()=>setPrinting(false);window.addEventListener("afterprint",reset);return()=>window.removeEventListener("afterprint",reset);},[]);
  function printSnapshot(){flushSync(()=>setPrinting(true));window.print();}
  let cutoff=Infinity;
  if(projectionDate)try{cutoff=recordedThrough(projectionDate,cutoffZone);}catch{/* Invalid dates cannot define a cutoff. */}
  const [snapshotDate,setSnapshotDate]=useState(()=>localDateKey(Date.now()));
  const recordReview=input=>onRecordReview({...input,reviewer});
  const unit=volumeUnit(profile?.tracking?.unitSystem);
  const totals=useMemo(()=>fluidTotalsBySource(profile,trackingForProfile(profile),date,period,unit),[profile?.tracking,profile?.careObservations,profile?.formSubmissions,profile?.careSchedule,profile?.careScheduleRevisions,date,period,unit]);
  const amendedTotals=useMemo(()=>fluidTotalsBySource(profile,trackingForProfile(profile),date,period,unit,{amended:true,asOf:cutoff}),[profile?.tracking,profile?.careObservations,profile?.formSubmissions,profile?.careReviewEvents,profile?.careSchedule,profile?.careScheduleRevisions,date,period,unit,cutoff]);
  const snapshot=useMemo(()=>{try{return timestampedCareReport(profile,date,period,unit,recordedThrough(snapshotDate,cutoffZone));}catch{return null;}},[profile,date,period,unit,snapshotDate,cutoffZone]);
  const planHistory=useMemo(()=>normalizeCarePlanRevisions(profile?.carePlanRevisions),[profile?.carePlanRevisions]);
  if(!profile)return null;
  return <section className="panel af-care-dashboard" aria-label="Residential care dashboard">
    <h2>Residential care dashboard</h2>
    <p>Fictional records only. Member reports remain separate from direct staff observations; neither is automatically verified.</p>
    <details open className="af-care-entry"><summary>Record a staff care observation</summary><CareObservationForm channel="staff" unitSystem={profile.tracking?.unitSystem} onRecord={onRecord} memberName={profile.name} savedRecords={timeline.filter(r=>!r.submissionId)} visibleRecords={filtered} planRevisions={profile.carePlanRevisions}/></details>
    <CarePlanRegisterPanel revisions={profile.carePlanRevisions} onSave={onSaveCarePlan}/>
    <details className="af-care-settings"><summary>Member reporting preferences</summary><label className="checkbox-row"><input type="checkbox" checked={Boolean(profile.careSelfReportEnabled)} onChange={e=>onSetSelfReport(e.target.checked)}/> Enable optional member self-reporting</label></details>
    <CareSchedulePanel profile={profile} date={date} onSave={onSaveSchedule} onRecord={onRecord}/>
    <h3>Review recorded care</h3>
    <label>Recording cutoff time zone<select className="af-care-cutoff-zone" value={cutoffZone} onChange={e=>setCutoffZone(e.target.value)}>{zones.map(z=><option key={z} value={z}>{z}</option>)}</select></label>
    <p className="field-help">Both recording cutoffs use this explicit zone, independent of the schedule revision used for event boundaries.</p>
    <label>Reviewer initials or display name (optional)<input className="af-reviewer-name" maxLength={80} value={reviewer} onChange={e=>setReviewer(e.target.value)}/></label>
    <p className="field-help">{reviewContext?"Admitted "+reviewContext.role+" account context is recorded alongside the optional display name. This client-side context is not server-verified audit evidence.":"Self-entered attribution, not authenticated identity. Blank names are recorded as unspecified staff."}</p>
    <div className="af-adaptive-fields">
      <ReportPeriodPicker date={date} period={period} schedule={schedule.schedule} onDate={setDate} onPeriod={setPeriod}/>
      <label>Category <select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All</option>{Object.entries(careKinds).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
      <label>Source <select value={source} onChange={e=>setSource(e.target.value)}><option value="all">All sources</option>{Object.entries(groups).map(([s,label])=><option key={s} value={s}>{label}</option>)}</select></label>
    </div>
    {(kind==="all"||kind==="drink")?<section><h3>Recorded intake by information source</h3><ul>{Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=><li key={g}>{label}: {totals[g].total.toLocaleString(undefined,{maximumFractionDigits:2})} {units[unit].label} ({totals[g].count} quantitative entries)</li>)}</ul><p className="field-help">Separate source subtotals, not verified clinical totals. Other includes legacy intake and meal forms.</p>{reviews.some(e=>e.type==="quantitative-amendment")?<section className="af-amended-totals"><h4>Amended intake projection ({projectionDate?"through "+projectionDate:"latest versions"})</h4><label>Amendment recording cutoff (optional)<input className="af-amendment-cutoff" type="date" value={projectionDate} onChange={e=>setProjectionDate(e.target.value)}/></label><button type="button" className="secondary-button" onClick={()=>setProjectionDate("")}>Use latest versions</button><ul>{Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=><li key={g}>{label}: {amendedTotals[g].total.toLocaleString(undefined,{maximumFractionDigits:2})} {units[unit].label} ({amendedTotals[g].count} quantitative entries)</li>)}</ul><p className="field-help">Original subtotals above are retained. The cutoff applies to amendment versions only, through the end of the selected date in {cutoffZone}; original observations and legacy measurements remain current. This is not a complete as-of record snapshot.</p></section>:null}</section>:null}
    {Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=>{
      const rows=filtered.filter(r=>careSourceGroup(r.source)===g);
      return <section key={g}><h3>{label} — {rows.length}</h3>
        {rows.length?<ul>{rows.map(r=><li key={r.id}><strong>{careKinds[r.kind]} — {r.status}</strong> · {new Date(r.occurredAt).toLocaleString()} · {careSources[r.source]}
          {r.task?<p>Task: {r.task}</p>:null}{r.planReference?<p>Plan reference: {r.planReference}</p>:null}{r.planLink?<p>Linked reference: {r.planLink.reference} · revision {r.planLink.revision}{planHistory.some(plan=>matchesCarePlanLink(plan,r.planLink))?"":" · Original linked revision unavailable or conflicting"}</p>:null}
          {r.sleepMinutes!==undefined?" · "+r.sleepMinutes+" min":""}{r.mealPercent!==undefined?" · "+r.mealPercent+"%":""}
          {r.quantity?" · "+r.quantity.originalValue+" "+units[r.quantity.originalUnit].label:""}
          {r.notes?<p>{r.notes}</p>:null}<small>Recorded {new Date(r.recordedAt).toLocaleString()}{r.submissionId?" · Linked form":""}</small>
          <CareReviewEditor observationId={r.id} history={reviewHistory(reviews,r.id)} onRecord={recordReview}/>
          {quantitativeField(r)?<QuantitativeAmendmentEditor row={r} history={amendmentHistory(reviews,r.id)} onRecord={recordReview}/>:null}
        </li>)}</ul>:<p>No entries in this selection.</p>}
      </section>;
    })}
    <details className="af-reconciliation"><summary>Review possible repeated entries ({Math.min(candidates.length,30)}{candidates.length>30?"+":""})</summary><label>Review queue<select className="af-review-queue" value={queue} onChange={e=>setQueue(e.target.value)}><option value="all">All candidates</option><option value="unresolved">Unresolved / uncertain / reopened</option><option value="resolved">Disposition recorded</option></select></label><p role="status">Outstanding in selection: {Math.min(outstanding,30)}{outstanding>30?"+":""}</p><p>Same category and status within five minutes. A selected source shows pairs involving that source, including the other original account. These may be separate events or different accounts of one event. No automatic merge, deletion or total adjustment occurs.</p>{candidates.length?<ul className="af-training-history">{candidates.slice(0,30).map(({first,second})=><li key={pairKey(first.id,second.id)}><strong>{careKinds[first.kind]} — {first.status}</strong>{[first,second].map(row=><span key={row.id}>{new Date(row.occurredAt).toLocaleString()} · {careSources[row.source]}{row.quantity?" · "+row.quantity.originalValue+" "+units[row.quantity.originalUnit].label:""}{row.task?" · Task: "+row.task:""}{row.planReference?" · Plan reference: "+row.planReference:""}{row.notes?" · "+row.notes:""}</span>)}<CareReviewEditor observationId={first.id} otherId={second.id} history={reviewHistory(reviews,first.id,second.id)} onRecord={recordReview}/></li>)}</ul>:<p>No candidates in the selected view.</p>}</details>
    <details className="af-care-snapshot"><summary>Historical recorded-time snapshot</summary>
      <label>Recorded through<input className="af-care-snapshot-date" type="date" value={snapshotDate} onChange={e=>{if(e.target.value)setSnapshotDate(e.target.value);}}/></label>
      <p className="field-help">Read-only report of timestamped care observations and supported form projections in the selected event period, as recorded through the selected date. Timestamped manual measurements are included separately as other-source records; undated legacy measurements are excluded. Shift boundaries use the eligible schedule revision as of the cutoff, or the unversioned baseline if none is known. This is not a complete workspace snapshot.</p>
      {snapshot?<><button type="button" className="secondary-button" onClick={printSnapshot}>Print historical care report</button><div className={printing?"af-care-print-target":"af-care-snapshot-content"}>
      {printing?<h1>AccessFlow historical care report — {profile.name}</h1>:null}
      <p>Event period: {period==="all"?"All records":date+" · "+period} · Recorded through {snapshotDate} ({cutoffZone}) · {new Date(recordedThrough(snapshotDate,cutoffZone)).toISOString()} UTC cutoff</p>
      <p className="af-snapshot-schedule">{snapshot.scheduleRevision?"Schedule version "+snapshot.scheduleRevision.version+" · effective "+snapshot.scheduleRevision.effectiveDate+" · "+(snapshot.scheduleRevision.schedule.zone??"device-local (legacy)"):"Unversioned schedule baseline (historical effective date unknown)"}</p><p className="af-snapshot-counts">{snapshot.original.length} original records · {snapshot.reviews.length} review events</p><ul>{Object.entries(groups).map(([g,label])=><li key={g}>{label}: original {snapshot.originalTotals[g].total.toLocaleString()} {units[unit].label}; amended {snapshot.amendedTotals[g].total.toLocaleString()} {units[unit].label}</li>)}</ul>
      <p className="af-snapshot-manual">{snapshot.manualOriginal.length} timestamped manual measurements · {snapshot.excludedLegacy} legacy measurements excluded (recording time unknown)</p><ul>{snapshot.manualAmended.map(m=><li key={m.id}>{m.kind} · {new Date(m.occurredAt).toLocaleString()} · Original {snapshot.manualOriginal.find(r=>r.id===m.id)?.originalValue} {units[snapshot.manualOriginal.find(r=>r.id===m.id)?.originalUnit]?.label} · As recorded through cutoff {m.originalValue} {units[m.originalUnit].label}</li>)}</ul>
      <ul className="af-snapshot-rows">{snapshot.amended.map(r=><li key={r.id}>{careKinds[r.kind]} — {r.status} · {careSources[r.source]} · {new Date(r.occurredAt).toLocaleString()}{r.quantity?" · "+r.quantity.originalValue+" "+units[r.quantity.originalUnit].label:""}{r.sleepMinutes!==undefined?" · "+r.sleepMinutes+" min":""}{r.mealPercent!==undefined?" · "+r.mealPercent+"%":""}{r.task?" · Task: "+r.task:""}{r.planReference?" · Plan reference: "+r.planReference:""}{r.planLink?" · Linked reference: "+r.planLink.reference+" · revision "+r.planLink.revision:""}{r.amendmentVersion?" · amended v"+r.amendmentVersion:" · original"}</li>)}</ul>{snapshot.descriptiveForms.length?<section className="af-snapshot-descriptive"><h4>Descriptive form observations ({snapshot.descriptiveForms.length})</h4><p className="field-help">Separate original form snapshots, not additional care counts or clinical totals.</p>{/* Show exact submitted schema and context at cutoff. */}{snapshot.descriptiveForms.map(row=><SubmittedForm key={row.id} submission={row} published={profile.formWorkspace?.templates??[]} planRevisions={planHistory.filter(plan=>plan.recordedAt<=recordedThrough(snapshotDate,cutoffZone))}/>)}</section>:null}<h4>Review events through cutoff</h4><ul>{snapshot.reviews.map(e=><li key={e.id}>{e.type} · {reviewerLabel(e)} · {new Date(e.recordedAt).toISOString()} · {e.note}</li>)}</ul><p>Original source records retained. Unknown recording times excluded; not a complete historical workspace snapshot.</p></div></>:<p>Choose a valid cutoff.</p>}
    </details>
    <p className="field-help">Care observations and legacy forms share a timeline. Intake subtotals project existing records without writing duplicate measurements. Review decisions and addenda preserve original records; no automatic deduplication occurs. Explicit staff quantitative amendments are displayed separately. The older tracking panel remains unchanged. This demo does not enforce private member accounts.</p>
  </section>;
}
