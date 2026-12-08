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
  return {shifts,bedCheckInterval:interval,bedCheckShift:value.bedCheckShift};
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
export function reportingWindow(date,period,schedule) {
  if(period==="all")return {start:-Infinity,end:Infinity};
  if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error("Choose a valid date");
  const [y,m,d]=date.split("-").map(Number),startDate=new Date(y,m-1,d);
  if(localDateKey(startDate.getTime())!==date)throw Error("Choose a valid date");
  const shift=period==="day"?{startMinute:0,endMinute:1440}:normalizeCareSchedule(schedule).shifts.find(s=>s.id===period);
  if(!shift)throw Error("Invalid reporting period");
  const endMinute=shift.endMinute<=shift.startMinute?shift.endMinute+1440:shift.endMinute;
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
