import test from "node:test";
import assert from "node:assert/strict";
import {canArmDwell,createDwellController,dwellDelay} from "../src/utils/dwellSelection.js";
import {updateMemberAccessPreference} from "../src/utils/memberAccessPreferences.js";
import {accommodationChoices} from "../src/data/accommodationChoices.js";
import {supportChoiceEvent} from "../src/utils/supportChoiceEvent.js";
test("dwell is opt-in, bounded and ignores touch or pressed pointers",()=>{
 for(const value of [undefined,null,"1000",5,Infinity])assert.equal(dwellDelay({switchDwellMs:value}),0);
 assert.equal(dwellDelay({switchDwellMs:2000}),2000);
 assert.equal(canArmDwell(1000,"mouse",0),true);
 assert.equal(canArmDwell(1000,"pen",0),true);
 assert.equal(canArmDwell(1000,"touch",0),false);
 assert.equal(canArmDwell(1000,"mouse",1),false);
 assert.equal(canArmDwell(0,"mouse",0),false);
});
test("dwell cancellation and rearming reject stale callbacks and fire once",()=>{
 let id=0;const tasks=new Map(),cancelled=[],hits=[];
 const controller=createDwellController(cb=>{tasks.set(++id,cb);return id;},key=>cancelled.push(key));
 controller.arm(1000,()=>hits.push("first"));
 controller.clear();tasks.get(1)();assert.deepEqual(hits,[]);
 controller.arm(2000,()=>hits.push("second"));
 controller.arm(3000,()=>hits.push("third"));
 tasks.get(2)();tasks.get(3)();tasks.get(3)();
 assert.deepEqual(hits,["third"]);assert.deepEqual(cancelled,[1,2]);
 controller.arm(0,()=>hits.push("disabled"));assert.equal(id,3);
});
test("dwell preference updates only the targeted profile without touching records",()=>{
 const history=Object.freeze([{id:"existing"}]);
 const profiles=[{id:"a",supportEvents:history},{id:"b"}];
 const next=updateMemberAccessPreference(profiles,"a","switchDwellMs",2000);
 assert.equal(dwellDelay(next[0].displaySettings),2000);assert.equal(next[1],profiles[1]);
 assert.equal(next[0].supportEvents,history);
 assert.equal(updateMemberAccessPreference(next,"a","switchDwellMs",1),next);
 assert.equal(dwellDelay(updateMemberAccessPreference(next,"a","switchDwellMs",0)[0].displaySettings),0);
});
test("new accommodation vocabulary emits only explicit existing event categories",()=>{
 assert.equal(accommodationChoices.length,4);
 assert.equal(new Set(accommodationChoices.map(x=>x.id)).size,4);
 for(const item of accommodationChoices)assert.deepEqual(supportChoiceEvent("communication-repair","Communication repair",item),{type:"communication-repair",label:"Communication repair: "+item.label,activityId:null,activityLabel:null});
});
