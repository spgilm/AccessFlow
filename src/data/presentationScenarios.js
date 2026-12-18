/* Fictional guided demonstration scenario catalog and seed builder. Each launch receives its own synthetic data; scenario selection must never import real records. */
import {saveUnitNight,appendBedCheck} from "../utils/unitBedChecks.js";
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
 {id:"bedchecks",title:"Overnight unit bed checks",memberId:"demo-morgan",mode:"staff",staffPage:"bedchecks",description:"Review a fictional overnight unit with individual 15-, 30- and 60-minute schedules. Record a check or a correction without changing the original entry."},
 {id:"training",title:"Staff training & assignments",memberId:"demo-jordan",mode:"staff",staffPage:"training",description:"Review the assigned knowledge check, pass history and renewal interval. Staff assignments show advisory training readiness."}
];
const clone=value=>JSON.parse(JSON.stringify(value));
const fictionalStepCues=Object.freeze({"Pack bag":"🎒","Choose a book":"📚","Return home":"🏠","Choose breakfast":"🥣","Prepare meal":"🍽️","Clean up":"🧽","Sort clothes":"👕","Load washer":"🧺","Put clothes away":"👕","Put bag away":"🎒","Make list":"📝","Find items":"🛒","Pay":"💵","Choose food":"🍽️","Choose meal":"🍽️"});
function activity(id,label,emoji,steps,done=0){
 return {id,label,sourceText:label,summary:label,visual:{type:"emoji",value:emoji,altText:label},completed:done===steps.length,steps:steps.map((text,i)=>({id:id+"-step-"+(i+1),label:text,visual:{type:"emoji",value:fictionalStepCues[text]??emoji,altText:text},completed:i<done}))};
}
function profile(id,name,notes,date,now,activities,settings){
 const base=clone(createBlankProfile(name));
 return {...base,id,name,notes,activities,displaySettings:{...base.displaySettings,...settings},schedulesByDate:{[date]:{date,activities,updatedAt:new Date(now).toISOString()}}};
}
export function buildPresentationSeed(scenarioId,now=Date.now(),{testFixtures=false}={}){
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
 m.activities[2].visual={type:"image",value:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABQCAIAAABd+SbeAAACR0lEQVR42u2cQW6DMBBFicUhcoweJTlBb5Eoq6orlNyiJwhH6S3KstvuukCyLKNSMGPPZ/xnhYAB+/EztmN7Dl/fPw0tvzkiIGiCphE0QRM0jaAJmkbQBE3QNII2ZK3gs15e3+wB+vx4F3nOQeTfO5OIZXE7Ui5Tx62KDkvwfFztIT5f7iK6dqQ8b2G9tujaiZfGNmsF0P7z2qYc1TFZ1G2+wvnoVsOXUBuwhG1IeEzQuSiTNYfgux2CF+vP7rHPkwX083GNuCSzWBJzdtHq5godYZ3T6n++3NdG9gQXC6Ejq4r/dUdTN1xjKCVJNGk7k5QBWTurlNFYO8OUoVg725RxWDvzlEFYcwheB+iSQtMVNRVdAejyElMUNRVN0AS961+x1nup6IpBD3039J2Wey2gPaMEXqELGusWEPH05PF0y+dbl6KnpEJAM+qOLk2xgki7RUY8HkTRwF+NHP/yApF2iyzkGdzzLuPJ6M6h7xRZK4MOccxTmOp0rYuuotVitJ+lHuu/kMLxdPP3L3cJn681Ow7RGK7VWu77OTLkyHBb9DD8Riq6MtAlJaa7SIyKrgZ0GaGpr3mEUHRuCggrS1FCRz4WIOt3gWJ0DiI4q6SxGkNZLlBr0eF6HVJ00Fb8I+7KGhklT1djbhnC3f6WgBt5Vxb6PkPPjvsMqxhAazaGPh1LDfu8fR2Tk9A42XLYpqzWvQs/r1XWUjmVBNKx1ZAlrNmckc2pl6AGyo1UgkHD0sbK5Egr1OugETRBEzSNoAmaRtAg9gs2mhSCI0mnYwAAAABJRU5ErkJggg==",altText:"Washing machine"};
 // Include a timer and a partially completed task in the live walkthrough.
 m.activities[1].timerMinutes=5;
 m.activities[1].steps[1].timerMinutes=2;
 m.visualLibrary=[...m.visualLibrary,
  {id:"demo-visual-photo",label:"Laundry machine",category:"Custom",visual:m.activities[2].visual},
  {id:"demo-visual-book",label:"Library book",category:"Custom",visual:m.activities[1].visual}
 ];
 if(testFixtures&&scenario.id==="forms"){
   const old={id:"fixture-versioned",version:1,title:"Fixture versioned form",questions:[{id:"old-note",type:"text",label:"Original version note",required:true}]};
   const current={...old,version:2,questions:[...old.questions,{id:"new-note",type:"text",label:"Version two note",required:true}]};
   m.formWorkspace={templates:[old,current],drafts:[{id:"fixture-old-draft",templateKey:"fixture-versioned:1",updatedAt:now,answers:{"old-note":"Saved original version answer"}}],designerDraft:null};
   m.visualLibrary.push(
    {id:"demo-visual-missing-image",label:"Unavailable photo (test)",category:"Custom",visual:{type:"image",value:"data:image/png;base64,AAAA",altText:"Unavailable photo"}},
    {id:"demo-visual-missing-icon",label:"Unavailable icon (test)",category:"Custom",visual:{type:"fontawesome",value:"__proto__",altText:"Unavailable icon"}});
 }
 m.careSelfReportEnabled=true;
 m.activityBank=[activity("m-bank-music","Listen to music","🎵",["Choose music","Listen"]),activity("m-bank-walk","Take a walk","🚶",["Choose a route","Take a walk"]),activity("m-bank-art","Drawing","🎨",["Choose materials","Draw"])];
 m.careSchedule={...defaultCareSchedule(),bedCheckInterval:0};
 m.careObservations=[
  createCareObservation({id:"m-sleep",kind:"sleep",source:"member",status:"slept",occurredAt:at(.15),recordedAt:at(.3),sleepMinutes:450,notes:"Member reported a restful night."}),
  createCareObservation({id:"m-drink-a",kind:"drink",source:"observed",status:"drank",occurredAt:at(.45),recordedAt:at(.5),quantity:{value:250,unit:"mL"},notes:"Water with breakfast."}),
  createCareObservation({id:"m-drink-b",kind:"drink",source:"member",status:"drank",occurredAt:at(.75),recordedAt:now,quantity:{value:180,unit:"mL"},notes:"Member reported a separate drink."}),
  createCareObservation({id:"m-bowel",kind:"bowel",source:"member",status:"occurred",occurredAt:at(.6),recordedAt:now,notes:"Optional self-report."})
 ];
 if(scenario.id==="forms")m.careObservations.push(createCareObservation({id:"m-drink-review",kind:"drink",source:"reported",status:"drank",occurredAt:at(.45),recordedAt:now,quantity:{value:250,unit:"mL"},notes:"Member described water with breakfast; compare original staff observation."}));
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
 if(scenario.id==="bedchecks"){
  const prior=new Date(now);prior.setDate(prior.getDate()-2);const bedCheckDate=localDateKey(prior);
  let profiles=saveUnitNight([m,r,j],[{memberId:m.id,start:"20:00",end:"06:00",interval:15},{memberId:r.id,start:"21:00",end:"07:00",interval:30},{memberId:j.id,start:"22:00",end:"06:00",interval:60}],bedCheckDate,"Unit A",now);
  const slot=profiles[0].bedCheckNights[0].startAt;
  profiles=appendBedCheck(profiles,m.id,bedCheckDate,{id:"demo-night-first",scheduledFor:slot,status:"awake",staff:"Demo staff Avery",note:"Fictional observation"},slot+60000);
  return {scenario,date,profiles,training,assignments,bedCheckDate};
 }
 return {scenario,date,profiles:[m,r,j],training,assignments};
}
