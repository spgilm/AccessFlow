/* Fictional training assignment and validity projections. Match the required module version and qualifying attempt within the retained time context. */
import {aliasKey} from "./assignmentPlanning.js";
const validId=value=>typeof value==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(value);
const validTime=value=>Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
export function createTrainingAssignment(modules,input){
  const {id,moduleId,moduleVersion,assignedAt,dueAt,cancelledAt=null,validDays=null}=input??{};
  const participant=typeof input?.participant==="string"?input.participant.trim().replace(/\s+/g," "):"";
  if(!validId(id)||!modules.some(m=>m.id===moduleId&&m.version===moduleVersion)||!participant||participant.length>80||
    !validTime(assignedAt)||!validTime(dueAt)||dueAt<assignedAt||(cancelledAt!==null&&!validTime(cancelledAt)))throw Error("Choose a module, fictional staff alias and valid due date.");
  if(validDays!==null&&(!Number.isInteger(validDays)||validDays<1||validDays>3650))throw Error("Renewal interval must be 1–3650 days or blank.");
  return {id,moduleId,moduleVersion,participant,assignedAt,dueAt,cancelledAt,...(validDays===null?{}:{validDays})};
}
export function normalizeTrainingAssignments(modules,raw){
  const rows=[],seen=new Set();
  for(const item of Array.isArray(raw)?raw:[]){
    try{const row=createTrainingAssignment(modules,item);if(!seen.has(row.id)){rows.push(row);seen.add(row.id);}}catch{/* Invalid local assignments are excluded. */}
  }
  return rows;
}
export function trainingAssignmentStatus(assignment,attempts,now){
  if(assignment.cancelledAt!==null)return "Cancelled";
  const pass=attempts.filter(a=>a.passed&&a.moduleId===assignment.moduleId&&a.moduleVersion===assignment.moduleVersion&&aliasKey(a.participant)===aliasKey(assignment.participant)&&a.completedAt>=assignment.assignedAt&&a.completedAt<=now).sort((a,b)=>a.completedAt-b.completedAt)[0];
  return pass?(pass.completedAt<=assignment.dueAt?"Passed":"Passed late"):now>assignment.dueAt?"Past due":"Assigned";
}

// Renewal is distinct from the original assignment outcome. A subsequent
// passing attempt extends validity; a failed attempt does not erase a pass.
// Intervals are elapsed 24-hour days, with an exclusive expiry boundary.
export function trainingValidity(assignment,attempts,now){
  if(assignment.cancelledAt!==null)return {status:"Cancelled",validUntil:null};
  let latest=null;
  for(const a of attempts){
    if(a.passed&&a.moduleId===assignment.moduleId&&a.moduleVersion===assignment.moduleVersion&&
      aliasKey(a.participant)===aliasKey(assignment.participant)&&a.completedAt>=assignment.assignedAt&&
      a.completedAt<=now&&(latest===null||a.completedAt>latest))latest=a.completedAt;
  }
  if(latest===null)return {status:"No matching pass",validUntil:null};
  if(assignment.validDays==null)return {status:"No renewal interval",validUntil:null};
  const validUntil=latest+assignment.validDays*86400000;
  return {status:now>=validUntil?"Expired":"Current",validUntil};
}
// Only a recorded pass before the review time is evidence. An unspecified
// renewal interval is reported as such, not fabricated as a credential.
export function planningTrainingReview(plan,assignments,attempts,now){
  if(!plan.trainingRequirement)return null;
  const req=plan.trainingRequirement;
  const matching=assignments.filter(a=>a.cancelledAt===null&&aliasKey(a.participant)===aliasKey(plan.alias)&&
    a.moduleId===req.moduleId&&a.moduleVersion===req.moduleVersion);
  const cutoff=Math.min(now,plan.startAt);
  const validity=matching.map(a=>trainingValidity(a,attempts,cutoff));
  if(validity.some(v=>v.status==="Current"&&v.validUntil>=plan.endAt))return "Recorded pass current through planned shift";
  if(validity.some(v=>v.status==="No renewal interval"))return "Recorded pass; no renewal interval configured";
  if(validity.some(v=>v.validUntil!==null))return "Review training: recorded pass expires before shift ends";
  return "Review training: no matching assigned pass";
}
