import test from "node:test";
import assert from "node:assert/strict";
import {decisionAlternatives,decisionAlternativeEvent} from "../src/utils/decisionPreferences.js";
import {getAacExpansionSettings} from "../src/data/aacExpansion.js";

test("decision alternatives provide refusal and deferral independently of activity choices",()=>{
 const list=decisionAlternatives();
 assert.deepEqual(list.map(item=>item.id),["none","later","stop"]);
 list[0].label="Changed";
 assert.equal(decisionAlternatives()[0].label,"None of these");
 assert.equal(decisionAlternativeEvent("unknown"),null);
 assert.deepEqual(decisionAlternativeEvent("stop"),{type:"decision-choice",label:"Decision preference: I don't want to choose",activityId:null,activityLabel:null});
 assert.equal(decisionAlternativeEvent("later").label,"Decision preference: I need more time");
});
test("expanded default AAC needs do not replace individualized vocabulary",()=>{
 const defaults=getAacExpansionSettings({}).quickPhrases;
 assert.ok(defaults.some(item=>item.id==="something-hurts"));
 assert.ok(defaults.some(item=>item.id==="i-need-bathroom"));
 assert.ok(defaults.some(item=>item.id==="i-need-water"));
 assert.equal(new Set(defaults.map(item=>item.id)).size,defaults.length);
 const custom=[{id:"custom",label:"My own words"}];
 assert.equal(getAacExpansionSettings({aacExpansionSettings:{quickPhrases:custom}}).quickPhrases,custom);
 assert.deepEqual(getAacExpansionSettings({aacExpansionSettings:{quickPhrases:[]}}).quickPhrases,[]);
});
