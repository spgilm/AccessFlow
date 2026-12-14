/** Read-only residential reports. Distinguish original/amended values, source groups and reporting windows; no diagnostic interpretation. */
import { createMeasurement, totalMeasurements } from "./measurement.js";
import {descriptiveFormObservations,validateFormObservation} from "./formObservationContext.js";
import { normalizeCareObservations, careSourceGroup } from "./careObservations.js";
import {amendedCareRows,careSnapshot} from "./careReviewEvents.js";
import { normalizeTracking } from "./tracking.js";
import { effectiveMeasurements } from "./trackingHistory.js";
import { reportPeriodsForSchedule, recordsInWindow, careScheduleAt } from "./careSchedule.js";
export { localDateKey, reportingWindow, recordsInWindow } from "./careSchedule.js";

export const reportPeriods = reportPeriodsForSchedule();
// A meal-form quantity is a view of a submitted answer, never another stored
// measurement. IDs are deduplicated by submission; unrelated custom fields
// are intentionally excluded until a configurable provenance mapping exists.

/** Project relevant measurements from supplied profile and tracking. */
export function residentialMeasurements(profile,tracking) {
  const manual=effectiveMeasurements(tracking).map(row=>({...row,source:"manual"}));
  const derived=[],seen=new Set();
  for(const submission of profile?.formSubmissions??[]) {
    const value=submission?.answers?.fluid;
    if(submission?.templateId!=="meal-observation"||submission.templateVersion!==1||
      submission.answers?.participated!=="yes"||!value||typeof submission.id!=="string"||
      !Number.isSafeInteger(submission.recordedAt)||submission.recordedAt<0||seen.has(submission.id))continue;
    try {
      const context=validateFormObservation(submission.template??{id:submission.templateId},submission.observation,submission.recordedAt);
      const m=createMeasurement(value.originalValue,value.originalUnit);
      if(m.dimension!=="volume")continue;
      seen.add(submission.id);
      derived.push({id:"form:"+submission.id+":fluid",kind:"fluid-intake",occurredAt:context?.occurredAt??submission.recordedAt,
        source:"form",submissionId:submission.id,questionId:"fluid",...m});
    } catch { /* Invalid imported answers must not affect a total. */ }
  }
  return [...manual,...derived].sort((a,b)=>a.occurredAt-b.occurredAt);
}

// Legacy entries lack explicit provenance; never assume direct staff observation.

/** Aggregate requested period and unit separately by source; optional amended/as-of projection. */
export function fluidTotalsBySource(profile,tracking,date,period,unit,{amended=false,asOf=Infinity}={}) {
  const schedule=careScheduleAt(profile,date).schedule;
  const legacy=residentialMeasurements(profile,tracking).filter(r=>r.kind==="fluid-intake")
    .map(row=>({...row,group:"other"}));
  const care=(amended?amendedCareRows(profile,asOf):normalizeCareObservations(profile?.careObservations))
    .filter(row=>row.kind==="drink"&&row.status==="drank"&&row.quantity)
    .map(row=>({...row.quantity,occurredAt:row.occurredAt,group:careSourceGroup(row.source)}));
  const groups={"observed":[],"self-report":[],"other":[]};
  for(const row of recordsInWindow([...legacy,...care],date,period,"occurredAt",schedule))groups[row.group].push(row);
  return Object.fromEntries(Object.entries(groups).map(([group,entries])=>[group,{count:entries.length,total:totalMeasurements(entries,unit)}]));
}

// Include only manual measurements with known recording times; preserve their
// original quantities and apply eligible corrections separately.

/** Build time-bounded report from supplied history. */
export function timestampedCareReport(profile,date,period,unit,asOf){
 const {schedule,revision:scheduleRevision}=careScheduleAt(profile,date,asOf);
 const snapshot=careSnapshot(profile,asOf),forms=residentialMeasurements({...profile,formSubmissions:(profile?.formSubmissions??[]).filter(s=>s.recordedAt<=asOf)},{measurements:[],measurementCorrections:[]});
 const tracking=normalizeTracking(profile?.tracking);
 const eligible={...tracking,measurements:tracking.measurements.filter(m=>m.recordedAt!==undefined&&m.recordedAt<=asOf)};
 const manualOriginal=recordsInWindow(effectiveMeasurements(eligible,{originalOnly:true}),date,period,"occurredAt",schedule);
 const manualAmended=recordsInWindow(effectiveMeasurements(eligible,{asOf}),date,period,"occurredAt",schedule);
 const excludedLegacy=recordsInWindow(tracking.measurements.filter(m=>m.recordedAt===undefined),date,period,"occurredAt",schedule).length;
 function totals(rows,manual){
  const groups={observed:[], "self-report":[],other:[]};
  for(const r of recordsInWindow(rows,date,period,"occurredAt",schedule)){
   if(r.kind==="drink"&&r.status==="drank"&&r.quantity)groups[careSourceGroup(r.source)].push(r.quantity);
  }
  for(const r of recordsInWindow(forms,date,period,"occurredAt",schedule))groups.other.push(r);
  for(const r of manual)if(r.kind==="fluid-intake")groups.other.push(r);
  return Object.fromEntries(Object.entries(groups).map(([g,entries])=>[g,{count:entries.length,total:totalMeasurements(entries,unit)}]));
 }
 const original=recordsInWindow(snapshot.original,date,period,"occurredAt",schedule),amended=recordsInWindow(snapshot.amended,date,period,"occurredAt",schedule);
 const ids=new Set(original.map(r=>r.id)),reviews=snapshot.reviews.filter(e=>ids.has(e.observationId)&&(e.type!=="disposition"||ids.has(e.otherId)));
 // Descriptive forms are a separate read-only listing, not additional care totals.
 const descriptiveForms=recordsInWindow(descriptiveFormObservations(profile?.formSubmissions,asOf),date,period,"occurredAt",schedule);
 return {original,amended,reviews,manualOriginal,manualAmended,excludedLegacy,scheduleRevision,descriptiveForms,originalTotals:totals(original,manualOriginal),amendedTotals:totals(amended,manualAmended)};
}
