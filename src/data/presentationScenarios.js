import {createBlankProfile} from "./starterProfiles.js";
import {localDateKey,defaultCareSchedule} from "../utils/careSchedule.js";
import {createCareObservation} from "../utils/careObservations.js";
import {createBlankDailyNote} from "../utils/documentationHelpers.js";
import {createSubmission} from "../utils/conditionalForms.js";
import {conditionalFormTemplates} from "./conditionalFormTemplates.js";
import {validateAssignment} from "../utils/assignmentPlanning.js";
import {sampleModule,createAttempt} from "../utils/training.js";
import {createTrainingAssignment} from "../utils/trainingAssignments.js";

// Fictional adult-service examples. No employer-specific records or assets.
export const presentationScenarios=[
 {id:"care",title:"Residential care & provenance",memberId:"demo-morgan",mode:"staff",staffPage:"care",description:"Compare directly observed intake with member reports. Record a new observation, then review the source-separated timeline."},
 {id:"independence",title:"Independent member reporting",memberId:"demo-morgan",mode:"student",description:"Open My reports, submit an optional report and return to the schedule. Staff can review the original source."},
 {id:"communication",title:"Accessible communication",memberId:"demo-riley",mode:"student",description:"Explore a simplified communication board and use a request or choice. The member controls their message."},
 {id:"handoff",title:"Daily support & handoff",memberId:"demo-jordan",mode:"staff",staffPage:"dashboard",description:"Review remaining activities, open Daily notes and inspect the dated handoff under Reports."},
 {id:"forms",title:"Conditional documentation",memberId:"demo-morgan",mode:"staff",staffPage:"forms",description:"Choose the meal observation template and switch answers to reveal follow-up questions. Explore the custom form designer."},
 {id:"training",title:"Staff training & assignments",memberId:"demo-jordan",mode:"staff",staffPage:"training",description:"Review the assigned knowledge check, pass history and renewal interval. Staff assignments show advisory training readiness."}
];
const clone=value=>JSON.parse(JSON.stringify(value));
function activity(id,label,emoji,steps,done=0){
 return {id,label,sourceText:label,summary:label,visual:{type:"emoji",value:emoji,altText:label},completed:done===steps.length,steps:steps.map((text,i)=>({id:id+"-step-"+(i+1),label:text,visual:{type:"emoji",value:emoji,altText:text},completed:i<done}))};
}
function profile(id,name,notes,date,now,activities,settings){
 const base=clone(createBlankProfile(name));
 return {...base,id,name,notes,activities,displaySettings:{...base.displaySettings,...settings},schedulesByDate:{[date]:{date,activities,updatedAt:new Date(now).toISOString()}}};
}
export function buildPresentationSeed(scenarioId,now=Date.now()){
 const scenario=presentationScenarios.find(s=>s.id===scenarioId)??presentationScenarios[0];
 const date=localDateKey(now),midnight=new Date(now);midnight.setHours(0,0,0,0);
 // Keep today's fictional observations in the past, even just after midnight.
 const at=fraction=>Math.floor(midnight.getTime()+(now-midnight.getTime())*fraction);
 const m=profile("demo-morgan","Morgan (demo)","Adult member who prefers to report personal routines independently. Offer help when requested.",date,now,[
  activity("m-breakfast","Breakfast","🥣",["Choose breakfast","Prepare meal","Clean up"],3),
  activity("m-library","Library visit","📚",["Pack bag","Choose a book","Return home"],1),
  activity("m-laundry","Laundry","🧺",["Sort clothes","Load washer","Put clothes away"])
 ],{studentNavigationPreset:"custom",defaultStudentView:"schedule",showChooseTab:true,showGamesTab:false});
 // Original fictional illustration and curated symbol exercise all three
 // visual types in the guided schedule; no external assets or network fetch.
 m.activities[1].visual={type:"fontawesome",value:"book",altText:"Library visit"};
 m.activities[2].visual={type:"image",value:"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 120 80"><rect x="19" y="13" width="82" height="58" rx="8" fill="#c6d9ef" stroke="#174f78" stroke-width="4"/><circle cx="60" cy="44" r="20" fill="#174f78"/><path d="M43 48 Q51 37 60 48 T77 48" fill="none" stroke="#fff" stroke-width="4"/><circle cx="31" cy="23" r="3" fill="#174f78"/></svg>'),altText:"Washing machine"};
 m.careSelfReportEnabled=true;
 m.activityBank=[activity("m-bank-music","Listen to music","🎵",["Choose music","Listen"]),activity("m-bank-walk","Take a walk","🚶",["Choose a route","Take a walk"]),activity("m-bank-art","Drawing","🎨",["Choose materials","Draw"])];
 m.careSchedule={...defaultCareSchedule(),bedCheckInterval:0};
 m.careObservations=[
  createCareObservation({id:"m-sleep",kind:"sleep",source:"member",status:"slept",occurredAt:at(.15),recordedAt:at(.3),sleepMinutes:450,notes:"Member reported a restful night."}),
  createCareObservation({id:"m-drink-a",kind:"drink",source:"observed",status:"drank",occurredAt:at(.45),recordedAt:at(.5),quantity:{value:250,unit:"mL"},notes:"Water with breakfast."}),
  createCareObservation({id:"m-drink-b",kind:"drink",source:"member",status:"drank",occurredAt:at(.75),recordedAt:now,quantity:{value:180,unit:"mL"},notes:"Member reported a separate drink."}),
  createCareObservation({id:"m-bowel",kind:"bowel",source:"member",status:"occurred",occurredAt:at(.6),recordedAt:now,notes:"Optional self-report."})
 ];
 m.formSubmissions=[createSubmission(conditionalFormTemplates[0],{meal:"breakfast",participated:"yes",consumption:85,assistance:"independent",notes:"Member selected breakfast."},{id:"m-meal-form",recordedAt:at(.4)})];
 const r=profile("demo-riley","Riley (demo)","Adult member who prefers large visual communication buttons and additional processing time.",date,now,[
  activity("r-arrival","Arrive at program","🏠",["Put bag away","Choose first activity"],2),
  activity("r-art","Art studio","🎨",["Choose materials","Create","Clean up"])
 ],{interfaceLevel:"simple",studentModeLayout:"boardOnly",studentNavigationPreset:"communication",touchSize:"large",reducedChoiceMode:true,reduceMotion:true});
 r.choiceBoardItems=r.choiceBoardItems.filter(item=>["Yes","No","Help","Drink","Bathroom","Break","Music","All done"].includes(item.label));
 const j=profile("demo-jordan","Jordan (demo)","Adult member working on community participation and daily living routines. Offer choices and respect declines.",date,now,[
  activity("j-breakfast","Breakfast","🥣",["Choose food","Prepare meal","Clean up"],3),
  activity("j-shop","Grocery shopping","🛒",["Make list","Find items","Pay"],2),
  activity("j-dinner","Prepare dinner","🍽️",["Choose meal","Gather ingredients","Prepare food"])
 ],{studentNavigationPreset:"simple",touchSize:"large"});
 j.documentationByDate={[date]:{...createBlankDailyNote(date),observation:"Jordan completed breakfast and chose items for the grocery list.",supportStrategies:"Offer a visual list and allow time for independent choices.",nextSteps:"Review grocery payment steps during the next opportunity.",updatedAt:new Date(now).toISOString()}};
 j.progressGoals=[{id:"j-goal",title:"Grocery shopping independence",linkedActivityName:"Grocery shopping",targetDays:3,targetPercent:80,notes:"Review support needed, not just completion.",isActive:true,createdAt:new Date(now).toISOString()}];
 const day=86400000;
 const training={modules:[],attempts:[createAttempt(sampleModule,{id:"demo-training-pass",participant:"Demo staff Avery",answers:[1,2,0],completedAt:now-day})],assignments:[
  createTrainingAssignment([sampleModule],{id:"demo-training-assigned",moduleId:sampleModule.id,moduleVersion:1,participant:"Demo staff Avery",assignedAt:now-2*day,dueAt:now+day,validDays:30}),
  createTrainingAssignment([sampleModule],{id:"demo-training-pending",moduleId:sampleModule.id,moduleVersion:1,participant:"Demo staff Casey",assignedAt:now-day,dueAt:now+3*day,validDays:30})
 ]};
 const assignments=[validateAssignment({id:"demo-shift-a",memberId:j.id,alias:"Demo staff Avery",task:"Community participation",startAt:now+3600000,endAt:now+9*3600000,trainingRequirement:{moduleId:sampleModule.id,moduleVersion:1}}),
 validateAssignment({id:"demo-shift-b",memberId:m.id,alias:"Demo staff Casey",task:"Residential support",startAt:now+2*3600000,endAt:now+10*3600000,trainingRequirement:{moduleId:sampleModule.id,moduleVersion:1}})];
 if(scenario.id==="independence")m.displaySettings.defaultStudentView="care";
 return {scenario,date,profiles:[m,r,j],training,assignments};
}
