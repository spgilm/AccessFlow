import test from "node:test";
import assert from "node:assert/strict";
import {createTrainingAssignment,trainingAssignmentStatus,trainingValidity,planningTrainingReview} from "../src/utils/trainingAssignments.js";
import {validateAssignment} from "../src/utils/assignmentPlanning.js";
const day=86400000,modules=[{id:"lesson",version:1}];
const assigned=createTrainingAssignment(modules,{id:"a",moduleId:"lesson",moduleVersion:1,participant:"Demo staff",assignedAt:0,dueAt:day,validDays:2});
const pass={moduleId:"lesson",moduleVersion:1,participant:"demo STAFF",passed:true,completedAt:day};
test("renewal expiration and historical outcome are independent",()=>{
 assert.deepEqual(trainingValidity(assigned,[pass],day),{status:"Current",validUntil:3*day});
 assert.equal(trainingValidity(assigned,[pass],3*day).status,"Expired");
 assert.equal(trainingAssignmentStatus(assigned,[pass],3*day),"Passed");
 assert.equal(trainingValidity(assigned,[pass,{...pass,completedAt:4*day}],4*day).validUntil,6*day);
 assert.throws(()=>createTrainingAssignment(modules,{...assigned,validDays:0}));
});
test("staff plan checks exact version, time and validity through the shift",()=>{
 const plan=validateAssignment({id:"p",memberId:"m",alias:"Demo staff",task:"Support",startAt:2*day,endAt:2*day+3600000,trainingRequirement:{moduleId:"lesson",moduleVersion:1}});
 assert.match(planningTrainingReview(plan,[assigned],[pass],day),/current through/);
 assert.match(planningTrainingReview({...plan,endAt:4*day},[assigned],[pass],day),/expires/);
 assert.match(planningTrainingReview(plan,[assigned],[{...pass,moduleVersion:2}],day),/no matching/);
 assert.match(planningTrainingReview(plan,[assigned],[pass],day-1),/no matching/);
 assert.match(planningTrainingReview(plan,[{...assigned,validDays:undefined}],[pass],day),/no renewal/);
 assert.equal(planningTrainingReview({...plan,trainingRequirement:null},[assigned],[pass],day),null);
});
