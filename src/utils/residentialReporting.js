import { createMeasurement, totalMeasurements } from "./measurement.js";
import { normalizeCareObservations, careSourceGroup } from "./careObservations.js";
import {amendedCareRows,careSnapshot} from "./careReviewEvents.js";
import { effectiveMeasurements } from "./trackingHistory.js";
import { reportPeriodsForSchedule, recordsInWindow } from "./careSchedule.js";
export { localDateKey, reportingWindow, recordsInWindow } from "./careSchedule.js";

export const reportPeriods = reportPeriodsForSchedule();
// A meal-form quantity is a view of a submitted answer, never another stored
// measurement. IDs are deduplicated by submission; unrelated custom fields
// are intentionally excluded until a configurable provenance mapping exists.
export function residentialMeasurements(profile,tracking) {
  const manual=effectiveMeasurements(tracking).map(row=>({...row,source:"manual"}));
  const derived=[],seen=new Set();
  for(const submission of profile?.formSubmissions??[]) {
    const value=submission?.answers?.fluid;
    if(submission?.templateId!=="meal-observation"||submission.templateVersion!==1||
      submission.answers?.participated!=="yes"||!value||typeof submission.id!=="string"||
      !Number.isSafeInteger(submission.recordedAt)||submission.recordedAt<0||seen.has(submission.id))continue;
    try {
      const m=createMeasurement(value.originalValue,value.originalUnit);
      if(m.dimension!=="volume")continue;
      seen.add(submission.id);
      derived.push({id:"form:"+submission.id+":fluid",kind:"fluid-intake",occurredAt:submission.recordedAt,
        source:"form",submissionId:submission.id,questionId:"fluid",...m});
    } catch { /* Invalid imported answers must not affect a total. */ }
  }
  return [...manual,...derived].sort((a,b)=>a.occurredAt-b.occurredAt);
}

// Legacy entries lack explicit provenance; never assume direct staff observation.
export function fluidTotalsBySource(profile,tracking,date,period,unit,{amended=false,asOf=Infinity}={}) {
  const legacy=residentialMeasurements(profile,tracking).filter(r=>r.kind==="fluid-intake")
    .map(row=>({...row,group:"other"}));
  const care=(amended?amendedCareRows(profile,asOf):normalizeCareObservations(profile?.careObservations))
    .filter(row=>row.kind==="drink"&&row.status==="drank"&&row.quantity)
    .map(row=>({...row.quantity,occurredAt:row.occurredAt,group:careSourceGroup(row.source)}));
  const groups={"observed":[],"self-report":[],"other":[]};
  for(const row of recordsInWindow([...legacy,...care],date,period,"occurredAt",profile?.careSchedule))groups[row.group].push(row);
  return Object.fromEntries(Object.entries(groups).map(([group,entries])=>[group,{count:entries.length,total:totalMeasurements(entries,unit)}]));
}

// Manual legacy measurements lack a recording timestamp; explicitly exclude them
// rather than treating occurrence time as recording time. Form-derived fluid
// quantities retain the submission's actual recording timestamp.
export function timestampedCareReport(profile,date,period,unit,asOf){
 const snapshot=careSnapshot(profile,asOf),forms=residentialMeasurements({...profile,formSubmissions:(profile?.formSubmissions??[]).filter(s=>s.recordedAt<=asOf)},{measurements:[],measurementCorrections:[]});
 function totals(rows){
  const groups={observed:[], "self-report":[],other:[]};
  for(const r of recordsInWindow(rows,date,period,"occurredAt",profile?.careSchedule)){
   if(r.kind==="drink"&&r.status==="drank"&&r.quantity)groups[careSourceGroup(r.source)].push(r.quantity);
  }
  for(const r of recordsInWindow(forms,date,period,"occurredAt",profile?.careSchedule))groups.other.push(r);
  return Object.fromEntries(Object.entries(groups).map(([g,entries])=>[g,{count:entries.length,total:totalMeasurements(entries,unit)}]));
 }
 const original=recordsInWindow(snapshot.original,date,period,"occurredAt",profile?.careSchedule),amended=recordsInWindow(snapshot.amended,date,period,"occurredAt",profile?.careSchedule);
 const ids=new Set(original.map(r=>r.id)),reviews=snapshot.reviews.filter(e=>ids.has(e.observationId)&&(e.type!=="disposition"||ids.has(e.otherId)));
 return {original,amended,reviews,originalTotals:totals(original),amendedTotals:totals(amended)};
}
