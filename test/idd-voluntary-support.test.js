import test from "node:test";
import assert from "node:assert/strict";
import {voluntarySupportEvent,scannerCanAutoAdvance} from "../src/utils/voluntarySupport.js";
test("voluntary regulation responses never imply readiness or require prior disclosure",()=>{
 assert.deepEqual(voluntarySupportEvent("break"),{type:"break-request",label:"I need a break",activityId:null,activityLabel:null});
 assert.equal(voluntarySupportEvent("private").label,"I prefer not to share how I feel");
 assert.equal(voluntarySupportEvent("time").label,"I need more time");
 assert.equal(voluntarySupportEvent("unknown"),null);
 assert.equal(voluntarySupportEvent("constructor"),null);
 const event=voluntarySupportEvent("break");event.label="Changed";assert.equal(voluntarySupportEvent("break").label,"I need a break");
});
test("reduced motion prevents automatic scanning but normal scanning is opt-in",()=>{
 assert.equal(scannerCanAutoAdvance(true,true),false);
 assert.equal(scannerCanAutoAdvance(false,false),false);
 assert.equal(scannerCanAutoAdvance(true,false),true);
});
