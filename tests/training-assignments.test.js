import test from "node:test";
import assert from "node:assert/strict";
import {createTrainingAssignment,normalizeTrainingAssignments,trainingAssignmentStatus} from "../src/utils/trainingAssignments.js";
const modules=[{id:"lesson",version:1},{id:"lesson",version:2}];
const a=createTrainingAssignment(modules,{id:"a",moduleId:"lesson",moduleVersion:2,participant:"Demo staff",assignedAt:100,dueAt:200});
const pass={moduleId:"lesson",moduleVersion:2,participant:" demo STAFF ",passed:true,completedAt:150};
test("assignment requires matching version, alias and post-assignment pass",()=>{
 assert.equal(trainingAssignmentStatus(a,[pass],180),"Passed");
 assert.equal(trainingAssignmentStatus(a,[{...pass,completedAt:99},{...pass,moduleVersion:1},{...pass,participant:"Other"}],180),"Assigned");
 assert.equal(trainingAssignmentStatus(a,[{...pass,passed:false}],201),"Past due");
 assert.equal(trainingAssignmentStatus(a,[{...pass,completedAt:201}],202),"Passed late");
 assert.equal(trainingAssignmentStatus({...a,cancelledAt:180},[pass],202),"Cancelled");
});
test("invalid assignment references and duplicate IDs are rejected",()=>{
 assert.throws(()=>createTrainingAssignment(modules,{...a,moduleVersion:3}));
 assert.throws(()=>createTrainingAssignment(modules,{...a,dueAt:99}));
 assert.deepEqual(normalizeTrainingAssignments(modules,[a,a,{...a,id:"b",moduleVersion:3}]),[a]);
});
