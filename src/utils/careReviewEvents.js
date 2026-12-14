/** Append-only advisory review events and amendments. Original source rows remain authoritative; amended reporting is separate. */
import {careTimeline} from "./careObservations.js";
import {normalizeReviewSessionContext} from "./reviewSessionContext.js";
import {createMeasurement,numericValue} from "./measurement.js";
import {careScheduleAt,scheduleDateKey} from "./careSchedule.js";

// Append-only advisory decisions and addenda. Original observations and source
// categories remain authoritative. Explicit quantitative amendments affect only
// the separately labelled amended projection, never the original source totals.
export const dispositionLabels=Object.freeze({same:"Possibly the same event",separate:"Separate events",uncertain:"Unable to determine",reopened:"Reopened for review"});
const validId=id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
export const pairKey=(a,b)=>JSON.stringify([a,b].sort());
export function quantitativeField(row){
  if(row?.source!=="observed"||row.submissionId)return null;
  if(row.kind==="drink"&&row.status==="drank"&&row.quantity)return "quantity";
  if(row.kind==="sleep"&&row.status==="slept"&&row.sleepMinutes!==undefined)return "sleepMinutes";
  if(row.kind==="meal"&&row.status==="ate"&&row.mealPercent!==undefined)return "mealPercent";
  return null;
}
function validateEvent(input,rows,history=[]){
  if(!validId(input?.id)||!Number.isSafeInteger(input.recordedAt)||input.recordedAt<0||input.recordedAt>8640000000000000)throw Error("Invalid review metadata");
  const note=typeof input.note==="string"?input.note.trim():"";
  if(!note||note.length>2000)throw Error("Enter a reason or addendum (1–2000 characters)");
  const original=rows.get(input.observationId);
  if(!original||input.recordedAt<original.recordedAt)throw Error("Original record is unavailable or newer than the review");
  const reviewer=typeof input.reviewer==="string"?input.reviewer.trim():"";
  if(reviewer.length>80)throw Error("Reviewer display name must be at most 80 characters");
  const sessionContext=normalizeReviewSessionContext(input.sessionContext);
  const event={id:input.id,type:input.type,observationId:original.id,note,recordedAt:input.recordedAt,recordedBy:"staff",...(reviewer?{reviewer,reviewerAttribution:"self-entered"}:{}),...(sessionContext?{sessionContext}:{})};
  if(input.type==="addendum")return event;
  if(input.type==="quantitative-amendment"){
    const field=quantitativeField(original);
    if(!field||input.field!==field)throw Error("Only an existing directly observed quantity can be amended");
    const prior=history.filter(e=>e.type==="quantitative-amendment"&&e.observationId===original.id).at(-1);
    if(prior&&input.recordedAt<prior.recordedAt)throw Error("Amendment cannot precede its previous version");
    const version=(prior?.version??0)+1,supersedes=prior?.id??null;
    if(input.version!==version||input.supersedes!==supersedes)throw Error("Amendment version does not match current history");
    let value;
    if(field==="quantity"){
      value=createMeasurement(input.value?.originalValue,input.value?.originalUnit);
      if(value.dimension!=="volume"||value.normalizedValue<=0)throw Error("Enter a positive fluid volume");
    }else{
      value=numericValue(input.value);
      if(field==="sleepMinutes"&&(!Number.isSafeInteger(value)||value<1||value>1440))throw Error("Enter sleep duration from 1 to 1440 minutes");
      if(field==="mealPercent"&&(value<0||value>100))throw Error("Enter a percentage from 0 to 100");
    }
    return {...event,field,value,version,supersedes,originalSource:original.source};
  }
  if(input.type!=="disposition"||!Object.hasOwn(dispositionLabels,input.disposition))throw Error("Invalid review decision");
  const other=rows.get(input.otherId);
  if(!other||original.id===other.id||original.kind==="bed-check"||original.kind!==other.kind||original.status!==other.status||(original.kind==="task-assistance"&&original.task!==other.task)||Math.abs(original.occurredAt-other.occurredAt)>300000||input.recordedAt<other.recordedAt)throw Error("Choose two eligible original records");
  return {...event,otherId:other.id,disposition:input.disposition};
}
export function normalizeCareReviewEvents(profile){
  const rows=new Map(careTimeline(profile).map(row=>[row.id,row])),seen=new Set(),out=[];
  for(const input of Array.isArray(profile?.careReviewEvents)?profile.careReviewEvents:[]){
    try{if(seen.has(input?.id))continue;const event=validateEvent(input,rows,out);seen.add(event.id);out.push(event);}catch{/* Reject malformed or orphaned imported review events. */}
  }
  return out;
}
/** Validate new event against profile history before appending. */
export function appendCareReviewEvent(profile,input){
  const events=normalizeCareReviewEvents(profile);
  if(events.some(x=>x.id===input?.id))return profile;
  const event=validateEvent(input,new Map(careTimeline(profile).map(row=>[row.id,row])),events);
  return {...profile,careReviewEvents:[...events,event]};
}
/** Select review history for observation or pair. */
export function reviewHistory(events,observationId,otherId){
  return events.filter(e=>otherId===undefined?e.type==="addendum"&&e.observationId===observationId:e.type==="disposition"&&pairKey(e.observationId,e.otherId)===pairKey(observationId,otherId)).sort((a,b)=>a.recordedAt-b.recordedAt);
}
export function careReviewActivityCounts(profile,date){
  const counts={dispositions:0,addenda:0};
  if(!date)return counts;
  for(const event of normalizeCareReviewEvents(profile)){
    if(scheduleDateKey(event.recordedAt,careScheduleAt(profile,date).schedule.zone)!==date)continue;
    if(event.type==="disposition")counts.dispositions++;
    else if(event.type==="addendum")counts.addenda++;
  }
  return counts;
}

export function amendmentHistory(events,observationId){
  return events.filter(e=>e.type==="quantitative-amendment"&&e.observationId===observationId);
}
/** Project amended values at cutoff without rewriting originals. */
export function amendedCareRows(profile,asOf=Infinity){
  const latest=new Map();
  for(const e of normalizeCareReviewEvents(profile))if(e.type==="quantitative-amendment"&&e.recordedAt<=asOf)latest.set(e.observationId,e);
  return careTimeline(profile).map(row=>{const e=latest.get(row.id);return e?{...row,[e.field]:e.value,amendmentId:e.id,amendmentVersion:e.version}:row;});
}
export function quantitativeAmendmentCount(profile,date){
  return normalizeCareReviewEvents(profile).filter(e=>e.type==="quantitative-amendment"&&scheduleDateKey(e.recordedAt,careScheduleAt(profile,date).schedule.zone)===date).length;
}

// Decisions remain advisory; uncertain and reopened pairs remain outstanding.
export function latestPairDecisions(events,asOf=Infinity){
 const latest=new Map();
 for(const e of events){
  if(e.type!=="disposition"||e.recordedAt>asOf)continue;
  const key=pairKey(e.observationId,e.otherId),prior=latest.get(key);
  if(!prior||e.recordedAt>=prior.recordedAt)latest.set(key,e);
 }
 return latest;
}
export function isUnresolvedPair(first,second,decisions){
 return !["same","separate"].includes(decisions.get(pairKey(first.id,second.id))?.disposition);
}
export function reviewerLabel(e){
 const name=e.reviewer?e.reviewer+" (self-entered)":"Staff (identity not recorded)";
 const context=normalizeReviewSessionContext(e.sessionContext);
 return context?name+" · "+context.role+" account "+context.userId+" (client-recorded session context; not server-verified)":name;
}

// Explicit recorded-time snapshot of timestamped care records and review events.
/** Build care-history projection at supplied recording cutoff. */
export function careSnapshot(profile,asOf){
 if(!Number.isSafeInteger(asOf)||asOf<0||asOf>8640000000000000)throw Error("Choose a valid recording cutoff");
 const original=careTimeline(profile).filter(r=>r.recordedAt<=asOf);
 const amended=amendedCareRows(profile,asOf).filter(r=>r.recordedAt<=asOf);
 const reviews=normalizeCareReviewEvents(profile).filter(e=>e.recordedAt<=asOf);
 return {original,amended,reviews};
}
