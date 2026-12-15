import test from "node:test";
import assert from "node:assert/strict";
import {stepViewIndex,moveStepView} from "../src/utils/memberStepView.js";
const rows=Object.freeze([Object.freeze({id:"a",completed:true}),Object.freeze({id:"b",completed:false}),Object.freeze({id:"c",completed:false})]);
test("one-step view begins at first unfinished step and retains explicit selected identity",()=>{
 assert.equal(stepViewIndex(rows,null),1);assert.equal(stepViewIndex(rows,"a"),0);assert.equal(stepViewIndex(rows,"missing"),1);
});
test("step browsing is bounded and does not alter saved completion",()=>{
 const before=JSON.stringify(rows);assert.equal(moveStepView(rows,0,-1),"a");assert.equal(moveStepView(rows,1,1),"c");assert.equal(moveStepView(rows,2,1),"c");assert.equal(JSON.stringify(rows),before);
});
test("empty and completed activities have safe presentation fallbacks",()=>{
 assert.equal(stepViewIndex([],null),0);assert.equal(moveStepView([],0,1),null);assert.equal(stepViewIndex([{id:"a",completed:true}],null),0);
});

import {nextUnfinishedStep} from "../src/utils/memberStepView.js";
test("next unfinished step never changes checklist and handles every four-step state",()=>{
 for(let mask=0;mask<16;mask++){
  const rows=Object.freeze(Array.from({length:4},(_,i)=>Object.freeze({id:String(i),completed:Boolean(mask&(1<<i))})));
  for(let i=0;i<4;i++){
   const expected=rows[i].completed?null:[1,2,3].map(d=>rows[(i+d)%4]).find(r=>!r.completed)?.id??null;
   assert.equal(nextUnfinishedStep(rows,String(i)),expected);
  }
 }
 assert.equal(nextUnfinishedStep([],"unknown"),null);
});
