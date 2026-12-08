// Local calendar boundaries support overnight shifts and daylight-saving
// transitions. These prototype schedules are profile-local, not safety alarms.
const defaultShifts = [
  {id:"morning",label:"Day shift",startMinute:420,endMinute:900},
  {id:"evening",label:"Evening shift",startMinute:900,endMinute:1380},
  {id:"overnight",label:"Overnight shift",startMinute:1380,endMinute:420}
];
export function defaultCareSchedule() {
  return {shifts:defaultShifts.map(s=>({...s})),bedCheckInterval:0,bedCheckShift:"overnight"};
}
const validMinute = n=>Number.isInteger(n)&&n>=0&&n<1440;
export function validateCareSchedule(value) {
  if(!Array.isArray(value?.shifts)||value.shifts.length!==defaultShifts.length)throw Error("Configure all three shifts");
  const shifts=defaultShifts.map(d=>{
    const s=value.shifts.find(x=>x?.id===d.id);
    if(!s||!validMinute(s.startMinute)||!validMinute(s.endMinute)||s.startMinute===s.endMinute||
      typeof s.label!=="string"||!s.label.trim()||s.label.length>80)throw Error("Each shift requires a name and different start/end times");
    return {id:s.id,label:s.label.trim(),startMinute:s.startMinute,endMinute:s.endMinute};
  });
  const interval=value.bedCheckInterval;
  if(!Number.isInteger(interval)||(interval!==0&&(interval<5||interval>480)))throw Error("Choose 0 (disabled) or an interval of 5–480 minutes");
  if(!shifts.some(s=>s.id===value.bedCheckShift))throw Error("Choose a bed-check shift");
  const zone=value.zone;
  if(zone!==undefined){if(typeof zone!=="string"||!zone||zone.length>100)throw Error("Choose a valid time zone");new Intl.DateTimeFormat("en-US",{timeZone:zone});}
  return {shifts,bedCheckInterval:interval,bedCheckShift:value.bedCheckShift,...(zone?{zone}:{})};
}
export function normalizeCareSchedule(value) {
  try{return validateCareSchedule(value);}catch{return defaultCareSchedule();}
}
export function minuteLabel(n) {
  return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
}
export function parseMinute(value) {
  if(typeof value!=="string"||!/^\d{2}:\d{2}$/.test(value))throw Error("Enter a valid time");
  const [h,m]=value.split(":").map(Number);
  if(h>23||m>59)throw Error("Enter a valid time");
  return h*60+m;
}
export function reportPeriodsForSchedule(schedule) {
  return [["all","All records"],["day","Calendar day"],...normalizeCareSchedule(schedule).shifts.map(s=>[s.id,s.label+" ("+minuteLabel(s.startMinute)+"–"+minuteLabel(s.endMinute)+")"])];
}
export function localDateKey(time) {
  const d=new Date(time);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function deviceScheduleZone(){return Intl.DateTimeFormat().resolvedOptions().timeZone;}
function zonedWallEpoch(y,m,d,minute,zone){
 const target=Date.UTC(y,m-1,d,0,minute);
 const formatter=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
 const wall=t=>{const p=Object.fromEntries(formatter.formatToParts(t).map(x=>[x.type,x.value]));return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);};
 const offsets=new Set([-36,-12,0,12,36].map(h=>{const probe=target+h*3600000;return wall(probe)-probe;}));
 const candidates=[...offsets].map(offset=>target-offset).sort((a,b)=>a-b);
 const exact=candidates.find(t=>wall(t)===target);
 if(exact!==undefined)return exact;
 const later=candidates.filter(t=>wall(t)>target).sort((a,b)=>wall(a)-wall(b)||a-b);
 if(!later.length)throw Error("Cannot resolve shift boundary in saved time zone");
 return later[0];
}
export function reportingWindow(date,period,schedule) {
  if(period==="all")return {start:-Infinity,end:Infinity};
  if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error("Choose a valid date");
  const [y,m,d]=date.split("-").map(Number),startDate=new Date(y,m-1,d);
  if(localDateKey(startDate.getTime())!==date)throw Error("Choose a valid date");
  const settings=normalizeCareSchedule(schedule);
  const shift=period==="day"?{startMinute:0,endMinute:1440}:settings.shifts.find(s=>s.id===period);
  if(!shift)throw Error("Invalid reporting period");
  const endMinute=shift.endMinute<=shift.startMinute?shift.endMinute+1440:shift.endMinute;
  if(settings.zone)return {start:zonedWallEpoch(y,m,d,shift.startMinute,settings.zone),end:zonedWallEpoch(y,m,d,endMinute,settings.zone)};
  return {start:new Date(y,m-1,d,0,shift.startMinute).getTime(),end:new Date(y,m-1,d,0,endMinute).getTime()};
}
export function recordsInWindow(records,date,period,timeKey="occurredAt",schedule) {
  const {start,end}=reportingWindow(date,period,schedule);
  return records.filter(row=>row[timeKey]>=start&&row[timeKey]<end);
}
// Slots are derived, not persisted observations. Only explicitly linked staff
// records complete a slot; an unrelated nearby observation never does.
export function bedCheckSlots(date,schedule,observations,now) {
  const settings=normalizeCareSchedule(schedule);
  if(!settings.bedCheckInterval)return [];
  const {start,end}=reportingWindow(date,settings.bedCheckShift,settings);
  const completed=new Set((observations??[]).filter(r=>r?.kind==="bed-check"&&r.source==="observed"&&r.status==="completed").map(r=>r.scheduledFor));
  const slots=[];
  for(let t=start;t<end;t+=settings.bedCheckInterval*60000) {
    slots.push({scheduledFor:t,status:completed.has(t)?"recorded":t<=now?"due":"upcoming"});
  }
  return slots;
}
export function completedBedCheckInput(slot,now) {
  if(slot?.status!=="due"||!Number.isSafeInteger(slot.scheduledFor)||!Number.isSafeInteger(now)||now<slot.scheduledFor)throw Error("Only a due check can be recorded");
  return {id:"bed-check-"+slot.scheduledFor,kind:"bed-check",source:"observed",status:"completed",scheduledFor:slot.scheduledFor,occurredAt:now,recordedAt:now,notes:""};
}

// The existing unversioned careSchedule is a retained baseline, not a known
// historical effective date. New revisions are append-only and prospective
// relative to recording date. Same-day revisions resolve by append order.
function validateScheduleRevision(input,history){
 if(typeof input?.id!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(input.id)||!Number.isSafeInteger(input.recordedAt)||input.recordedAt<0||input.recordedAt>8640000000000000)throw Error("Invalid schedule revision metadata");
 reportingWindow(input.effectiveDate,"day");
 const reason=typeof input.reason==="string"?input.reason.trim():"";
 if(!reason||reason.length>1000)throw Error("Enter a schedule revision reason (1–1000 characters)");
 const prior=history.at(-1);
 if(prior&&input.recordedAt<prior.recordedAt)throw Error("Revision cannot precede the preceding recording");
 if(input.version!==(prior?.version??0)+1||input.supersedes!==(prior?.id??null))throw Error("Schedule revision history has changed");
 return {id:input.id,version:input.version,supersedes:input.supersedes,effectiveDate:input.effectiveDate,recordedAt:input.recordedAt,reason,schedule:validateCareSchedule(input.schedule)};
}
export function normalizeCareScheduleRevisions(raw){
 const out=[],seen=new Set();
 for(const item of Array.isArray(raw)?raw:[])try{if(seen.has(item?.id))continue;const row=validateScheduleRevision(item,out);seen.add(row.id);out.push(row);}catch{/* malformed or broken chains are excluded */}
 return out;
}
export function appendCareScheduleRevision(profile,input){
 const history=normalizeCareScheduleRevisions(profile.careScheduleRevisions);
 if(history.some(r=>r.id===input.id))return profile;
 if(input.effectiveDate<localDateKey(input.recordedAt))throw Error("Choose today or a future effective date; past dates cannot be rewritten");
 const prior=history.at(-1),row=validateScheduleRevision({...input,schedule:{...input.schedule,zone:input.schedule?.zone??deviceScheduleZone()},version:(prior?.version??0)+1,supersedes:prior?.id??null},history);
 return {...profile,careSchedule:normalizeCareSchedule(profile.careSchedule),careScheduleRevisions:[...history,row]};
}
export function careScheduleAt(profile,date,asOf=Infinity){
 const history=normalizeCareScheduleRevisions(profile?.careScheduleRevisions);
 const revision=history.filter(r=>r.effectiveDate<=date&&r.recordedAt<=asOf).sort((a,b)=>a.effectiveDate.localeCompare(b.effectiveDate)||a.version-b.version).at(-1);
 return revision?{schedule:revision.schedule,revision}:{schedule:normalizeCareSchedule(profile?.careSchedule),revision:null};
}
