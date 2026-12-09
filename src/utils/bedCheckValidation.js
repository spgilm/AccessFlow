/** Foundational validation and immutable observation lookup. */
import {localDateKey,parseMinute} from "./careSchedule.js";

export const checkStatuses=Object.freeze({awake:"Awake",asleep:"Asleep",toilet:"Toilet",loa:"LOA (leave of absence)",other:"Other",unobserved:"Not observed"});
export const intervals=[15,30,60];
export const timestamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
export const text=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const validId=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
/** Parse a validated calendar-date string into numeric year, month and day; throws for unsupported dates. Pure with respect to supplied records. */
export function dayParts(date){
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error("Choose a valid night date");
 // Convert the three calendar components without reordering them.
 const [y,m,d]=date.split("-").map(Number),utc=new Date(Date.UTC(y,m-1,d));
 if(utc.toISOString().slice(0,10)!==date||y<1900||y>9998)throw Error("Choose a valid night date");
 return [y,m,d];
}

/** Return the local night-start date for an epoch time; before 07:00 use the previous calendar day. Pure with respect to supplied records. */
export function defaultNightDate(now=Date.now()){
 const d=new Date(now);if(d.getHours()<7)d.setDate(d.getDate()-1);
 return localDateKey(d);
}

/** Convert an epoch timestamp to date/time strings in the saved IANA zone without changing the timestamp. Pure with respect to supplied records. */
function wallTime(t,zone){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(t);
 // Index formatted parts by type; locale field ordering is irrelevant.
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
 return {date:p.year+"-"+p.month+"-"+p.day,time:p.hour+":"+p.minute};
}

/** Validate persisted schedule metadata and local wall-time consistency; return a normalized plan or throw. Pure with respect to supplied records. */
function validatePlan(raw){
 const [y,m,d]=dayParts(raw.date);
 const unit=text(raw.unit,80),start=parseMinute(raw.start),end=parseMinute(raw.end);
 if(!unit||!intervals.includes(raw.interval)||start===end||!timestamp(raw.startAt)||!timestamp(raw.endAt)||raw.endAt<=raw.startAt||raw.endAt-raw.startAt>25*3600000||!timestamp(raw.createdAt)||typeof raw.zone!=="string")throw Error("Choose a unit, 15/30/60 minute interval and different start/end times");
 const a=wallTime(raw.startAt,raw.zone),b=wallTime(raw.endAt,raw.zone);
 const endDate=new Date(Date.UTC(y,m-1,d+(end<start?1:0))).toISOString().slice(0,10);
 if(a.date!==raw.date||a.time!==raw.start||b.date!==endDate||b.time!==raw.end)throw Error("Invalid or nonexistent local start/end time");
 return {date:raw.date,unit,start:raw.start,end:raw.end,interval:raw.interval,startAt:raw.startAt,endAt:raw.endAt,zone:raw.zone,createdAt:raw.createdAt};
}

/** Create a validated local schedule from date, unit and interval, recording the supplied creation time. Pure with respect to supplied records. */
export function createNightPlan({date,unit,start,end,interval},now=Date.now()){
 const [y,m,d]=dayParts(date),a=parseMinute(start),b=parseMinute(end);
 return validatePlan({date,unit,start,end,interval,startAt:new Date(y,m-1,d,0,a).getTime(),endAt:new Date(y,m-1,d+(b<a?1:0),0,b).getTime(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone,createdAt:now});
}

/** Return inclusive scheduled epoch slots in chronological order for a validated plan. Pure with respect to supplied records. */
export function nightSlots(plan){
 const slots=[];
 // Advance by the saved interval in epoch time, including a boundary slot only when aligned.
 for(let t=plan.startAt;t<=plan.endAt;t+=plan.interval*60000)slots.push(t);
 return slots;
}

/** Normalize one candidate entry against its plan and preceding history; reject invalid or orphaned status changes. Pure with respect to supplied records. */
export function validateEntry(entry,plan,history){
 const {id,scheduledFor,recordedAt,status}=entry??{};
 const staff=text(entry?.staff,80),note=text(entry?.note,1000);
 if(!validId(id)||!timestamp(recordedAt)||!nightSlots(plan).includes(scheduledFor)||recordedAt<scheduledFor||!Object.hasOwn(checkStatuses,status)||!staff)throw Error("Choose a due check, status and staff display name");
 const prior=currentCheck({entries:history},scheduledFor);
 if(entry.loaThroughEnd===true&&status!=="loa")throw Error("Only LOA can be documented through end of shift");
 if(prior&&(!note||recordedAt<prior.recordedAt))throw Error("Corrections require a reason and a later recording time");
 if((status==="other"||status==="unobserved")&&!note)throw Error("Explain other or not observed");
 return {id,scheduledFor,recordedAt,status,staff,note,source:["loa","unobserved"].includes(status)?"staff-status-report":"staff-observation",supersedes:prior?.id??null,...(entry.loaThroughEnd===true?{loaThroughEnd:true}:{})};
}

/** Return normalized copies of imported nights and valid correction chains; preserve accepted source order without mutating inputs. Pure with respect to supplied records. */
export function normalizeBedCheckNights(raw){
 const nights=[],dates=new Set();
 // Traverse imported plans in source order; accept only the first valid plan per date.
 for(const item of Array.isArray(raw)?raw:[]){
  try{
   const plan=validatePlan(item);if(dates.has(plan.date))continue;
   const entries=[],ids=new Set();
   // Replay entries in original append order so correction links can be validated against accepted history.
   for(const e of Array.isArray(item.entries)?item.entries:[]){
    try{if(ids.has(e?.id))continue;const entry=validateEntry(e,plan,entries);if((e.supersedes??null)!==entry.supersedes)continue;entries.push(entry);ids.add(entry.id);}catch{/* Invalid or orphaned correction excluded. */}
   }
   nights.push({...plan,entries});dates.add(plan.date);
  }catch{/* Invalid imported plan excluded. */}
 }
 return nights;
}

/** Format a timestamp in its saved zone for display; never alter stored times. Pure with respect to supplied records. */
export function nightTimeLabel(t,zone){
 return new Intl.DateTimeFormat(undefined,{timeZone:zone,month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}).format(t);
}

/** Return the preceding calendar date using UTC calendar arithmetic. Pure with respect to supplied records. */
export function precedingNightDate(date){
 const [y,m,d]=dayParts(date);
 return new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
}

const ongoing=new Set(["awake","asleep","loa"]);

/** Return the last recorded entry for a scheduled slot, or undefined; history remains unchanged. Pure with respect to supplied records. */
export function currentCheck(night,slot){
 // Traverse backward in append order; the latest correction wins without allocating a filtered array.
 for(let i=night.entries.length-1;i>=0;i--){
  if(night.entries[i].scheduledFor===slot)return night.entries[i];
 }
 return undefined;
}

/** Derive an unconfirmed ongoing-state suggestion from earlier slots, or null; never record an observation. Pure with respect to supplied records. */
export function carriedCheck(night,slot){
 if(currentCheck(night,slot))return null;
 const latest=new Map();
 // Index only earlier slots in append order so later corrections replace earlier versions.
 for(const entry of night.entries)if(entry.scheduledFor<slot)latest.set(entry.scheduledFor,entry);
 let previous;
 // Select the chronologically latest ongoing state, ignoring single-slot overrides.
 for(const entry of latest.values())if(ongoing.has(entry.status)&&(!previous||entry.scheduledFor>previous.scheduledFor))previous=entry;
 return previous?{status:previous.status,from:previous.scheduledFor,entryId:previous.id,loaRange:previous.status==="loa"&&previous.loaThroughEnd===true}:null;
}