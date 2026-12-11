import test from "node:test";
import assert from "node:assert/strict";
import {descriptiveObservationStarters,copyDescriptiveStarter} from "../src/data/descriptiveObservationStarters.js";
import {planCategories,appendCarePlanRevision,carePlanLink,eligibleCarePlans} from "../src/utils/carePlanRegister.js";
import {emptyFormWorkspace,publishTemplate,setDraftAnswer,setDraftObservation,normalizeFormWorkspace,findDraft,submitProfileDraft} from "../src/utils/formWorkspace.js";
import {validateTemplate,createSubmission,normalizeSubmissions} from "../src/utils/conditionalForms.js";
import {descriptiveFormObservations} from "../src/utils/formObservationContext.js";
import {careTimeline,careKinds} from "../src/utils/careObservations.js";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
const scopes=["pain-discomfort","seizure-event","swallowing-support","mobility-positioning","hygiene","skin-observation"];
test("six editable fictional observation starters have independent schemas, no inferred findings, and explicit uncertainty",()=>{
 const starters=descriptiveObservationStarters();
 assert.deepEqual(starters.map(row=>row.kind),scopes);
 for(const kind of scopes){
  assert.ok(Object.hasOwn(planCategories,kind));assert.equal(Object.hasOwn(careKinds,kind),false);
  const t=copyDescriptiveStarter(kind,"custom-"+kind);
  validateTemplate(t);
  assert.throws(()=>createSubmission(t,{}, {id:"empty",recordedAt:100}));
  assert.throws(()=>createSubmission(t,{"observation-status":"described"}, {id:"missing",recordedAt:100}));
  for(const status of ["unknown","declined","not-observed"]){
   const row=createSubmission(t,{"observation-status":status,description:"Hidden"}, {id:"sample",recordedAt:100});
   assert.equal(row.answers["observation-status"],status);assert.equal(row.answers.description,undefined);
  }
  t.questions[0].label="Changed";assert.notEqual(copyDescriptiveStarter(kind,"other").questions[0].label,"Changed");
 }
 assert.equal(copyDescriptiveStarter("unknown","x"),null);
});
test("all new scopes accept exact reviewed reference links and retain distinct descriptive context without clinical projections",()=>{
 for(const kind of scopes){
  const t=copyDescriptiveStarter(kind,"custom-"+kind);
  let p=appendCarePlanRevision({id:"member",name:"Fictional",formWorkspace:publishTemplate(emptyFormWorkspace(),t)},{id:"d",planId:"p",state:"draft",reference:"Fictional reference",categories:[kind],effectiveAt:10,recordedAt:11});
  p=appendCarePlanRevision(p,{id:"r",planId:"p",state:"reviewed",reviewer:"Demo reviewer",recordedAt:12});
  assert.equal(eligibleCarePlans(p.carePlanRevisions,kind,15,20).length,1);
  assert.equal(eligibleCarePlans(p.carePlanRevisions,"meal",15,20).length,0);
  let w=setDraftAnswer(p.formWorkspace,t,{id:"f",questionId:"observation-status",value:"declined",now:20});
  w=setDraftObservation(w,t,{id:"f",now:21,entry:{enabled:true,kind,source:"reported",when:"",reference:"Original reference",planId:"r",planLink:carePlanLink(p.carePlanRevisions[1])}});
  w=normalizeFormWorkspace(JSON.parse(JSON.stringify(w)));
  const d=findDraft(w,t),saved=submitProfileDraft({...p,formWorkspace:w},t,{id:d.id,recordedAt:25,draftUpdatedAt:d.updatedAt,draftRevision:d.revision});
  const s=saved.formSubmissions[0];
  assert.equal(s.observation.kind,kind);assert.equal(s.observation.source,"reported");assert.equal(s.observation.occurredAt,25);
  assert.equal(s.observation.planLink.id,"r");assert.equal(careTimeline(saved).length,0);
  assert.deepEqual(normalizeSubmissions([s],w.templates),[s]);
  assert.equal(descriptiveFormObservations([s],24).length,0);assert.equal(descriptiveFormObservations([s],25).length,1);
  assert.equal(inspectBackupImport({profiles:[saved],templates:[]}).excluded,0);
  assert.deepEqual(buildNormalizedWorkspaceExport({profiles:[saved]}).formSubmissions[0],{...s,profileId:"member"});
 }
});
test("descriptive categories cannot be used to impersonate overnight or clinical observations",()=>{
 const t=copyDescriptiveStarter("seizure-event","custom-seizure");
 const answers={"observation-status":"unknown"};
 const base={id:"f",recordedAt:100};
 for(const kind of ["bed-check","diagnosis","medication"])assert.throws(()=>createSubmission(t,answers,{...base,observation:{kind,source:"observed",occurredAt:90}}));
 assert.throws(()=>createSubmission(t,answers,{...base,observation:{kind:"seizure-event",source:"member",occurredAt:90}}));
 assert.throws(()=>createSubmission(t,answers,{...base,observation:{kind:"seizure-event",source:"reported",occurredAt:101}}));
 const row=createSubmission(t,answers,{...base,observation:{kind:"seizure-event",source:"unspecified",occurredAt:90}});
 assert.equal(row.observation.source,"unspecified");assert.equal(row.answers["observation-status"],"unknown");
 assert.equal(row.diagnosis,undefined);assert.equal(careTimeline({formSubmissions:[row]}).length,0);
});
