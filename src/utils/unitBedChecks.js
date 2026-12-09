import {localDateKey,parseMinute} from "./careSchedule.js";

export const checkStatuses=Object.freeze({awake:"Awake",asleep:"Asleep",toilet:"Toilet",loa:"LOA (leave of absence)",other:"Other",unobserved:"Not observed"});
const intervals=[15,30,60];
const timestamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
const text=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const validId=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
/** Parse a validated calendar-date string into numeric year, month and day; throws for unsupported dates. Pure with respect to supplied records. */
function dayParts(date){
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error("Choose a valid night date");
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
function validateEntry(entry,plan,history){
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
/** Validate the complete roster before returning new profiles with appended empty plans; existing charts are not overwritten. Pure with respect to supplied records. */
export function saveUnitNight(profiles,roster,date,unit,now=Date.now()){
 if(!Array.isArray(roster)||!roster.length||new Set(roster.map(r=>r.memberId)).size!==roster.length)throw Error("Choose at least one distinct member");
 const plans=new Map(roster.map(r=>{
  const profile=profiles.find(p=>p.id===r.memberId);
  if(!profile||normalizeBedCheckNights(profile.bedCheckNights).some(n=>n.date===date))throw Error("A member already has a saved chart for this night");
  return [r.memberId,createNightPlan({...r,date,unit},now)];
 }));
 return profiles.map(p=>plans.has(p.id)?{...p,bedCheckNights:[...normalizeBedCheckNights(p.bedCheckNights),{...plans.get(p.id),entries:[]}]}:p);
}
/** Return profiles with one explicit observation or correction appended at now; enforce stale-entry and queue guards, preserve previous entries. Pure with respect to supplied records. */
export function appendBedCheck(profiles,memberId,date,input,now=Date.now()){
 const p=profiles.find(p=>p.id===memberId),nights=normalizeBedCheckNights(p?.bedCheckNights),night=nights.find(n=>n.date===date);
 if(!night)throw Error("Saved night chart unavailable");
 if(night.entries.some(e=>e.id===input.id))return profiles;
 if(input.expectUnrecorded&&currentCheck(night,input.scheduledFor))throw Error("This check has already been recorded. Review the saved entry.");
 if(Object.hasOwn(input,"expectedEntryId")&&(currentCheck(night,input.scheduledFor)?.id??null)!==input.expectedEntryId)throw Error("This entry changed. Review the latest saved check before correcting it.");
 if(input.expectCurrent&&!isCurrentBedCheck(night,input.scheduledFor,now))throw Error("This monitoring interval has ended. Open Earlier checks to document the scheduled observation.");
 if(input.expectedLoaRangeId){
  const carry=carriedCheck(night,input.scheduledFor);
  if(!["awake","asleep"].includes(input.status)||!carry?.loaRange||carry.entryId!==input.expectedLoaRangeId||!earlyLoaReturnOptions({members:[{memberId,name:p.name,night}]},now).some(m=>m.slots.includes(input.scheduledFor)))throw Error("Reported LOA coverage has changed. Review the current return options.");
 }
 const entry=validateEntry({...input,recordedAt:now},night,night.entries);
 return profiles.map(row=>row.id===memberId?{...row,bedCheckNights:nights.map(n=>n.date===date?{...n,entries:[...n.entries,entry]}:n)}:row);
}
/** Return the last recorded entry for a scheduled slot, or undefined; history remains unchanged. Pure with respect to supplied records. */
export function currentCheck(night,slot){
 // Traverse backward in append order; the latest correction wins without allocating a filtered array.
 for(let i=night.entries.length-1;i>=0;i--){
  if(night.entries[i].scheduledFor===slot)return night.entries[i];
 }
 return undefined;
}
// A suggestion is never a confirmed check. Single-slot overrides do not
// change ongoing state. A documented LOA range is an absence report only.
const ongoing=new Set(["awake","asleep","loa"]);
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
/** Select the first due round with actionable work, otherwise the latest due or first scheduled round. Pure with respect to supplied records. */
export function currentRound(chart,now=Date.now()){
 const due=chart.rows.filter(([t])=>t<=now);
 const pending=due.find(([t,members])=>members.some(m=>isActionableDue(m.night,t)));
 return pending??due.at(-1)??chart.rows[0]??null;
}
/** Return validated reusable roster settings or null; no historical plan is modified. Pure with respect to supplied records. */
export function normalizeBedCheckPreference(raw){
 try{const unit=text(raw?.unit,80),start=raw.start,end=raw.end;
  if(!unit||!intervals.includes(raw.interval)||parseMinute(start)===parseMinute(end))return null;
  return {unit,start,end,interval:raw.interval};
 }catch{return null;}
}
/** Return updated future roster preferences without modifying saved night schedules. Pure with respect to supplied records. */
export function saveUnitRoster(profiles,roster,unit){
 const name=text(unit,80);
 if(!name||!Array.isArray(roster)||new Set(roster.map(r=>r.memberId)).size!==roster.length)throw Error("Choose a valid unit and distinct members");
 const prefs=new Map(roster.map(r=>{
  const value=normalizeBedCheckPreference({...r,unit:name});
  if(!value||!profiles.some(p=>p.id===r.memberId))throw Error("Choose valid member monitoring preferences");
  return [r.memberId,value];
 }));
 return profiles.map(p=>prefs.has(p.id)?{...p,bedCheckPreference:prefs.get(p.id)}:normalizeBedCheckPreference(p.bedCheckPreference)?.unit===name?{...p,bedCheckPreference:null}:p);
}
/** Count directly documented, due and upcoming slots for a night at now; suggestions remain unrecorded. Pure with respect to supplied records. */
export function nightSummary(night,now=Date.now()){
 const counts={scheduled:0,observed:0,loa:0,unobserved:0,pending:0,upcoming:0};
 // Visit every saved scheduled slot once for the derived counts; no entry is written.
 for(const slot of nightSlots(night)){
  counts.scheduled++;
  const entry=currentCheck(night,slot);
  if(entry)counts[entry.source==="staff-observation"?"observed":entry.status]++;
  else counts[slot<=now?"pending":"upcoming"]++;
 }
 return counts;
}
/** Build a chronological matrix from saved member plans matching unit and night-start date. Pure with respect to supplied records. */
export function unitNightRows(profiles,date,unit){
 const members=profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.date===date&&n.unit===unit).map(n=>({memberId:p.id,name:p.name,night:n})));
 const rows=new Map();
 // Collect member slots into shared rows, preserving roster order within each row.
 for(const member of members)for(const slot of nightSlots(member.night)){
  if(!rows.has(slot))rows.set(slot,[]);
  rows.get(slot).push({...member,slot});
 }
 return {members,rows:[...rows].sort((a,b)=>a[0]-b[0])};
}
/** Format a timestamp in its saved zone for display; never alter stored times. Pure with respect to supplied records. */
export function nightTimeLabel(t,zone){
 return new Intl.DateTimeFormat(undefined,{timeZone:zone,month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}).format(t);
}

// Range coverage is reported separately from confirmed slot status and never
// inflates directly observed counts. Future range coverage is planned/report-only.
/** Count reported LOA coverage separately from actionable and suggested due slots. Pure with respect to supplied records. */
export function nightRangeSummary(night,now=Date.now()){
 const counts={loaRangeDue:0,loaRangeUpcoming:0,suggestedDue:0,actionableDue:0};
 // Visit every saved scheduled slot once for the derived counts; no entry is written.
 for(const slot of nightSlots(night)){
  if(currentCheck(night,slot))continue;
  const carry=carriedCheck(night,slot);
  if(carry?.loaRange)counts[slot<=now?"loaRangeDue":"loaRangeUpcoming"]++;
  else if(slot<=now){counts.actionableDue++;if(carry)counts.suggestedDue++;}
 }
 return counts;
}
/** Return member-level summaries and range counts for the provided chart at now. Pure with respect to supplied records. */
export function unitHandoff(chart,now=Date.now()){
 return chart.members.map(m=>({...m,summary:nightSummary(m.night,now),range:nightRangeSummary(m.night,now)}));
}

// Copy exactly the most recent prior unit roster; do not union old assignments.
/** Return settings from the latest earlier chart date for this unit, without observations. Pure with respect to supplied records. */
export function previousUnitRoster(profiles,date,unit){
 const matches=profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.unit===unit.trim()&&n.date<date).map(n=>({memberId:p.id,...n})));
 const latest=matches.reduce((max,n)=>n.date>max?n.date:max,"");
 return {date:latest,roster:matches.filter(n=>n.date===latest).map(({memberId,start,end,interval})=>({memberId,start,end,interval}))};
}
/** Return the preceding calendar date using UTC calendar arithmetic. Pure with respect to supplied records. */
export function precedingNightDate(date){
 const [y,m,d]=dayParts(date);
 return new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
}
/** Aggregate latest eligible recorded statuses and separate range coverage for the selected week or month. Pure with respect to supplied records. */
export function bedCheckHistory(profiles,unit,date,period="week",now=Date.now()){
 const [y,m,d]=dayParts(date);
 if(!["week","month"].includes(period))throw Error("Choose week or month");
 const start=new Date(Date.UTC(y,m-1,period==="week"?d-6:1)).toISOString().slice(0,10);
 const members=profiles.flatMap(p=>{
  const nights=normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.unit===unit.trim()&&n.date>=start&&n.date<=date);
  if(!nights.length)return [];
  const counts={nights:nights.length,scheduled:0,asleep:0,awake:0,toilet:0,other:0,loa:0,unobserved:0,loaRangeDue:0,actionableDue:0,upcoming:0};
  // Aggregate each eligible night independently before combining totals.
  for(const n of nights){
   const summary=nightSummary(n,now),range=nightRangeSummary(n,now);
   counts.scheduled+=summary.scheduled;counts.upcoming+=summary.upcoming;
   counts.loaRangeDue+=range.loaRangeDue;counts.actionableDue+=range.actionableDue;
   // Count only the latest explicit entry for each scheduled slot.
   for(const t of nightSlots(n)){const entry=currentCheck(n,t);if(entry)counts[entry.status]++;}
  }
  return [{memberId:p.id,name:p.name,...counts}];
 });
 return {start,end:date,members};
}

/** Return whether a due slot needs explicit documentation; caller owns the due-time check. */
function isActionableDue(night,slot){
 return !currentCheck(night,slot)&&!carriedCheck(night,slot)?.loaRange;
}

/** Match a scheduled cell against the review filter at now; read-only, with suggestions distinct from confirmed entries. */
export function matchesBedCheckFilter(night,slot,filter,now){
 return filter==="all"||(filter==="recorded"?Boolean(currentCheck(night,slot)):slot<=now&&isActionableDue(night,slot));
}

// Outstanding work is a derived queue, never a stored observation.
/** Return due rows containing only unrecorded cells without reported LOA range coverage. Pure with respect to supplied records. */
export function outstandingRounds(chart,now=Date.now()){
 return chart.rows.filter(([slot])=>slot<=now).map(([slot,members])=>[slot,members.filter(m=>isActionableDue(m.night,slot))]).filter(([,members])=>members.length);
}
/** Summarize outstanding rounds and each member's earliest actionable slot. Pure with respect to supplied records. */
export function unitOutstandingSummary(chart,now=Date.now()){
 const rounds=outstandingRounds(chart,now);
 return {roundCount:rounds.length,checkCount:rounds.reduce((sum,[,members])=>sum+members.length,0),earliest:rounds[0]?.[0]??null,
 members:chart.members.map(m=>{const slots=rounds.filter(([,rows])=>rows.some(r=>r.memberId===m.memberId)).map(([slot])=>slot);return {memberId:m.memberId,name:m.name,zone:m.night.zone,count:slots.length,earliest:slots[0]??null};})};
}
// Navigation uses actual scheduled cells and skips holes in mixed intervals.
/** Return the adjacent actual matrix cell for a navigation key, skipping unscheduled holes. Pure with respect to supplied records. */
export function matrixNeighbor(cells,current,key){
 const horizontal=key==="ArrowLeft"||key==="ArrowRight",vertical=key==="ArrowUp"||key==="ArrowDown";
 if(!horizontal&&!vertical&&key!=="Home"&&key!=="End")return null;
 const same=cells.filter(c=>horizontal||key==="Home"||key==="End"?c.row===current.row:c.column===current.column);
 const axis=vertical?"row":"column",sorted=[...same].sort((a,b)=>a[axis]-b[axis]);
 if(key==="Home")return sorted[0]??null;if(key==="End")return sorted.at(-1)??null;
 return key==="ArrowRight"||key==="ArrowDown"?sorted.find(c=>c[axis]>current[axis])??null:sorted.filter(c=>c[axis]<current[axis]).at(-1)??null;
}
/** Return chronological daily aggregates for the requested reporting period; do not infer continuous sleep. Pure with respect to supplied records. */
export function bedCheckNightTrend(profiles,unit,date,period="week",now=Date.now()){
 const range=bedCheckHistory(profiles,unit,date,period,now);
 const dates=[...new Set(profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.unit===unit.trim()&&n.date>=range.start&&n.date<=range.end).map(n=>n.date)))].sort();
 return dates.map(day=>{
  const chart=unitNightRows(profiles,day,unit.trim()),counts={date:day,members:chart.members.length,scheduled:0,awake:0,asleep:0,otherObserved:0,loaEntries:0,loaRangeDue:0,notObserved:0,outstanding:0,upcoming:0};
  // Aggregate each member once without changing the underlying chart.
  for(const m of chart.members){
   const s=nightSummary(m.night,now),r=nightRangeSummary(m.night,now);
   counts.scheduled+=s.scheduled;counts.loaEntries+=s.loa;counts.loaRangeDue+=r.loaRangeDue;counts.notObserved+=s.unobserved;counts.outstanding+=r.actionableDue;counts.upcoming+=s.upcoming;
   // Count explicit observations by scheduled slot, not by number of corrections.
   for(const slot of nightSlots(m.night)){const e=currentCheck(m.night,slot);if(e?.status==="awake")counts.awake++;else if(e?.status==="asleep")counts.asleep++;else if(e?.source==="staff-observation")counts.otherObserved++;}
  }
  return counts;
 });
}

/** Return the original chart for all members or a filtered copy for one member. Pure with respect to supplied records. */
export function filterNightChart(chart,memberId="all"){
 if(memberId==="all")return chart;
 return {members:chart.members.filter(m=>m.memberId===memberId),rows:chart.rows.map(([t,m])=>[t,m.filter(r=>r.memberId===memberId)]).filter(([,m])=>m.length)};
}
// Keep a selected outstanding round while it still has work. When the last
// explicit observation is recorded, fall forward to the next due round,
// wrapping to older outstanding checks so none are silently omitted.
/** Select an outstanding round while preserving selection and chronological wraparound. Pure with respect to supplied records. */
export function outstandingRoundFor(chart,selected,now=Date.now()){
 const rounds=outstandingRounds(chart,now);
 return rounds.find(([t])=>t===selected)??rounds.find(([t])=>selected!==null&&t>selected)??rounds[0]??null;
}

// Next distinct due cell in stable matrix order, wrapping to earlier work.
// A navigation action never records or confirms a check.
/** Return the next distinct actionable cell in stable row/member order; navigation never writes. Pure with respect to supplied records. */
export function nextOutstandingCheck(chart,active,now=Date.now()){
 const index=new Map(chart.members.map((m,i)=>[m.memberId,i]));
 const candidates=outstandingRounds(chart,now).flatMap(([,members])=>members).filter(m=>m.slot!==active.slot||m.memberId!==active.memberId);
 return candidates.find(m=>m.slot>active.slot||(m.slot===active.slot&&index.get(m.memberId)>index.get(active.memberId)))??candidates[0]??null;
}
// Historical read-only projection: omit plans not yet created and entries not
// yet recorded. Keep original schedule metadata and eligible correction chains.
/** Return a read-only historical projection at a recording cutoff; omit later plans and entries. Pure with respect to supplied records. */
export function projectBedCheckProfiles(profiles,asOf){
 if(!timestamp(asOf))throw Error("Choose a valid recording cutoff");
 return profiles.map(p=>({...p,bedCheckNights:normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.createdAt<=asOf).map(n=>({...n,entries:n.entries.filter(e=>e.recordedAt<=asOf)}))}));
}

// The simplified recording view only shows outstanding due slots, never
// confirmed observations or reported LOA ranges. A separate review view
// remains available to correct entries and document an early LOA return.
/** Return selected outstanding round, all due work and next scheduled time. Pure with respect to supplied records. */
export function recordingRound(chart,selected,now=Date.now()){
 const pending=outstandingRounds(chart,now),round=outstandingRoundFor(chart,selected,now);
 return {round,rounds:pending,remaining:pending.reduce((n,[,members])=>n+members.length,0),nextScheduled:chart.rows.find(([t])=>t>now)?.[0]??null};
}

// Only a still-active reported LOA range can be ended from the recording view.
// Offer due, unrecorded slots within that range, not invented return times.
/** Return eligible due slots for explicitly recording a return from an active reported LOA range. Pure with respect to supplied records. */
export function earlyLoaReturnOptions(chart,now=Date.now()){
 return chart.members.flatMap(m=>{
  const due=nightSlots(m.night).filter(t=>t<=now),latest=due.map(t=>currentCheck(m.night,t)).filter(e=>e&&ongoing.has(e.status)).at(-1);
  if(latest?.status!=="loa"||!latest.loaThroughEnd)return [];
  const slots=due.filter(t=>t>latest.scheduledFor&&carriedCheck(m.night,t)?.entryId===latest.id&&carriedCheck(m.night,t)?.loaRange);
  return [{...m,rangeId:latest.id,from:latest.scheduledFor,slots}];
 });
}

// A member's current round is the latest scheduled check within its own
// interval. A missed/older slot never becomes current just because it is pending.
/** Determine whether a slot is the latest due slot within its member-specific interval. Pure with respect to supplied records. */
export function isCurrentBedCheck(night,slot,now=Date.now()){
 return slot===nightSlots(night).filter(t=>t<=now).at(-1)&&now<slot+night.interval*60000;
}
/** Choose current or earlier work based on active intervals and future scheduled rows. Pure with respect to supplied records. */
export function initialRecordingQueue(chart,now=Date.now()){
 const {active}=recordingQueues(chart,now);
 return active||chart.rows.some(([t])=>t>now)?"current":"earlier";
}
/** Partition actionable work into current and earlier queues without creating observations. Pure with respect to supplied records. */
export function recordingQueues(chart,now=Date.now()){
 const latest=new Map();
 // Index latest due slots in chronological matrix order for each member.
 for(const [slot,members] of chart.rows)if(slot<=now)for(const m of members)latest.set(m.memberId,slot);
 const active=chart.members.some(m=>latest.has(m.memberId)&&now<latest.get(m.memberId)+m.night.interval*60000);
 const current=[],earlier=[];
 // Partition only actionable rows; maintain original round and member ordering.
 for(const [slot,members] of outstandingRounds(chart,now)){
  const isCurrent=m=>latest.get(m.memberId)===slot&&now<slot+m.night.interval*60000;
  const a=members.filter(isCurrent),b=members.filter(m=>!isCurrent(m));
  if(a.length)current.push([slot,a]);if(b.length)earlier.push([slot,b]);
 }
 const count=rows=>rows.reduce((n,[,members])=>n+members.length,0);
 return {active,current,earlier,currentCount:count(current),earlierCount:count(earlier)};
}

// Shared settings are a draft-only operation. Never touch a saved night or
// implicitly include another resident. Individual edits can follow application.
/** Return updated draft settings only for selected members without saved charts. Pure with respect to supplied records. */
export function applySharedNightSchedule(profiles,selected,date,unit,input){
 const settings=normalizeBedCheckPreference({...input,unit});
 if(!settings)throw Error("Choose a valid interval and different start/end times");
 // Validate local dates and DST boundaries just as saving a chart would.
 createNightPlan({...settings,date});
 const next={...selected};
 // Traverse the original roster in order, leaving existing saved nights untouched.
 for(const p of profiles)if(selected[p.id]?.included&&!normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date))
  next[p.id]={...selected[p.id],start:settings.start,end:settings.end,interval:settings.interval};
 return next;
}
/** Return members removed or moved by a proposed future roster; no state changes. Pure with respect to supplied records. */
export function reusableRosterChanges(profiles,roster,unit){
 const name=text(unit,80),ids=new Set(roster.map(r=>r.memberId));
 const removed=[],moved=[];
 // Traverse the original roster in order, leaving existing saved nights untouched.
 for(const p of profiles){
  const prior=normalizeBedCheckPreference(p.bedCheckPreference);
  if(prior?.unit===name&&!ids.has(p.id))removed.push({memberId:p.id,name:p.name});
  if(prior&&prior.unit!==name&&ids.has(p.id))moved.push({memberId:p.id,name:p.name,from:prior.unit});
 }
 return {removed,moved};
}

// Prefer explicit saved future settings for this unit; otherwise reuse the
// most recent relevant saved schedule (including tonight). Never silently
// inherit another unit's monitoring requirements.
/** Return reusable or historical schedule defaults for one member without silently inheriting another unit. Pure with respect to supplied records. */
export function rosterDraftSettings(profile,date,unit){
 const name=unit.trim(),pref=normalizeBedCheckPreference(profile.bedCheckPreference);
 if(pref?.unit===name)return {included:true,start:pref.start,end:pref.end,interval:pref.interval};
 const plan=normalizeBedCheckNights(profile.bedCheckNights).filter(n=>n.unit===name&&n.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0];
 return {included:false,start:plan?.start??"20:00",end:plan?.end??"06:00",interval:plan?.interval??15};
}
/** Return draft schedule counts and per-member validation errors without saving plans. Pure with respect to supplied records. */
export function previewNightRoster(profiles,selected,date,unit,now=Date.now()){
 const rows=[],errors=[];
 // Traverse the original roster in order, leaving existing saved nights untouched.
 for(const p of profiles){
  const s=selected[p.id];if(!s?.included||normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date))continue;
  try{const plan=createNightPlan({...s,date,unit},now);rows.push({memberId:p.id,count:nightSlots(plan).length});}
  catch(e){errors.push({memberId:p.id,name:p.name,message:e.message});}
 }
 return {rows,errors,totalChecks:rows.reduce((n,r)=>n+r.count,0)};
}
