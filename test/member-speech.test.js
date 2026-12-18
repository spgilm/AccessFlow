import test from "node:test";
import assert from "node:assert/strict";
import {createSpeechController} from "../src/utils/memberSpeech.js";

function fixture(){
 const spoken=[],events=[];
 const engine={cancel(){events.push("cancel");spoken.at(-1)?.onerror?.();},speak(utterance){spoken.push(utterance);}};
 class Utterance{constructor(text){this.text=text;}}
 return {spoken,events,api:createSpeechController(()=>({engine,Utterance}))};
}
test("replaced step owner cannot cancel newer AAC speech or publish a stale completion",()=>{
 const {spoken,events,api}=fixture(),step=Symbol(),aac=Symbol(),statuses=[];
 assert.equal(api.speak(step,"Choose a book",{onStatus:s=>statuses.push("step:"+s)}),true);
 assert.equal(api.speak(aac,"I need help",{onStatus:s=>statuses.push("aac:"+s)}),true);
 assert.deepEqual(events,["cancel"]);
 assert.deepEqual(statuses,["step:reading","step:interrupted","aac:reading"]);
 assert.equal(api.stop(step),false);
 spoken[0].onend();
 assert.deepEqual(events,["cancel"]);
 spoken[1].onend();
 assert.equal(statuses.at(-1),"aac:finished");
 assert.equal(api.stop(aac),false);
});
test("explicit owner stop suppresses native cancel callbacks and late events",()=>{
 const {spoken,events,api}=fixture(),owner=Symbol(),statuses=[];
 api.speak(owner,"One step",{onStatus:s=>statuses.push(s)});
 assert.equal(api.stop(owner),true);
 spoken[0].onend();spoken[0].onerror();
 assert.deepEqual(events,["cancel"]);
 assert.deepEqual(statuses,["reading"]);
 assert.equal(api.stop(owner),false);
});
test("speech unavailable or engine exceptions do not throw or create a lingering owner",()=>{
 assert.equal(createSpeechController(()=>null).speak(Symbol(),"test"),false);
 class Utterance{}
 const owner=Symbol(),statuses=[];
 const api=createSpeechController(()=>({engine:{speak(){throw Error("Unavailable")},cancel(){}},Utterance}));
 assert.equal(api.speak(owner,"test",{onStatus:s=>statuses.push(s)}),false);
 assert.equal(api.stop(owner),false);
 assert.deepEqual(statuses,["reading","error"]);
});
