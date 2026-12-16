import test from "node:test";
import assert from "node:assert/strict";
import {memberDailyFocus,memberFocusRoutes,memberRouteSymbols} from "../src/utils/memberDailyFocus.js";
import {resolveStudentTabs,shouldShowText,shouldShowVisuals} from "../src/data/displaySettings.js";
test("daily focus shows first two unfinished activities without changing original order or completion",()=>{
 const rows=[{id:"a",completed:true},{id:"b",completed:false},{id:"c",completed:true},{id:"d",completed:false}];
 const before=JSON.stringify(rows),focus=memberDailyFocus(rows);
 assert.equal(focus.current,rows[1]);assert.equal(focus.next,rows[3]);assert.equal(focus.status,"ready");
 assert.equal(JSON.stringify(rows),before);
});
test("empty and completed schedules never present a completed activity as current",()=>{
 assert.deepEqual(memberDailyFocus([]),{current:null,next:null,status:"empty"});
 assert.deepEqual(memberDailyFocus([{id:"a",completed:true}]),{current:null,next:null,status:"done"});
 assert.deepEqual(memberDailyFocus([{id:"a",completed:false}]),{current:{id:"a",completed:false},next:null,status:"ready"});
});
test("member shortcuts respect custom routes, board-only and first-then-only access",()=>{
 assert.deepEqual(memberFocusRoutes(resolveStudentTabs({studentNavigationPreset:"simple"})),{help:true,talk:false,calm:true});
 assert.deepEqual(memberFocusRoutes(resolveStudentTabs({studentModeLayout:"boardOnly"})),{help:false,talk:true,calm:false});
 assert.deepEqual(memberFocusRoutes(resolveStudentTabs({studentModeLayout:"firstThenOnly"})),{help:false,talk:false,calm:false});
 assert.deepEqual(memberFocusRoutes([]),{help:false,talk:false,calm:false});
 assert.ok(Object.values(memberRouteSymbols).every(Boolean));
 assert.equal(shouldShowText({visualPreference:"labelsOnly",showWords:false,textDisplay:"iconsOnly"}),true);
 assert.equal(shouldShowVisuals({visualPreference:"labelsOnly",showWords:false,textDisplay:"iconsOnly"}),false);
});

import {dailyFocusInstruction} from "../src/utils/memberDailyFocus.js";
test("daily focus instruction is read-only and respects all five-step completion combinations",()=>{
 for(let mask=0;mask<32;mask++){
  const steps=Object.freeze(Array.from({length:5},(_,i)=>Object.freeze({id:String(i),label:"Step "+(i+1),completed:Boolean(mask&(1<<i))})));
  const activity=Object.freeze({steps,completed:false});
  const first=steps.findIndex(s=>!s.completed);
  assert.deepEqual(dailyFocusInstruction(activity),first<0?null:{label:steps[first].label,number:first+1,total:5});
  assert.equal(dailyFocusInstruction({...activity,completed:true}),null);
 }
 for(const value of [null,{}, {steps:[{label:"  ",completed:false}]}])assert.equal(dailyFocusInstruction(value),null);
});
