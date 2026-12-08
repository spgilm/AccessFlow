import test from "node:test";
import assert from "node:assert/strict";
import {buildPresentationSeed,presentationScenarios} from "../src/data/presentationScenarios.js";
import {normalizeCareObservations} from "../src/utils/careObservations.js";
import {normalizeSubmissions} from "../src/utils/conditionalForms.js";
import {normalizeTraining} from "../src/utils/training.js";
import {normalizeAssignments} from "../src/utils/assignmentPlanning.js";
import {staffRouteIds} from "../src/data/workspaceNavigation.js";
const now=new Date(2026,11,8,10,0).getTime();
test("every guided scenario references a real fictional profile and valid route",()=>{
 for(const scenario of presentationScenarios){
  const seed=buildPresentationSeed(scenario.id,now);
  assert.ok(seed.profiles.some(p=>p.id===scenario.memberId));
  assert.equal(seed.date,"2026-12-08");
  assert.ok(seed.profiles.every(p=>p.schedulesByDate[seed.date].activities.length>0));
  if(scenario.staffPage)assert.ok(staffRouteIds.includes(scenario.staffPage));
 }
});
test("guided records validate through existing engines and linked training plans",()=>{
 const seed=buildPresentationSeed("care",now),m=seed.profiles[0];
 assert.deepEqual(normalizeCareObservations(m.careObservations),m.careObservations);
 assert.deepEqual(normalizeSubmissions(m.formSubmissions),m.formSubmissions);
 assert.deepEqual(normalizeTraining(seed.training),seed.training);
 assert.deepEqual(normalizeAssignments(seed.assignments),seed.assignments);
 assert.ok(seed.assignments.every(a=>seed.profiles.some(p=>p.id===a.memberId)));
 assert.ok(m.careObservations.every(r=>r.occurredAt<=r.recordedAt&&r.recordedAt<=now));
});
test("seeds are independent and reset does not reuse mutated records",()=>{
 const first=buildPresentationSeed("communication",now);
 first.profiles[0].activities[0].steps[0].label="changed";
 first.profiles[0].careObservations.length=0;
 const second=buildPresentationSeed("care",now);
 assert.notEqual(second.profiles[0].activities[0].steps[0].label,"changed");
 assert.equal(second.profiles[0].careObservations.length,4);
 assert.equal(buildPresentationSeed("independence",now).profiles[0].displaySettings.defaultStudentView,"care");
});
