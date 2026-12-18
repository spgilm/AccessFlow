import test from 'node:test';
import assert from 'node:assert/strict';
import {initialSnackPractice,snackPracticeAction,snackPracticeLabel,snackPracticeSteps} from '../src/utils/snackPractice.js';
import {updateMemberAccessPreference} from '../src/utils/memberAccessPreferences.js';

test('snack choices remain reversible, local and optional',()=>{
 const initial=initialSnackPractice();
 let state=snackPracticeAction(initial,{type:'choose',id:'apple'});
 assert.equal(snackPracticeLabel('food',state.food),'Apple');
 assert.deepEqual(initial,{step:0,food:null,drink:null});
 state=snackPracticeAction(state,{type:'next'});
 assert.equal(state.drink,null);
 state=snackPracticeAction(state,{type:'choose',id:'water'});
 state=snackPracticeAction(state,{type:'next'});
 assert.deepEqual(state,{step:2,food:'apple',drink:'water'});
 state=snackPracticeAction(snackPracticeAction(state,{type:'back'}),{type:'back'});
 state=snackPracticeAction(state,{type:'choose',id:'bread'});
 assert.equal(state.drink,'water');
 assert.equal(snackPracticeLabel('food',state.food),'Bread');
 assert.deepEqual(snackPracticeAction(state,{type:'reset'}),initial);
});
test('skipping, bounds and invalid choices never invent selections',()=>{
 let state=initialSnackPractice();
 assert.equal(snackPracticeAction(state,{type:'choose',id:'water'}),state);
 state=snackPracticeAction(snackPracticeAction(state,{type:'next'}),{type:'next'});
 assert.equal(snackPracticeAction(state,{type:'next'}).step,2);
 assert.equal(snackPracticeLabel('food',state.food),'Not chosen');
 assert.equal(snackPracticeLabel('drink','unknown'),'Not chosen');
 assert.equal(snackPracticeSteps.length,2);
});
test('member step preferences are profile-scoped boolean changes only',()=>{
 const original=[{id:'a',displaySettings:{showHelpTab:false}},{id:'b',displaySettings:{singleStepByDefault:false}}];
 const enabled=updateMemberAccessPreference(original,'a','singleStepByDefault',true);
 const spoken=updateMemberAccessPreference(enabled,'a','showSpokenStepInstructions',true);
 assert.equal(spoken[0].displaySettings.showHelpTab,false);
 assert.equal(spoken[1],original[1]);
 assert.equal(updateMemberAccessPreference(spoken,'a','singleStepByDefault','true'),spoken);
 assert.equal(updateMemberAccessPreference(spoken,'a','showSpokenStepInstructions',null),spoken);
 assert.equal(updateMemberAccessPreference(spoken,'a','singleStepByDefault',false)[0].displaySettings.singleStepByDefault,false);
});
test("snack skip clears an earlier choice and reselecting toggles it off without changing another step",()=>{
 let state=snackPracticeAction(initialSnackPractice(),{type:"choose",id:"apple"});
 state=snackPracticeAction(state,{type:"choose",id:"apple"});
 assert.equal(state.food,null);
 state=snackPracticeAction(state,{type:"choose",id:"bread"});
 state=snackPracticeAction(state,{type:"next"});
 state=snackPracticeAction(state,{type:"choose",id:"water"});
 state=snackPracticeAction(state,{type:"skip"});
 assert.deepEqual(state,{step:2,food:"bread",drink:null});
 assert.equal(snackPracticeAction(state,{type:"skip"}),state);
});
