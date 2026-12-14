import test from "node:test";
import assert from "node:assert/strict";
import {memberReadingPreferences} from "../src/utils/memberReadingPreferences.js";
import {getDisplaySettings} from "../src/data/displaySettings.js";
test("legacy profiles retain standard reading presentation",()=>assert.deepEqual(memberReadingPreferences(getDisplaySettings({})),{textSize:"standard",density:"standard"}));
test("larger text and generous spacing are separate profile options",()=>{assert.deepEqual(memberReadingPreferences(getDisplaySettings({displaySettings:{memberLargeText:true}})),{textSize:"large",density:"standard"});assert.deepEqual(memberReadingPreferences({memberSpaciousLayout:true}),{textSize:"standard",density:"spacious"});});
test("reading preferences are strict opt-ins without mutation",()=>{const settings=Object.freeze({memberLargeText:true,memberSpaciousLayout:true});assert.deepEqual(memberReadingPreferences(settings),{textSize:"large",density:"spacious"});assert.deepEqual(memberReadingPreferences({memberLargeText:"true",memberSpaciousLayout:1}),{textSize:"standard",density:"standard"});});
