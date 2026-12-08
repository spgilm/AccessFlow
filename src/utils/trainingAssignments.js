import {aliasKey} from "./assignmentPlanning.js";
const validId=value=>typeof value==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(value);
const validTime=value=>Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
export function createTrainingAssignment(modules,input){
  const {id,moduleId,moduleVersion,assignedAt,dueAt,cancelledAt=null}=input??{};
  const participant=typeof input?.participant==="string"?input.participant.trim().replace(/\s+/g," "):"";
  if(!validId(id)||!modules.some(m=>m.id===moduleId&&m.version===moduleVersion)||!participant||participant.length>80||
    !validTime(assignedAt)||!validTime(dueAt)||dueAt<assignedAt||(cancelledAt!==null&&!validTime(cancelledAt)))throw Error("Choose a module, fictional staff alias and valid due date.");
  return {id,moduleId,moduleVersion,participant,assignedAt,dueAt,cancelledAt};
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
