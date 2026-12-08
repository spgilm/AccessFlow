import { createMeasurement, totalMeasurements } from "./measurement.js";
import { normalizeCareObservations, careSourceGroup } from "./careObservations.js";
import { effectiveMeasurements } from "./trackingHistory.js";

export const reportPeriods = [
  ["all","All records"],["day","Calendar day"],["morning","Day shift (7 AM–3 PM)"],
  ["evening","Evening shift (3 PM–11 PM)"],["overnight","Overnight shift (11 PM–7 AM)"]
];
// Local calendar boundaries rather than fixed millisecond offsets account for
// daylight-saving changes. The chosen date is the shift start date.
export function localDateKey(time) {
  const d=new Date(time);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function reportingWindow(date,period) {
  if(period==="all")return {start:-Infinity,end:Infinity};
  if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error("Choose a valid date");
  const [y,m,d]=date.split("-").map(Number),startDate=new Date(y,m-1,d);
  if(localDateKey(startDate.getTime())!==date)throw Error("Choose a valid date");
  const hours={day:[0,24],morning:[7,15],evening:[15,23],overnight:[23,31]}[period];
  if(!Array.isArray(hours))throw Error("Invalid reporting period");
  return {start:new Date(y,m-1,d,hours[0]).getTime(),end:new Date(y,m-1,d,hours[1]).getTime()};
}
export function recordsInWindow(records,date,period,timeKey="occurredAt") {
  const {start,end}=reportingWindow(date,period);
  return records.filter(record=>record[timeKey]>=start&&record[timeKey]<end);
}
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
export function fluidTotalsBySource(profile,tracking,date,period,unit) {
  const legacy=residentialMeasurements(profile,tracking).filter(r=>r.kind==="fluid-intake")
    .map(row=>({...row,group:"other"}));
  const care=normalizeCareObservations(profile?.careObservations)
    .filter(row=>row.kind==="drink"&&row.status==="drank"&&row.quantity)
    .map(row=>({...row.quantity,occurredAt:row.occurredAt,group:careSourceGroup(row.source)}));
  const groups={"observed":[],"self-report":[],"other":[]};
  for(const row of recordsInWindow([...legacy,...care],date,period))groups[row.group].push(row);
  return Object.fromEntries(Object.entries(groups).map(([group,entries])=>[group,{count:entries.length,total:totalMeasurements(entries,unit)}]));
}
