import test from "node:test";
import assert from "node:assert/strict";
import {memberBoardChoices,memberGameDetails} from "../src/utils/memberExperience.js";
const rows=Object.freeze([{id:"a",category:"core"},{id:"b",category:"food",isFavorite:true},{id:"c",category:"core",isFavorite:true},{id:"d"}].map(Object.freeze));
test("favorite vocabulary spans categories without changing configured items",()=>{const before=JSON.stringify(rows);assert.deepEqual(memberBoardChoices(rows,"core",true).map(x=>x.id),["b","c"]);assert.equal(JSON.stringify(rows),before);});
test("regular category keeps favorites first and other words available",()=>{assert.deepEqual(memberBoardChoices(rows,"core").map(x=>x.id),["c","a"]);assert.deepEqual(memberBoardChoices(rows,"custom").map(x=>x.id),["d"]);});
test("all and empty vocabulary views are safe",()=>{assert.equal(memberBoardChoices(rows,"all").length,4);assert.deepEqual(memberBoardChoices(null,"all",true),[]);});
test("all eight game descriptions are meaningful and unknown IDs safe",()=>{for(const id of ["rps","wheel","word","ttt","snake","dino","memory","float"])assert.ok(memberGameDetails(id).symbol&&memberGameDetails(id).description);assert.equal(memberGameDetails("toString").symbol,"");});

import {generateActivityFromTask,previewTaskSteps} from "../src/services/taskGenerator.js";
test("automatic task preview exactly matches generated labels and preserves incomplete steps",async()=>{
 for(const task of ["brush teeth","wash hands","make a snack","set the table","do laundry","pack lunch","make bed","tidy room","unfamiliar task"]){
  const preview=previewTaskSteps(task),generated=await generateActivityFromTask(task);
  assert.deepEqual(generated.steps.map(s=>s.label),preview.steps.map(s=>s.label));
  assert.ok(generated.steps.every(s=>!s.completed));
  assert.equal(generated.completed,false);
 }
 assert.equal(previewTaskSteps(" ").kind,"empty");
 assert.equal(previewTaskSteps("unfamiliar task").kind,"fallback");
});
test("daily living task aliases resolve to the same authored steps",()=>{
 for(const [alias,canonical] of [["make snack","make a snack"],["set table","set the table"],["laundry","do laundry"],["make the bed","make bed"],["clean room","tidy room"],["wash my hands","wash hands"],["brush my teeth","brush teeth"]]){
  assert.deepEqual(previewTaskSteps(alias),previewTaskSteps(canonical));
 }
});
test("member supplied task steps override suggestions in their exact order",async()=>{
 const generated=await generateActivityFromTask("make a snack",{customSteps:["  Choose my snack  ","","Ask for help if needed","Clean up"]});
 assert.deepEqual(generated.steps.map(s=>s.label),["Choose my snack","Ask for help if needed","Clean up"]);
 assert.ok(generated.steps.every(s=>!s.completed));
});

import {memberWordSuggestions,memberScanIndex} from "../src/utils/memberExperience.js";
test("local vocabulary suggestions preserve configured order and require an explicit prefix",()=>{
 const vocabulary=Object.freeze([{id:"a",label:"Water"},{id:"b",label:"Wait"},{id:"c",label:"Water"},{id:"d",label:"Go",phraseText:"Go home"}].map(Object.freeze));
 const before=JSON.stringify(vocabulary);
 assert.deepEqual(memberWordSuggestions(vocabulary,"wa").map(x=>x.id),["a","b"]);
 assert.deepEqual(memberWordSuggestions(vocabulary,"GO").map(x=>x.id),["d"]);
 assert.deepEqual(memberWordSuggestions(vocabulary,""),[]);
 assert.deepEqual(memberWordSuggestions(vocabulary,"wa",1).map(x=>x.id),["a"]);
 assert.equal(JSON.stringify(vocabulary),before);
});
test("manual scanning wraps and is safe for empty pages",()=>{
 for(let i=0;i<4;i++){assert.equal(memberScanIndex(i,4),(i+1)%4);assert.equal(memberScanIndex(i,4,-1),(i+3)%4);}
 assert.equal(memberScanIndex(7,0),0);
});

import {memberAacPage,memberNextWords} from "../src/utils/memberExperience.js";
import {boardPhotoInputAllowed} from "../src/services/imageProvider.js";
test("every configured word remains reachable in stable order across AAC page sizes",()=>{
 const rows=Object.freeze(Array.from({length:19},(_,i)=>Object.freeze({id:i,label:"Word "+i})));
 for(const reduced of [true,false])for(const size of [0,4,8,12]){
  const page=memberAacPage(rows,reduced,size);
  const all=Array.from({length:page.pageCount},(_,i)=>memberAacPage(rows,reduced,size,i).items).flat();
  assert.deepEqual(all,rows);
  assert.equal(memberAacPage(rows,reduced,size,-3).page,0);
  assert.equal(memberAacPage(rows,reduced,size,999).page,page.pageCount-1);
 }
 assert.equal(memberAacPage([],false,8).pageCount,1);
});
test("starter suggestions use only configured words, without changing the board",()=>{
 const rows=Object.freeze([{id:"a",label:"Water",category:"needs"},{id:"b",label:"Happy",category:"feelings"},{id:"c",label:"Park",category:"places"},{id:"d",label:"Water",category:"needs"}].map(Object.freeze));
 assert.deepEqual(memberNextWords(rows,"I need").map(x=>x.id),["a"]);
 assert.deepEqual(memberNextWords(rows,"I feel").map(x=>x.id),["b"]);
 assert.deepEqual(memberNextWords(rows,"go").map(x=>x.id),["c"]);
 assert.deepEqual(memberNextWords(rows,"unrelated private text"),[]);
 assert.equal(rows.length,4);
});
test("photo input accepts only bounded raster files",()=>{
 for(const [file,expected] of [[{type:"image/png",size:1024},true],[{type:"image/jpeg",size:8*1024*1024},true],[{type:"image/webp",size:1},true],[{type:"image/svg+xml",size:100},false],[{type:"image/png",size:0},false],[{type:"image/png",size:8*1024*1024+1},false],[{type:"image/png",size:Infinity},false],[null,false]])assert.equal(boardPhotoInputAllowed(file),expected);
});

test("work, household and transportation suggestions match generated activity steps",async()=>{
 for(const task of ["pack for work","put clothes away","prepare for a bus ride","put away dishes"]){
  const preview=previewTaskSteps(task),activity=await generateActivityFromTask(task);
  assert.equal(preview.kind,"template");
  assert.equal(preview.steps.length,5);
  assert.deepEqual(activity.steps.map(s=>s.label),preview.steps.map(s=>s.label));
  assert.ok(activity.steps.every(s=>!s.completed));
 }
});

import {plannedActivityTime,remainingTimerSeconds,scheduledReminderRows} from "../src/utils/activityHelpers.js";
import {cloneActivitiesForProfile,cloneActivitiesForTemplate,cloneBankChoiceForSchedule} from "../src/utils/templateHelpers.js";
import {normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
test("planned activity times validate without inventing times for legacy tasks",()=>{
 for(const [value,expected] of [["00:00","00:00"],["23:59","23:59"],["08:05","08:05"],["24:00",""],["08:60",""],["8:05",""],[null,""],["2026-12-15T08:00",""]])assert.equal(plannedActivityTime(value),expected);
});
test("elapsed countdown catches up after suspension without going negative",()=>{
 for(const [deadline,now,expected] of [[10000,0,10],[10000,9999,1],[10000,10000,0],[10000,15000,0],[NaN,0,0],[10000,NaN,0]])assert.equal(remainingTimerSeconds(deadline,now),expected);
});
test("planned reminders are local-date scoped and do not include completed tasks",()=>{
 const rows=Object.freeze([{id:"a",label:"Breakfast",plannedStartTime:"08:05"},{id:"b",label:"Done",plannedStartTime:"08:00",completed:true},{id:"c",label:"Later",plannedStartTime:"08:06"},{id:"d",label:"None"}].map(Object.freeze));
 for(const [date,h,m,expected] of [["2026-12-15",8,0,["a"]],["2026-12-15",8,1,["a","c"]],["2026-12-15",8,5,["a","c"]],["2026-12-15",8,6,["c"]],["2026-12-16",8,0,[]],["2026-12-15",9,0,[]]])assert.deepEqual(scheduledReminderRows(rows,date,new Date(2026,11,15,h,m)).map(r=>r.id),expected);
});
test("planned time survives routine clones, profile normalization and normalized export",()=>{
 const task={id:"a",label:"Breakfast",plannedStartTime:"08:05",completed:true,steps:[{id:"s",label:"Get plate",completed:true,timerMinutes:2}]};
 for(const clone of [cloneActivitiesForProfile([task])[0],cloneActivitiesForTemplate([task])[0],cloneBankChoiceForSchedule(task)]){
  assert.equal(clone.plannedStartTime,"08:05");assert.notEqual(clone.id,task.id);assert.equal(clone.completed,false);assert.equal(clone.steps[0].completed,false);assert.equal(clone.steps[0].timerMinutes,2);
 }
 const profile=normalizeImportedProfile({id:"p",name:"Demo",schedulesByDate:{"2026-12-15":{activities:[task]}}});
 assert.deepEqual(profile.schedulesByDate["2026-12-15"].activities,[task]);
 const exported=buildNormalizedWorkspaceExport({profiles:[profile]});
 assert.equal(exported.activities.find(a=>a.id==="a").plannedStartTime,"08:05");
 assert.equal(task.completed,true);
});

import {useScheduleActivityActions} from "../src/hooks/useScheduleActivityActions.js";
test("appending a reusable routine retains prior activity identities and completion",async()=>{
 const original=Object.freeze({id:"old",label:"Earlier task",completed:true,steps:[]});
 let activities=[original],selected=null;
 const actions=useScheduleActivityActions({selectedProfile:{id:"p"},activities,scheduleDate:"2026-12-15",updateSelectedProfileActivities:fn=>activities=fn(activities),setSelectedActivityId:id=>selected=id,clearPortableStatuses:()=>{},setAnnouncement:()=>{}});
 await actions.handleApplyDailyTemplate({label:"Morning",tasks:["Brush teeth","Make a snack"],appendToSchedule:true});
 assert.equal(activities.length,3);
 assert.equal(activities[0],original);
 assert.ok(activities.slice(1).every(a=>!a.completed&&a.steps.every(s=>!s.completed)));
 assert.equal(selected,activities[1].id);
 await actions.handleApplyDailyTemplate({label:"Evening",tasks:["Brush teeth"]});
 assert.equal(activities.length,1);
 assert.equal(original.completed,true);
});

test("arbitrary task text cannot resolve inherited object keys as authored templates",async()=>{
 for(const task of ["constructor","__proto__","toString","hasOwnProperty"]){
  const preview=previewTaskSteps(task),activity=await generateActivityFromTask(task);
  assert.equal(preview.kind,"fallback");assert.equal(preview.steps.length,4);
  assert.deepEqual(activity.steps.map(step=>step.label),preview.steps.map(step=>step.label));
 }
});
test("new everyday tasks produce five incomplete illustrated steps",async()=>{
 for(const task of ["get ready for an appointment","get ready for bed","prepare a cold drink","check my calendar"]){
  const preview=previewTaskSteps(task),activity=await generateActivityFromTask(task);
  assert.equal(preview.kind,"template");assert.equal(preview.steps.length,5);
  assert.deepEqual(activity.steps.map(step=>step.label),preview.steps.map(step=>step.label));
  assert.ok(activity.steps.every(step=>!step.completed&&step.visual?.value));
 }
});

import {memberPhraseContinuations} from "../src/utils/memberExperience.js";
test("contextual suggestions preserve the configured spoken phrase instead of creating unrelated fragments",()=>{
 const items=Object.freeze([{id:"a",label:"Bathroom",category:"needs",phraseText:"I need the bathroom"},{id:"b",label:"Hungry",category:"needs",phraseText:"I am hungry"},{id:"c",label:"Break",category:"regulation",phraseText:"I need a break"},{id:"d",label:"Water",category:"needs"}].map(Object.freeze));
 assert.deepEqual(memberPhraseContinuations(items,"I need").map(x=>[x.id,x.continuation]),[["a","the bathroom"],["c","a break"],["d","Water"]]);
 assert.equal(memberPhraseContinuations(items,"I need",1).length,1);
 assert.deepEqual(memberPhraseContinuations(items,"unrelated"),[]);
 assert.equal(items[0].continuation,undefined);
});

test("compatible AAC phrase endings remain reachable behind many incompatible words",()=>{
 const rows=Object.freeze(Array.from({length:12},(_,i)=>({id:"bad"+i,label:"Bad "+i,category:"needs",phraseText:"I am tired "+i})).concat([{id:"good",label:"Break",category:"regulation",phraseText:"I need a break"},{id:"other",label:"Quiet",category:"regulation",phraseText:"I need quiet"}]).map(Object.freeze));
 assert.deepEqual(memberPhraseContinuations(rows,"I need").map(x=>x.continuation),["a break","quiet"]);
 assert.equal(memberPhraseContinuations(rows,"I need",1).length,1);
 assert.deepEqual(memberPhraseContinuations(rows,"I feel"),[]);
 assert.ok(rows.every(x=>x.continuation===undefined));
});

import {aacSwitchAction} from "../src/utils/memberExperience.js";
test("opt-in switch keys act only on focused target and ignore repeats, modifiers and tab",()=>{
 const target={};
 for(const [key,extra,expected] of [["ArrowRight",{},"next"],["ArrowLeft",{},"previous"],["Enter",{},"select"],[" ",{},"select"],["Tab",{},null],["a",{},null],["Enter",{repeat:true},null],["Enter",{target:{}},null],["ArrowRight",{ctrlKey:true},null],["Enter",{shiftKey:true},null],["Enter",{metaKey:true},null],["Enter",{altKey:true},null]])assert.equal(aacSwitchAction({key,target,currentTarget:target,...extra}),expected);
});
test("explicit edited task keeps matching illustrations when reordered, without changing existing generation",async()=>{
 const task="make a snack",preview=previewTaskSteps(task);
 const labels=[...preview.steps].reverse().map(s=>s.label);
 const generated=await generateActivityFromTask(task,{customSteps:labels,preserveSuggestedVisuals:true});
 assert.deepEqual(generated.steps.map(s=>s.label),labels);
 assert.deepEqual(generated.steps.map(s=>s.visual.value),[...preview.steps].reverse().map(s=>s.emoji));
 assert.ok(generated.steps.every(s=>!s.completed));
 const ordinary=await generateActivityFromTask(task,{customSteps:labels});
 assert.equal(ordinary.steps.at(-1).visual.value,"✅");
});

test("reminder windows are optional projections and preserve schedule order",()=>{
 const rows=Object.freeze([["a","08:15"],["b","08:00"],["c","08:10"],["d","08:05"],["e","07:59"]].map(([id,plannedStartTime])=>Object.freeze({id,label:id,plannedStartTime})));
 const now=new Date(2026,11,15,8,0);
 for(const [lead,expected] of [[0,["b"]],[5,["b","d"]],[10,["b","c","d"]],[15,["a","b","c","d"]]])assert.deepEqual(scheduledReminderRows(rows,"2026-12-15",now,lead).map(r=>r.id),expected);
 assert.deepEqual(scheduledReminderRows(rows,"2026-12-14",now,15),[]);
 assert.deepEqual(rows.map(r=>r.id),["a","b","c","d","e"]);
});

test("new social, organization and household tasks match their illustrated previews",async()=>{
 for(const task of ["get ready for a visitor","organize my bag","prepare for a leisure activity","sort recycling"]){
  const p=previewTaskSteps(task),a=await generateActivityFromTask(task);
  assert.equal(p.kind,"template");assert.equal(p.steps.length,5);
  assert.deepEqual(a.steps.map(s=>s.label),p.steps.map(s=>s.label));
  assert.ok(a.steps.every(s=>!s.completed&&s.visual?.value));
 }
});

import {memberActivityTimerMinutes} from "../src/utils/activityHelpers.js";
test("new member activity timer accepts only bounded whole minutes",()=>{
 for(const [input,expected] of [[1,1],["5",5],[" 30 ",30],[120,120],[0,0],["",0],[-1,0],[121,0],[1.5,0],["1e2",0],[true,0],[null,0],[Infinity,0],["5.0",0]])assert.equal(memberActivityTimerMinutes(input),expected);
});

import {memberTimedStepDrafts} from "../src/utils/activityHelpers.js";
test("step timers stay paired with authored nonblank rows including duplicate labels",()=>{
 for(const [labels,timers,expected] of [[["A","","B"],[3,50,5],[{label:"A",timerMinutes:3},{label:"B",timerMinutes:5}]],[[" X ","X"],[2,10],[{label:"X",timerMinutes:2},{label:"X",timerMinutes:10}]],[["A","B"],[121,"2"],[{label:"A",timerMinutes:0},{label:"B",timerMinutes:2}]],[["A"],null,[{label:"A",timerMinutes:0}]],[null,[5],[]]])assert.deepEqual(memberTimedStepDrafts(labels,timers),expected);
});

test("fixed AAC order retains familiar positions when favorite flags change",()=>{
 const rows=Object.freeze([{id:"a",category:"core"},{id:"b",category:"core",isFavorite:true},{id:"c",category:"core"},{id:"d",category:"needs",isFavorite:true}].map(Object.freeze));
 assert.deepEqual(memberBoardChoices(rows,"core",false,true).map(x=>x.id),["a","b","c"]);
 assert.deepEqual(memberBoardChoices(rows,"core").map(x=>x.id),["b","a","c"]);
 assert.deepEqual(memberBoardChoices(rows,"all",true,true).map(x=>x.id),["b","d"]);
 assert.deepEqual(memberBoardChoices(rows.map(x=>({...x,isFavorite:x.id==="c"})),"core",false,true).map(x=>x.id),["a","b","c"]);
 assert.deepEqual(rows.map(x=>x.id),["a","b","c","d"]);
});

import {memberBoardCategories} from "../src/utils/memberExperience.js";
test("configured AAC categories remain reachable with single and unfamiliar categories",()=>{
 const definitions=[{id:"core",label:"Core"},{id:"needs",label:"Needs"}];
 for(const [items,ids] of [[[{category:"core"},{category:"custom-x"}],["core","custom-x"]],[[{category:"custom-x"}],["custom-x"]],[[{}],["custom"]],[[],[]],[[{category:"needs"},{category:"core"},{category:"needs"}],["core","needs"]]]){
  Object.freeze(items);
  assert.deepEqual(memberBoardCategories(items,definitions).map(x=>x.id),ids);
  for(const id of ids)assert.ok(memberBoardChoices(items,id,false,true).length);
 }
});

import {suggestedTaskNames} from "../src/services/taskGenerator.js";
test("local task suggestions require deliberate selection and include familiar aliases",()=>{
 for(const [query,expected] of [["charge my aac","prepare my communication device"],["pick my clo","choose my clothes"],["shopping","get ready for a shopping trip"],["put things","put my belongings away"]])assert.ok(suggestedTaskNames(query).some(x=>x.taskText===expected));
 assert.deepEqual(suggestedTaskNames(""),[]);
 assert.deepEqual(suggestedTaskNames("constructor"),[]);
 assert.deepEqual(suggestedTaskNames("my",0),[]);
 assert.ok(suggestedTaskNames("my",1).length<=1);
 assert.equal(previewTaskSteps("pick my clo").kind,"fallback");
});
test("four new routines and their aliases preserve exact illustrated preview order",async()=>{
 for(const name of ["prepare my communication device","choose my clothes","get ready for a shopping trip","put my belongings away","charge my aac device","pick my clothes","prepare for shopping","put things away"]){
  const preview=previewTaskSteps(name),activity=await generateActivityFromTask(name);
  assert.equal(preview.kind,"template");assert.equal(preview.steps.length,5);
  assert.deepEqual(activity.steps.map(s=>s.label),preview.steps.map(s=>s.label));
  assert.ok(activity.steps.every(s=>!s.completed&&s.visual?.value));
 }
});

import {memberStarterTasks} from "../src/services/taskGenerator.js";
import {memberEssentialChoices} from "../src/utils/memberExperience.js";
test("picture-first starters resolve to authored tasks and honor reduced choices",()=>{
 const rows=memberStarterTasks();
 assert.equal(rows.length,6);
 for(const row of rows){assert.equal(previewTaskSteps(row.taskText).kind,"template");assert.ok(row.emoji);}
 assert.deepEqual(memberStarterTasks(true),rows.slice(0,2));
});
test("essential shortcuts preserve exact configured phrases and personalized visuals",()=>{
 const rows=Object.freeze([{id:"a",label:"No",phraseText:"I want apples"},{id:"b",phraseText:"I need a break",visual:{type:"image",value:"test"}},{id:"c",phraseText:" YES "},{id:"d",phraseText:"help"},{id:"e",phraseText:"no"},{id:"f",phraseText:"stop"},{id:"g",phraseText:"all done"}].map(Object.freeze));
 assert.deepEqual(memberEssentialChoices(rows).map(x=>x.id),["d","e","c","f","b","g"]);
 assert.deepEqual(memberEssentialChoices(rows,true).map(x=>x.id),["d","e"]);
 assert.deepEqual(memberEssentialChoices([]),[]);
 assert.deepEqual(memberEssentialChoices(null),[]);
 assert.deepEqual(memberEssentialChoices([{label:"Help",phraseText:"Different"}]),[]);
 assert.equal(memberEssentialChoices(rows)[4],rows[1]);
});

test("additional preparation routines match their illustrated previews",async()=>{
 for(const task of ["prepare for a phone call","prepare my workspace","get ready for a break","prepare for a library visit"]){
  const p=previewTaskSteps(task),a=await generateActivityFromTask(task);
  assert.equal(p.kind,"template");assert.equal(p.steps.length,5);
  assert.deepEqual(a.steps.map(s=>s.label),p.steps.map(s=>s.label));
  assert.ok(a.steps.every(s=>!s.completed&&s.visual?.value));
 }
});

import {memberStepIndexAfterRemoval} from "../src/utils/activityHelpers.js";
test("removing a draft step preserves the selected surviving row or selects its successor",()=>{
 for(let length=2;length<=8;length++){
  const rows=Array.from({length},(_,i)=>"step-"+i);
  for(let selected=0;selected<length;selected++)for(let removed=0;removed<length;removed++){
   const remaining=rows.filter((_,i)=>i!==removed);
   const expected=selected===removed?rows[selected+1]??rows[selected-1]:rows[selected];
   assert.equal(remaining[memberStepIndexAfterRemoval(selected,removed,length)],expected);
  }
 }
 assert.equal(memberStepIndexAfterRemoval(0,0,1),0);
 assert.equal(memberStepIndexAfterRemoval(2,-1,4),2);
});
