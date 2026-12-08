import {careTimeline} from "./careObservations.js";
import {localDateKey} from "./careSchedule.js";

// Append-only advisory decisions and addenda. Original observations and source
// categories remain authoritative; these records never alter intake totals.
export const dispositionLabels=Object.freeze({same:"Possibly the same event",separate:"Separate events",uncertain:"Unable to determine",reopened:"Reopened for review"});
const validId=id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
export const pairKey=(a,b)=>JSON.stringify([a,b].sort());
function validateEvent(input,rows){
  if(!validId(input?.id)||!Number.isSafeInteger(input.recordedAt)||input.recordedAt<0||input.recordedAt>8640000000000000)throw Error("Invalid review metadata");
  const note=typeof input.note==="string"?input.note.trim():"";
  if(!note||note.length>2000)throw Error("Enter a reason or addendum (1–2000 characters)");
  const original=rows.get(input.observationId);
  if(!original||input.recordedAt<original.recordedAt)throw Error("Original record is unavailable or newer than the review");
  const event={id:input.id,type:input.type,observationId:original.id,note,recordedAt:input.recordedAt,recordedBy:"staff"};
  if(input.type==="addendum")return event;
  if(input.type!=="disposition"||!Object.hasOwn(dispositionLabels,input.disposition))throw Error("Invalid review decision");
  const other=rows.get(input.otherId);
  if(!other||original.id===other.id||original.kind==="bed-check"||original.kind!==other.kind||original.status!==other.status||Math.abs(original.occurredAt-other.occurredAt)>300000||input.recordedAt<other.recordedAt)throw Error("Choose two eligible original records");
  return {...event,otherId:other.id,disposition:input.disposition};
}
export function normalizeCareReviewEvents(profile){
  const rows=new Map(careTimeline(profile).map(row=>[row.id,row])),seen=new Set(),out=[];
  for(const input of Array.isArray(profile?.careReviewEvents)?profile.careReviewEvents:[]){
    try{if(seen.has(input?.id))continue;const event=validateEvent(input,rows);seen.add(event.id);out.push(event);}catch{/* Reject malformed or orphaned imported review events. */}
  }
  return out;
}
export function appendCareReviewEvent(profile,input){
  const events=normalizeCareReviewEvents(profile);
  const event=validateEvent(input,new Map(careTimeline(profile).map(row=>[row.id,row])));
  if(events.some(x=>x.id===event.id))return profile;
  return {...profile,careReviewEvents:[...events,event]};
}
export function reviewHistory(events,observationId,otherId){
  return events.filter(e=>otherId===undefined?e.type==="addendum"&&e.observationId===observationId:e.type==="disposition"&&pairKey(e.observationId,e.otherId)===pairKey(observationId,otherId)).sort((a,b)=>a.recordedAt-b.recordedAt);
}
export function careReviewActivityCounts(profile,date){
  const counts={dispositions:0,addenda:0};
  if(!date)return counts;
  for(const event of normalizeCareReviewEvents(profile)){
    if(localDateKey(event.recordedAt)!==date)continue;
    if(event.type==="disposition")counts.dispositions++;
    else counts.addenda++;
  }
  return counts;
}
