import test from "node:test";
import assert from "node:assert/strict";
import {memberStepPreferences,stepSpeechText} from "../src/utils/memberStepView.js";
import {getDisplaySettings} from "../src/data/displaySettings.js";
test("legacy profiles default to one step at a time and no spoken controls",()=>assert.deepEqual(memberStepPreferences(getDisplaySettings({})),{single:true,speech:false}));
test("individual preferences are independent and strict opt-ins",()=>{assert.deepEqual(memberStepPreferences(getDisplaySettings({displaySettings:{singleStepByDefault:true}})),{single:true,speech:false});assert.deepEqual(memberStepPreferences({singleStepByDefault:"true",showSpokenStepInstructions:true}),{single:false,speech:true});});
test("speech text is only the selected step label",()=>{assert.equal(stepSpeechText({label:"  Read book ",promptLevel:"private",id:"secret"}),"Read book");assert.equal(stepSpeechText(null),"");});
