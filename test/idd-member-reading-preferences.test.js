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
