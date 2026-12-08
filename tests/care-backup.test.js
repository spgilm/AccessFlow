import test from "node:test";
import assert from "node:assert/strict";
import { normalizeImportedProfile } from "../src/utils/importHelpers.js";
import { buildNormalizedWorkspaceExport } from "../src/utils/normalizedExport.js";
import { appendCareObservation } from "../src/utils/careObservations.js";
test("member report and opt-in survive backup while legacy profiles remain disabled",()=>{
  const old=normalizeImportedProfile({id:"p",name:"Demo"});
  assert.equal(old.careSelfReportEnabled,false);
  const p=appendCareObservation({...old,careSelfReportEnabled:true},{id:"r",kind:"sleep",source:"member",status:"slept",sleepMinutes:480,occurredAt:1,recordedAt:2},"member");
  const restored=normalizeImportedProfile(JSON.parse(JSON.stringify(p)));
  assert.equal(restored.careSelfReportEnabled,true);
  assert.deepEqual(restored.careObservations,p.careObservations);
  assert.equal(buildNormalizedWorkspaceExport({profiles:[restored]}).careObservations[0].source,"member");
});
