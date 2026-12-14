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
