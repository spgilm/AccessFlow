// A plan is not evidence of attendance, service delivery or staffing adequacy.
const validId=value=>typeof value==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(value);
const validTime=value=>Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
export const aliasKey=value=>String(value??"").trim().replace(/\s+/g," ").toLowerCase();
export function validateAssignment(row){
  const {id,memberId,startAt,endAt,cancelledAt=null,trainingRequirement=null}=row??{};
  const alias=typeof row?.alias==="string"?row.alias.trim().replace(/\s+/g," "):"";
  const task=typeof row?.task==="string"?row.task.trim():"";
  if(!validId(id)||!validId(memberId)||!alias||alias.length>80||!task||task.length>120||
     !validTime(startAt)||!validTime(endAt)||endAt<=startAt||endAt-startAt>25*3600000||
     (cancelledAt!==null&&!validTime(cancelledAt)))throw Error("Enter a member, fictional staff alias, task and valid shift of at most 25 hours.");
  if(trainingRequirement!==null&&(!validId(trainingRequirement.moduleId)||!Number.isSafeInteger(trainingRequirement.moduleVersion)||trainingRequirement.moduleVersion<1))throw Error("Choose a valid training module version.");
  return {id,memberId,alias,task,startAt,endAt,cancelledAt,...(trainingRequirement?{trainingRequirement:{moduleId:trainingRequirement.moduleId,moduleVersion:trainingRequirement.moduleVersion}}:{})};
}
export function normalizeAssignments(raw){
  const rows=[],seen=new Set();
  for(const item of Array.isArray(raw)?raw:[]){
    try{const row=validateAssignment(item);if(!seen.has(row.id)){rows.push(row);seen.add(row.id);}}catch{/* Ignore malformed local records. */}
  }
  return rows;
}
export function overlaps(a,b){
  return a.cancelledAt===null&&b.cancelledAt===null&&a.id!==b.id&&aliasKey(a.alias)===aliasKey(b.alias)&&a.startAt<b.endAt&&b.startAt<a.endAt;
}
export function assignmentConflicts(rows,row){
  return rows.filter(other=>overlaps(row,other));
}
// Add calendar weeks in local time rather than 168 elapsed hours, so a
// recurring shift stays at the chosen wall-clock time across DST.
export function weeklyAssignments(input,weeks,makeId){
  if(!Number.isInteger(weeks)||weeks<1||weeks>8)throw Error("Choose 1–8 weekly occurrences.");
  const result=[];
  for(let i=0;i<weeks;i++){
    const start=new Date(input.startAt),end=new Date(input.endAt);
    start.setDate(start.getDate()+7*i);end.setDate(end.getDate()+7*i);
    result.push(validateAssignment({...input,id:makeId(),startAt:start.getTime(),endAt:end.getTime(),cancelledAt:null}));
  }
  return result;
}
export function addAssignments(rows,additions){
  return normalizeAssignments([...rows,...additions]);
}
export function cancelAssignment(rows,id,now){
  if(!validTime(now))throw Error("Invalid cancellation time");
  return rows.map(row=>row.id===id&&row.cancelledAt===null?{...row,cancelledAt:now}:row);
}
export function upcomingAssignments(rows,memberId,now){
  return rows.filter(row=>row.memberId===memberId&&row.cancelledAt===null&&row.endAt>now).sort((a,b)=>a.startAt-b.startAt);
}
