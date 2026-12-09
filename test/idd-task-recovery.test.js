import test from "node:test";
import assert from "node:assert/strict";
import {taskRecoveryEvent} from "../src/utils/taskRecovery.js";
import {buildActivityReadinessSummary,buildTryAgainQueue} from "../src/utils/activityReadiness.js";
test("task recovery requests preserve activity identity and do not modify completion or support",()=>{
 const activity=Object.freeze({id:"laundry",label:"Laundry",completed:false,steps:Object.freeze([Object.freeze({id:"sort",completed:true,promptLevel:"Verbal prompt"})])});
 const before=JSON.stringify(activity);
 assert.deepEqual(taskRecoveryEvent(activity,"later"),{type:"try-again-later",label:"I want to try later: Laundry",activityId:"laundry",activityLabel:"Laundry"});
 assert.equal(taskRecoveryEvent(activity,"help").type,"help-request-builder");
 assert.equal(taskRecoveryEvent(activity,"decline").type,"schedule-change-request");
 assert.equal(taskRecoveryEvent(activity,"constructor"),null);
 assert.equal(taskRecoveryEvent(null,"later"),null);
 assert.equal(JSON.stringify(activity),before);
});
test("task recovery feeds existing readiness summaries without becoming staff observations",()=>{
 const activity={id:"laundry",label:"Laundry"};
 const supportEvents=["help","later","decline"].map(action=>taskRecoveryEvent(activity,action));
 const [summary]=buildActivityReadinessSummary({activities:[activity],supportEvents});
 assert.equal(summary.supportCount,3);
 assert.equal(summary.tryLaterCount,1);
 assert.equal(summary.observationCount,0);
 assert.deepEqual(buildTryAgainQueue(supportEvents),[supportEvents[1]]);
});
