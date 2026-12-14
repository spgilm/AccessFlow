/* Fictional training module, version and attempt validation. Published content and attempt results remain distinct from clinical records and actual certification. */
import {normalizeTrainingAssignments} from "./trainingAssignments.js";

// Modules are immutable once published. A quiz pass does not verify attendance or competence.
export const sampleModule = {
  id: "reporting-basics", version: 1, title: "Member reporting basics",
  instructions: "A member's account retains its original source when staff review it. Unknown information is not the same as zero. Review these principles and complete the knowledge check.",
  videoUrl: "", passPercent: 80,
  questions: [
    {prompt:"A member tells you what they drank earlier. Which source is appropriate?",options:["Direct staff observation","Staff recorded member report","Unknown source"],correct:1},
    {prompt:"A member is not sure about a quantity. What should you record?",options:["A guessed quantity","Zero","Unknown or leave the optional amount blank"],correct:2},
    {prompt:"Does a staff review change a member report into direct observation?",options:["No","Yes","Only after a quiz"],correct:0}
  ]
};
const idValid = value => typeof value === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(value);
function clean(value,limit) {
  if(typeof value!=="string"||!value.trim()||value.trim().length>limit)throw Error("Enter a nonempty value within the stated length limit.");
  return value.trim();
}
export function safeVideoUrl(value) {
  if(typeof value!=="string")throw Error("Enter an HTTPS video link or leave it blank.");
  if(!value.trim())return "";
  let url;
  try {url=new URL(value.trim());}catch{throw Error("Enter a valid HTTPS video link.");}
  if(url.protocol!=="https:"||url.username||url.password||value.length>2000)throw Error("Use an HTTPS link without embedded credentials.");
  return url.href;
}
export function validateModule(value) {
  if(!idValid(value?.id)||!Number.isSafeInteger(value.version)||value.version<1)throw Error("Invalid module identity.");
  if(!Number.isInteger(value.passPercent)||value.passPercent<1||value.passPercent>100)throw Error("Passing mark must be 1–100%.");
  if(!Array.isArray(value.questions)||value.questions.length<2||value.questions.length>10)throw Error("Use 2–10 questions.");
  return {id:value.id,version:value.version,title:clean(value.title,120),
    instructions:clean(value.instructions,3000),videoUrl:safeVideoUrl(value.videoUrl??""),passPercent:value.passPercent,
    questions:value.questions.map(q=>{
      if(!Array.isArray(q?.options)||q.options.length!==3||!Number.isInteger(q.correct)||q.correct<0||q.correct>2)throw Error("Each question needs three answers and one correct answer.");
      const options=q.options.map(option=>clean(option,200));
      if(new Set(options.map(o=>o.toLowerCase())).size!==3)throw Error("Answer choices must be different.");
      return {prompt:clean(q.prompt,300),options,correct:q.correct};
    })};
}
export function assessModule(module,answers) {
  const checked=validateModule(module);
  if(!Array.isArray(answers)||answers.length!==checked.questions.length||!Array.from(answers).every(a=>Number.isInteger(a)&&a>=0&&a<3))throw Error("Answer every question before submitting.");
  const correct=checked.questions.reduce((sum,q,i)=>sum+Number(answers[i]===q.correct),0);
  return {correct,total:checked.questions.length,passed:correct*100>=checked.passPercent*checked.questions.length};
}
export function createAttempt(module,{id,participant,answers,completedAt}) {
  if(!idValid(id)||!Number.isSafeInteger(completedAt)||completedAt<0||completedAt>8640000000000000)throw Error("Invalid attempt identity or time.");
  const score=assessModule(module,answers);
  return {id,moduleId:module.id,moduleVersion:module.version,participant:clean(participant,80),
    answers:[...answers],completedAt,...score};
}
export function emptyTraining() {return {modules:[],attempts:[],assignments:[]};}
export function normalizeTraining(value) {
  const result=emptyTraining(),versions=new Map([[sampleModule.id+":1",sampleModule]]);
  for(const candidate of Array.isArray(value?.modules)?value.modules:[]) {
    try {
      const module=validateModule(candidate),key=module.id+":"+module.version;
      if(versions.has(key)||module.id===sampleModule.id)continue;
      result.modules.push(module);versions.set(key,module);
    }catch{/* Reject malformed saved content. */}
  }
  const ids=new Set();
  for(const candidate of Array.isArray(value?.attempts)?value.attempts:[]) {
    try {
      const module=versions.get(candidate.moduleId+":"+candidate.moduleVersion);
      if(!module||ids.has(candidate.id))continue;
      result.attempts.push(createAttempt(module,candidate));ids.add(candidate.id);
    }catch{/* Invalid attempts cannot count toward completion. */}
  }
  result.assignments=normalizeTrainingAssignments([...versions.values()],value?.assignments);
  return result;
}
export function publishModule(state,candidate) {
  const module=validateModule(candidate);
  if(module.id===sampleModule.id||state.modules.some(m=>m.id===module.id&&m.version===module.version))throw Error("Create a new module instead of overwriting a published version.");
  return {...state,modules:[...state.modules,module]};
}
export function appendAttempt(state,module,input) {
  const known=[sampleModule,...state.modules].find(m=>m.id===module.id&&m.version===module.version);
  if(!known)throw Error("Select a published module.");
  if(state.attempts.some(a=>a.id===input.id))return state;
  return {...state,attempts:[...state.attempts,createAttempt(known,input)]};
}
