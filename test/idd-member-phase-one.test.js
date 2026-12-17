import test from "node:test";
import assert from "node:assert/strict";
import {aacMessageText,commitAacMessage} from "../src/utils/aacMessage.js";
import {updateMemberAccessPreference} from "../src/utils/memberAccessPreferences.js";
import {recoverMemberActionFocus} from "../src/utils/memberActionFocus.js";

test("AAC composition, clear and undo never emit a record until explicit Say",()=>{
 const events=[],spoken=[];
 const parts=Object.freeze([{label:"I need"},{label:"Help",phraseText:"help"},{label:"No"}]);
 const speak=value=>spoken.push(value),record=value=>events.push(value);
 assert.equal(aacMessageText(parts),"I need help No");
 assert.equal(aacMessageText(parts.slice(0,-1)),"I need help");
 assert.equal(aacMessageText([]),"");
 assert.deepEqual(events,[]);assert.deepEqual(spoken,[]);
 assert.equal(commitAacMessage([],speak,record),false);
 assert.equal(commitAacMessage([{label:"  "}],speak,record),false);
 assert.equal(commitAacMessage(parts.slice(0,-1),speak,record),true);
 assert.deepEqual(spoken,["I need help"]);
 assert.deepEqual(events,[{type:"board-message",label:"I need help",activityId:null,activityLabel:null}]);
 assert.equal(parts.length,3);
});

test("member text size and spacing remain profile-local and non-documentary",()=>{
 const existing=Object.freeze([{id:"historical-board-select",type:"board-select-core"}]);
 const other=Object.freeze({id:"b",displaySettings:{memberLargeText:true}});
 const initial=Object.freeze([Object.freeze({id:"a",supportEvents:existing,displaySettings:Object.freeze({touchSize:"extraLarge",reduceMotion:true})}),other]);
 let next=updateMemberAccessPreference(initial,"a","memberLargeText",true);
 next=updateMemberAccessPreference(next,"a","memberSpaciousLayout",true);
 assert.equal(next[0].displaySettings.memberLargeText,true);
 assert.equal(next[0].displaySettings.memberSpaciousLayout,true);
 assert.equal(next[0].displaySettings.reduceMotion,true);
 assert.equal(next[0].displaySettings.touchSize,"extraLarge");
 assert.equal(next[0].supportEvents,existing);
 assert.equal(next[1],other);
 assert.equal(updateMemberAccessPreference(next,"a","memberLargeText","true"),next);
 assert.equal(updateMemberAccessPreference(next,"a","showHelpTab",false),next);
 assert.equal(updateMemberAccessPreference(next,"a","memberLargeText",true),next);
 const reverted=updateMemberAccessPreference(next,"a","memberLargeText",false);
 assert.equal(reverted[0].displaySettings.memberLargeText,false);
 assert.equal(reverted[0].supportEvents,existing);
});

function focusFixture(){
 const frames=[],doc={body:{},documentElement:{}},scope={isConnected:true};
 doc.defaultView={requestAnimationFrame:fn=>frames.push(fn),getComputedStyle:()=>({visibility:"visible"})};
 const control=(preferred=false)=>({
   ownerDocument:doc,disabled:false,isConnected:true,
   getAttribute:()=>null,getClientRects:()=>[{}],hasAttribute:()=>preferred,
   closest:selector=>selector==="button"?null:scope,
   focus(){doc.activeElement=this;}
 });
 const button=control(),first=control(),target=control(true);
 scope.querySelectorAll=()=>[button,first,target];
 doc.activeElement=button;
 return {button,first,target,doc,scope,frames,activate(){recoverMemberActionFocus({target:{closest:()=>button}});},flush(){frames.splice(0).forEach(fn=>fn());}};
}

test("disappearing focused action recovers to the explicit replacement",()=>{
 const f=focusFixture();f.activate();f.button.isConnected=false;f.doc.activeElement=f.doc.body;f.flush();
 assert.equal(f.doc.activeElement,f.target);
});
test("disabled action recovers without selecting another control",()=>{
 const f=focusFixture();f.activate();f.button.disabled=true;f.flush();
 assert.equal(f.doc.activeElement,f.target);
});
test("retained, unfocused and intentionally moved focus is not stolen",()=>{
 const f=focusFixture();f.activate();f.flush();assert.equal(f.doc.activeElement,f.button);
 f.doc.activeElement=f.first;f.activate();assert.equal(f.frames.length,0);
 f.doc.activeElement=f.button;f.activate();f.button.isConnected=false;f.doc.activeElement=f.first;f.flush();
 assert.equal(f.doc.activeElement,f.first);
});
test("focus does not enter a departed world or disconnected route",()=>{
 const f=focusFixture();f.activate();f.scope.isConnected=false;f.button.isConnected=false;f.doc.activeElement=f.doc.body;f.flush();
 assert.equal(f.doc.activeElement,f.doc.body);
});

test("communication history counts intentional AAC messages, not old draft selections",async()=>{
 const {buildCommunicationHistorySummary}=await import("../src/utils/communicationHistory.js");
 const history=Object.freeze([
   Object.freeze({type:"board-select-core",label:"no",date:"2026-12-16"}),
   Object.freeze({type:"board-message",label:"I need help",date:"2026-12-16"}),
 ]);
 const summary=buildCommunicationHistorySummary(history);
 assert.equal(summary.total,1);
 assert.equal(summary.recent[0].type,"board-message");
 assert.equal(history.length,2);
});
