import test from "node:test";
import assert from "node:assert/strict";
import { normalizeImportedProfile } from "../src/utils/importHelpers.js";
import { buildNormalizedWorkspaceExport } from "../src/utils/normalizedExport.js";
import { conditionalFormTemplates } from "../src/data/conditionalFormTemplates.js";
import { emptyFormWorkspace, setDraftAnswer, submitProfileDraft } from "../src/utils/formWorkspace.js";
import { emptyTracking, recordMeasurement, trackingForProfile } from "../src/utils/tracking.js";
import { residentialMeasurements, recordsInWindow } from "../src/utils/residentialReporting.js";
import { totalMeasurements } from "../src/utils/measurement.js";
const meal=conditionalFormTemplates[0];
function fillDraft(workspace,id,now) {
  for(const [questionId,value] of Object.entries({meal:"dinner",participated:"yes",consumption:75,assistance:"independent",fluid:{value:8,unit:"us_fl_oz"}})) {
    workspace=setDraftAnswer(workspace,meal,{id,questionId,value,now});
  }
  return workspace;
}
test("actual submitted draft survives backup and appears once in overnight fluid total",()=>{
  const now=new Date(2026,11,9,1).getTime();
  let profile={id:"fictional",name:"Demo",formWorkspace:fillDraft(emptyFormWorkspace(),"draft-a",now),tracking:recordMeasurement(emptyTracking(),{id:"manual",kind:"fluid-intake",value:100,unit:"mL",occurredAt:now})};
  profile=submitProfileDraft(profile,meal,{id:"draft-a",recordedAt:now});
  profile=normalizeImportedProfile(JSON.parse(JSON.stringify(profile)));
  const rows=recordsInWindow(residentialMeasurements(profile,trackingForProfile(profile)),"2026-12-08","overnight");
  assert.equal(rows.length,2);
  assert.equal(totalMeasurements(rows,"mL"),336.5882365);
  assert.equal(rows.find(r=>r.source==="form").submissionId,"draft-a");
  const out=buildNormalizedWorkspaceExport({profiles:[profile]});
  assert.equal(out.measurements.length,1);
  assert.equal(out.formSubmissions.length,1);
});
test("delayed duplicate submit cannot consume a newer draft",()=>{
  let profile={formWorkspace:fillDraft(emptyFormWorkspace(),"old",100)};
  profile=submitProfileDraft(profile,meal,{id:"old",recordedAt:100});
  profile={...profile,formWorkspace:fillDraft(profile.formWorkspace,"new",200)};
  assert.equal(submitProfileDraft(profile,meal,{id:"old",recordedAt:201}),profile);
  assert.equal(submitProfileDraft(profile,meal,{id:"unexpected",recordedAt:201}),profile);
  assert.equal(profile.formWorkspace.drafts[0].id,"new");
  assert.equal(submitProfileDraft(profile,meal,{id:"new",recordedAt:202}).formSubmissions.length,2);
});
