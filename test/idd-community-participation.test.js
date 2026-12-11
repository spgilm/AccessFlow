import test from "node:test";
import assert from "node:assert/strict";
import {socialPracticeScenario,socialPracticeFeedback,outingPreparationEvent} from "../src/utils/communityParticipation.js";
import {getLifeSkillsSettings} from "../src/data/lifeSkillsSettings.js";
test("fictional social rehearsal offers multiple valid boundaries without scores or record metadata",()=>{
 const scenario=socialPracticeScenario("space");
 assert.equal(scenario.responses.length,3);
 for(const response of scenario.responses){assert.equal(typeof socialPracticeFeedback("space",response.id),"string");assert.equal(response.score,undefined);assert.equal(response.type,undefined);}
 scenario.responses[0].label="Changed";
 assert.equal(socialPracticeScenario("space").responses[0].label,"No, thank you");
 assert.equal(socialPracticeFeedback("space","unknown"),null);
 assert.equal(socialPracticeScenario("constructor"),null);
});
test("outing preferences preserve task state and individually configured community vocabulary",()=>{
 const activity=Object.freeze({id:"trip",label:"Library visit",completed:false,steps:Object.freeze([])});
 assert.deepEqual(outingPreparationEvent(activity,{label:"I do not want to go"}),{type:"activity-prep",label:"Activity prep: I do not want to go for Library visit",activityId:"trip",activityLabel:"Library visit"});
 assert.equal(activity.completed,false);
 assert.equal(outingPreparationEvent(null,{label:"More time"}),null);
 assert.equal(outingPreparationEvent(activity,{label:" "}),null);
 const custom=[{id:"mine",label:"My words"}];
 assert.equal(getLifeSkillsSettings({lifeSkillsSettings:{communityCards:custom}}).communityCards,custom);
 assert.deepEqual(getLifeSkillsSettings({lifeSkillsSettings:{communityCards:[]}}).communityCards,[]);
 assert.ok(getLifeSkillsSettings({}).communityCards.some(c=>c.id==="leave"));
});
