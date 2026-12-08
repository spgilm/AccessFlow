import test from "node:test";
import assert from "node:assert/strict";
import { normalizeImportedProfile } from "../src/utils/importHelpers.js";
import { buildNormalizedWorkspaceExport } from "../src/utils/normalizedExport.js";
import { createSubmission } from "../src/utils/conditionalForms.js";
import { conditionalFormTemplates } from "../src/data/conditionalFormTemplates.js";
test("legacy profile and form submission survive backup normalization and export",()=>{
  const legacy=normalizeImportedProfile({id:"p",name:"Example",supportEvents:[{id:"old"}]});
  assert.deepEqual(legacy.formSubmissions,[]);
  const s=createSubmission(conditionalFormTemplates[2],{status:"none"},{id:"s",recordedAt:10});
  const restored=normalizeImportedProfile(JSON.parse(JSON.stringify({...legacy,formSubmissions:[s]})));
  assert.deepEqual(restored.formSubmissions,[s]);assert.equal(restored.supportEvents[0].id,"old");
  assert.deepEqual(buildNormalizedWorkspaceExport({profiles:[restored]}).formSubmissions,[{...s,profileId:"p"}]);
});
