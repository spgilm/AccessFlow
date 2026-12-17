/** Regression coverage for session-only independent living plans. */
import test from "node:test";
import assert from "node:assert/strict";
import {practicePlans,initialPracticePlan,practicePlanAction,practicePlanChoice} from "../src/utils/practicePlans.js";

test("three distinct practice plans have bounded, meaningful choices",()=>{
  assert.deepEqual(practicePlans.map(p=>p.id),["appointment","shopping-plan","work-plan"]);
  for(const plan of practicePlans){
    assert.equal(plan.steps.length,2);
    assert.equal(new Set(plan.steps.map(s=>s.id)).size,2);
    for(const step of plan.steps){
      assert.equal(step.options.length,2);
      assert.equal(new Set(step.options.map(o=>o.id)).size,2);
      assert.ok(step.options.every(o=>o.art&&o.label));
    }
  }
});

test("all scenarios support back, replacement, deselection and review",()=>{
  for(const plan of practicePlans){
    const [first,second]=plan.steps;
    let state=initialPracticePlan();
    const act=(type,id)=>{state=practicePlanAction(plan,state,{type,id});};
    act("choose",first.options[0].id);
    assert.equal(practicePlanChoice(first,state),first.options[0]);
    act("next");act("choose",second.options[1].id);act("next");
    assert.equal(state.step,2);
    act("back");act("back");act("choose",first.options[1].id);
    assert.equal(practicePlanChoice(first,state),first.options[1]);
    act("choose",first.options[1].id);
    assert.equal(practicePlanChoice(first,state),null);
    assert.equal(practicePlanChoice(second,state),second.options[1]);
  }
});

test("skip clears a previous selection, not another step",()=>{
  for(const plan of practicePlans){
    const [first,second]=plan.steps;
    let state=initialPracticePlan();
    const act=(type,id)=>{state=practicePlanAction(plan,state,{type,id});};
    act("choose",first.options[0].id);act("next");act("choose",second.options[0].id);act("back");act("skip");
    assert.equal(practicePlanChoice(first,state),null);
    assert.equal(practicePlanChoice(second,state),second.options[0]);
    act("skip");
    assert.equal(practicePlanChoice(second,state),null);
    assert.equal(state.step,2);
  }
});

test("invalid actions and boundaries cannot introduce arbitrary content",()=>{
  for(const plan of practicePlans){
    const state=initialPracticePlan();
    assert.equal(practicePlanAction(plan,state,{type:"choose",id:"not an option"}),state);
    assert.equal(practicePlanAction(plan,state,{type:"back"}),state);
    assert.equal(practicePlanAction(plan,state,{type:"unknown"}),state);
    const end={...state,step:2};
    for(const type of ["next","skip","choose"])assert.equal(practicePlanAction(plan,end,{type,id:"ask"}),end);
  }
});

test("reset and fresh sessions never copy selections from prior sessions",()=>{
  const plan=practicePlans[0],initial=initialPracticePlan();
  const selected=practicePlanAction(plan,initial,{type:"choose",id:"calendar"});
  assert.deepEqual(initial,{step:0,choices:{}});
  const reset=practicePlanAction(plan,selected,{type:"reset"});
  assert.deepEqual(reset,initial);
  assert.notEqual(reset.choices,initial.choices);
  assert.equal(practicePlanChoice(plan.steps[0],initialPracticePlan()),null);
  assert.equal(practicePlanChoice(plan.steps[0],selected)?.id,"calendar");
});
