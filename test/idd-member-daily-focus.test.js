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
