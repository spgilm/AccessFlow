import { useMemo, useState } from "react";
import CareObservationForm from "../../shared/CareObservationForm.jsx";
import { careKinds,careSources,careSourceGroup,careTimeline } from "../../../utils/careObservations.js";
import { fluidTotalsBySource,localDateKey,recordsInWindow } from "../../../utils/residentialReporting.js";
import { units,volumeUnit } from "../../../utils/measurement.js";
import { trackingForProfile } from "../../../utils/tracking.js";
import ReportPeriodPicker from "../../shared/ReportPeriodPicker.jsx";
import CareSchedulePanel from "./CareSchedulePanel.jsx";
import {possibleCarePairs} from "../../../utils/datedReview.js";
import {normalizeCareReviewEvents,reviewHistory,pairKey,amendmentHistory,quantitativeField} from "../../../utils/careReviewEvents.js";
import CareReviewEditor from "./CareReviewEditor.jsx";
import QuantitativeAmendmentEditor from "./QuantitativeAmendmentEditor.jsx";

const groups = {observed:"Direct staff observations","self-report":"Member-reported information",other:"Other / unspecified source"};
export default function ResidentialCarePanel({profile,onRecord,onSetSelfReport,onSaveSchedule,onRecordReview}) {
  const [date,setDate] = useState(()=>localDateKey(Date.now()));
  const [period,setPeriod] = useState("day");
  const [source,setSource] = useState("all");
  const [kind,setKind] = useState("all");
  const timeline = useMemo(()=>careTimeline(profile),[profile?.careObservations,profile?.formSubmissions]);
  const windowRows=useMemo(()=>recordsInWindow(timeline,date,period,"occurredAt",profile?.careSchedule).filter(r=>kind==="all"||r.kind===kind),[timeline,date,period,kind,profile?.careSchedule]);
  const filtered=useMemo(()=>windowRows.filter(r=>source==="all"||careSourceGroup(r.source)===source),[windowRows,source]);
  const candidates=useMemo(()=>possibleCarePairs(windowRows,30,source),[windowRows,source]);
  const reviews=useMemo(()=>normalizeCareReviewEvents(profile),[profile?.careReviewEvents,profile?.careObservations,profile?.formSubmissions]);
  const unit=volumeUnit(profile?.tracking?.unitSystem);
  const totals=useMemo(()=>fluidTotalsBySource(profile,trackingForProfile(profile),date,period,unit),[profile?.tracking,profile?.careObservations,profile?.formSubmissions,profile?.careSchedule,date,period,unit]);
  const amendedTotals=useMemo(()=>fluidTotalsBySource(profile,trackingForProfile(profile),date,period,unit,{amended:true}),[profile?.tracking,profile?.careObservations,profile?.formSubmissions,profile?.careReviewEvents,profile?.careSchedule,date,period,unit]);
  if(!profile)return null;
  return <section className="panel af-care-dashboard" aria-label="Residential care dashboard">
    <h2>Residential care dashboard</h2>
    <p>Fictional records only. Member reports remain separate from direct staff observations; neither is automatically verified.</p>
    <details open className="af-care-entry"><summary>Record a staff care observation</summary><CareObservationForm channel="staff" unitSystem={profile.tracking?.unitSystem} onRecord={onRecord}/></details>
    <details className="af-care-settings"><summary>Member reporting preferences</summary><label className="checkbox-row"><input type="checkbox" checked={Boolean(profile.careSelfReportEnabled)} onChange={e=>onSetSelfReport(e.target.checked)}/> Enable optional member self-reporting</label></details>
    <CareSchedulePanel profile={profile} date={date} onSave={onSaveSchedule} onRecord={onRecord}/>
    <h3>Review recorded care</h3>
    <div className="af-adaptive-fields">
      <ReportPeriodPicker date={date} period={period} schedule={profile.careSchedule} onDate={setDate} onPeriod={setPeriod}/>
      <label>Category <select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All</option>{Object.entries(careKinds).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
      <label>Source <select value={source} onChange={e=>setSource(e.target.value)}><option value="all">All sources</option>{Object.entries(groups).map(([s,label])=><option key={s} value={s}>{label}</option>)}</select></label>
    </div>
    {(kind==="all"||kind==="drink")?<section><h3>Recorded intake by information source</h3><ul>{Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=><li key={g}>{label}: {totals[g].total.toLocaleString(undefined,{maximumFractionDigits:2})} {units[unit].label} ({totals[g].count} quantitative entries)</li>)}</ul><p className="field-help">Separate source subtotals, not verified clinical totals. Other includes legacy intake and meal forms.</p>{reviews.some(e=>e.type==="quantitative-amendment")?<section className="af-amended-totals"><h4>Amended intake projection (latest versions)</h4><ul>{Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=><li key={g}>{label}: {amendedTotals[g].total.toLocaleString(undefined,{maximumFractionDigits:2})} {units[unit].label} ({amendedTotals[g].count} quantitative entries)</li>)}</ul><p className="field-help">Original subtotals above are retained. This projection uses latest explicit amendments, including amendments recorded after the selected date.</p></section>:null}</section>:null}
    {Object.entries(groups).filter(([g])=>source==="all"||source===g).map(([g,label])=>{
      const rows=filtered.filter(r=>careSourceGroup(r.source)===g);
      return <section key={g}><h3>{label} — {rows.length}</h3>
        {rows.length?<ul>{rows.map(r=><li key={r.id}><strong>{careKinds[r.kind]} — {r.status}</strong> · {new Date(r.occurredAt).toLocaleString()} · {careSources[r.source]}
          {r.sleepMinutes!==undefined?" · "+r.sleepMinutes+" min":""}{r.mealPercent!==undefined?" · "+r.mealPercent+"%":""}
          {r.quantity?" · "+r.quantity.originalValue+" "+units[r.quantity.originalUnit].label:""}
          {r.notes?<p>{r.notes}</p>:null}<small>Recorded {new Date(r.recordedAt).toLocaleString()}{r.submissionId?" · Linked form":""}</small>
          <CareReviewEditor observationId={r.id} history={reviewHistory(reviews,r.id)} onRecord={onRecordReview}/>
          {quantitativeField(r)?<QuantitativeAmendmentEditor row={r} history={amendmentHistory(reviews,r.id)} onRecord={onRecordReview}/>:null}
        </li>)}</ul>:<p>No entries in this selection.</p>}
      </section>;
    })}
    <details className="af-reconciliation"><summary>Review possible repeated entries ({candidates.length}{candidates.length===30?"+":""})</summary><p>Same category and status within five minutes. A selected source shows pairs involving that source, including the other original account. These may be separate events or different accounts of one event. No automatic merge, deletion or total adjustment occurs.</p>{candidates.length?<ul className="af-training-history">{candidates.map(({first,second})=><li key={pairKey(first.id,second.id)}><strong>{careKinds[first.kind]} — {first.status}</strong>{[first,second].map(row=><span key={row.id}>{new Date(row.occurredAt).toLocaleString()} · {careSources[row.source]}{row.quantity?" · "+row.quantity.originalValue+" "+units[row.quantity.originalUnit].label:""}{row.notes?" · "+row.notes:""}</span>)}<CareReviewEditor observationId={first.id} otherId={second.id} history={reviewHistory(reviews,first.id,second.id)} onRecord={onRecordReview}/></li>)}</ul>:<p>No candidates in the selected view.</p>}</details>
    <p className="field-help">Care observations and legacy forms share a timeline. Intake subtotals project existing records without writing duplicate measurements. Review decisions and addenda preserve original records; no automatic deduplication occurs. Explicit staff quantitative amendments are displayed separately. The older tracking panel remains unchanged. This demo does not enforce private member accounts.</p>
  </section>;
}
