import test from "node:test";
import assert from "node:assert/strict";
import {memberReadingPreferences} from "../src/utils/memberReadingPreferences.js";
import {getDisplaySettings} from "../src/data/displaySettings.js";
test("legacy profiles retain standard reading presentation",()=>assert.deepEqual(memberReadingPreferences(getDisplaySettings({})),{textSize:"standard",density:"standard"}));
test("larger text and generous spacing are separate profile options",()=>{assert.deepEqual(memberReadingPreferences(getDisplaySettings({displaySettings:{memberLargeText:true}})),{textSize:"large",density:"standard"});assert.deepEqual(memberReadingPreferences({memberSpaciousLayout:true}),{textSize:"standard",density:"spacious"});});
test("reading preferences are strict opt-ins without mutation",()=>{const settings=Object.freeze({memberLargeText:true,memberSpaciousLayout:true});assert.deepEqual(memberReadingPreferences(settings),{textSize:"large",density:"spacious"});assert.deepEqual(memberReadingPreferences({memberLargeText:"true",memberSpaciousLayout:1}),{textSize:"standard",density:"standard"});});

import {resolveSpeechVoice} from "../src/utils/readAloudHelpers.js";
test("speech uses a local matching voice when available",()=>{
 const online={lang:"en-US",localService:false,default:true},local={lang:"en-GB",localService:true};
 assert.deepEqual(resolveSpeechVoice([online,local]),{kind:"local",voice:local});
 assert.deepEqual(resolveSpeechVoice([online,local],true),{kind:"local",voice:local});
});
test("mobile speech supports explicit default fallback even when voices enumerate late",()=>{
 assert.deepEqual(resolveSpeechVoice([]),{kind:"loading",voice:null});
 assert.deepEqual(resolveSpeechVoice([],true),{kind:"system",voice:null});
 const online={lang:"en-US",localService:false,default:true};
 assert.equal(resolveSpeechVoice([online]).kind,"no-local");
 assert.deepEqual(resolveSpeechVoice([online],true),{kind:"system",voice:online});
 assert.equal(resolveSpeechVoice([{lang:"fr-FR",localService:true}]).kind,"no-local");
});

import {startExplicitSpeech} from "../src/utils/readAloudHelpers.js";
test("explicit speech works synchronously with local and opt-in system voices and delayed voice lists",()=>{
 class MockUtterance{constructor(text){this.text=text;}}
 for(const [voices,allow,expected] of [[[],false,"loading"],[[],true,"system"],[[{lang:"en-US",localService:true}],false,"local"],[[{lang:"en-US",localService:false}],false,"no-local"]]){
  let owned=null;const calls=[];
  const engine={paused:true,getVoices:()=>voices,resume:()=>calls.push("resume"),speak:u=>{assert.equal(u,owned);calls.push("speak");}};
  const result=startExplicitSpeech({engine,Utterance:MockUtterance,text:"Test",allowSystem:allow,onOwned:u=>{owned=u;}});
  assert.equal(result.kind,expected);
  if(result.utterance){assert.deepEqual(calls,["resume","speak"]);assert.equal(result.utterance.volume,1);}else assert.deepEqual(calls,[]);
 }
 assert.equal(startExplicitSpeech({engine:null,Utterance:MockUtterance,text:"Test"}).kind,"unavailable");
 assert.equal(startExplicitSpeech({engine:{getVoices:()=>[],speak:()=>{throw Error("blocked");}},Utterance:MockUtterance,text:"Test",allowSystem:true}).kind,"error");
});

test("browser default can bypass a listed but malfunctioning local voice only by explicit permission",()=>{
 class MockUtterance{constructor(text){this.text=text;}}
 const local={lang:"en-US",localService:true},remote={lang:"en-US",localService:false};
 for(const [allowSystem,forceDefault,expected] of [[false,false,local],[false,true,local],[true,false,local],[true,true,undefined]]){
  let spoken;const result=startExplicitSpeech({engine:{getVoices:()=>[local,remote],speak:u=>spoken=u},Utterance:MockUtterance,text:"Test",allowSystem,forceDefault});
  assert.equal(spoken.voice,expected);
  assert.equal(result.kind,allowSystem&&forceDefault?"system":"local");
 }
});

import {createDiagnosticTone} from "../src/utils/readAloudHelpers.js";
test("speaker diagnostic is a short self-contained PCM WAV with silent edges",()=>{
 const url=createDiagnosticTone();
 assert.ok(url.startsWith("data:audio/wav;base64,"));
 const bytes=Buffer.from(url.split(",")[1],"base64");
 assert.equal(bytes.toString("ascii",0,4),"RIFF");
 assert.equal(bytes.toString("ascii",8,12),"WAVE");
 assert.equal(bytes.readUInt32LE(4),bytes.length-8);
 assert.equal(bytes.readUInt32LE(24),8000);
 assert.equal(bytes.readUInt32LE(40),4800);
 assert.equal(bytes.readInt16LE(44),0);
 assert.equal(bytes.readInt16LE(bytes.length-2),0);
});

import {createMemberAudioCoordinator} from "../src/utils/readAloudHelpers.js";
test("exclusive member audio preempts previous owners and ignores stale cleanup",()=>{
 const a={},b={},events=[],coordinator=createMemberAudioCoordinator();
 assert.equal(coordinator.claim(a,()=>{events.push("a");coordinator.release(a)}),true);
 assert.equal(coordinator.claim(b,()=>events.push("b")),true);
 assert.deepEqual(events,["a"]);
 assert.equal(coordinator.release(a),false);
 assert.equal(coordinator.release(b),true);
 coordinator.stop();assert.deepEqual(events,["a"]);
 coordinator.claim(b,()=>events.push("b"));coordinator.stop();
 assert.deepEqual(events,["a","b"]);
 coordinator.stop();assert.equal(events.length,2);
 assert.equal(coordinator.claim(null,()=>{}),false);
});

test("audio activity state cannot be cleared by a non-owner",()=>{
 const coordinator=createMemberAudioCoordinator(),owner={};
 assert.equal(coordinator.isActive(),false);
 assert.equal(coordinator.claim(owner,()=>{}),true);
 assert.equal(coordinator.isActive(),true);
 assert.equal(coordinator.release({}),false);
 assert.equal(coordinator.isActive(),true);
 assert.equal(coordinator.release(owner),true);
 assert.equal(coordinator.isActive(),false);
});
