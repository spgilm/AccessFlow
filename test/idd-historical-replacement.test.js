import test from "node:test";
import assert from "node:assert/strict";
import {inspectBackupImport,normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {appendCarePlanRevision} from "../src/utils/carePlanRegister.js";
import {createSubmission} from "../src/utils/conditionalForms.js";
import {createCareObservation} from "../src/utils/careObservations.js";
import {appendCareReviewEvent} from "../src/utils/careReviewEvents.js";
import {saveUnitNight,appendBedCheck,nightSlots} from "../src/utils/unitBedChecks.js";
const date="2026-12-11";
const template={id:"fictional-form",version:1,title:"Original schema",questions:[{id:"note",label:"Note",type:"text",required:true}]};
const copy=x=>JSON.parse(JSON.stringify(x));
const preview=(current,candidate)=>inspectBackupImport({profiles:[candidate],templates:[]},{currentProfiles:[current]});
function fixture(){
 let p=appendCarePlanRevision({id:"member",name:"Demo",formWorkspace:{templates:[template],drafts:[]},formSubmissions:[createSubmission(template,{note:"Original answer"},{id:"form",recordedAt:20})],careObservations:[createCareObservation({id:"care",kind:"sleep",source:"observed",status:"awake",occurredAt:10,recordedAt:20,notes:"Original observation"})]},{id:"draft",planId:"plan",state:"draft",reference:"Original plan",categories:["sleep"],effectiveAt:10,recordedAt:11});
 p=appendCareReviewEvent(p,{id:"review",type:"addendum",observationId:"care",note:"Original review",reviewer:"Demo",recordedAt:30});
 let profiles=saveUnitNight([p],[{memberId:"member",start:"20:00",end:"21:00",interval:15}],date,"Unit A",100);
 const slot=nightSlots(profiles[0].bedCheckNights[0])[0];
 profiles=appendBedCheck(profiles,"member",date,{id:"bed",scheduledFor:slot,status:"awake",staff:"AB"},slot);
 return normalizeImportedProfile(profiles[0]);
}
test("individually valid changed snapshots cannot replace retained residential histories or expose values",()=>{
 const p=fixture();
 for(const [category,mutate] of [
  ["Care plan revisions",x=>x.carePlanRevisions[0].reference="Changed plan"],
  ["Care plan revisions",x=>x.carePlanRevisions[0].id="rekeyed"],
  ["Submitted forms",x=>x.formSubmissions[0].answers.note="Changed answer"],
  ["Care observations",x=>x.careObservations[0].notes="Changed observation"],
  ["Care review history",x=>x.careReviewEvents[0].note="Changed review"],
  ["Bed-check entries",x=>x.bedCheckNights[0].entries[0].status="asleep"],
  ["Night charts",x=>x.bedCheckNights[0].unit="Changed unit"]
 ]){
  const candidate=copy(p);mutate(candidate);
  assert.equal(inspectBackupImport({profiles:[candidate],templates:[]}).excluded,0,category);
  const result=preview(p,candidate);
  assert.ok(result.issues.some(i=>i.category===category+" replacement"),category);
  assert.doesNotMatch(JSON.stringify(result.issues),/Changed answer|Changed observation|Changed review|Changed plan/);
 }
});
test("valid append and documented false LOA equivalence retain night metadata and earlier check; omissions stay explicit",()=>{
 const p=fixture(),legacy=copy(p);
 legacy.bedCheckNights[0].entries[0].loaThroughEnd=false;
 assert.equal(preview(legacy,p).excluded,0);
 const slot=p.bedCheckNights[0].entries[0].scheduledFor;
 const [next]=appendBedCheck([p],"member",date,{id:"correction",scheduledFor:slot,status:"asleep",staff:"AB",note:"Explicit correction"},slot+1);
 const result=preview(p,next);
 assert.equal(result.excluded,0,JSON.stringify(result.issues));assert.equal(result.historicalReplacement.added,1);
 assert.equal(result.historicalReplacement.omitted,0);
 const missing=copy(p);missing.bedCheckNights=[];
 const omitted=preview(p,missing);
 assert.equal(omitted.excluded,0);assert.equal(omitted.historicalReplacement.omitted,2);
 const other={...p,id:"other",name:"Other"};
 const scoped=preview(p,other);
 assert.equal(scoped.excluded,0);assert.ok(scoped.historicalReplacement.omitted>0);
});
test("orphan historical schema version conflicts across different submission IDs and shared append order is protected",()=>{
 const p=fixture(),orphan={...p,formWorkspace:{templates:[],drafts:[]}};
 const candidate={...orphan,formSubmissions:[createSubmission({...template,title:"Changed schema"},{note:"New answer"},{id:"other-form",recordedAt:21})]};
 assert.equal(inspectBackupImport({profiles:[candidate],templates:[]}).excluded,0);
 assert.ok(preview(orphan,candidate).issues.some(i=>i.category==="Historical form schemas replacement"));
 const second=createCareObservation({id:"second",kind:"sleep",source:"observed",status:"awake",occurredAt:10,recordedAt:20});
 const before={...p,careObservations:[...p.careObservations,second]};
 const reordered={...before,careObservations:[...before.careObservations].reverse()};
 assert.ok(preview(before,reordered).issues.some(i=>i.category==="Care observations replacement"));
 const exact=preview(before,copy(before));
 assert.equal(exact.excluded,0,JSON.stringify(exact.issues));assert.equal(exact.historicalReplacement.omitted,0);
});
