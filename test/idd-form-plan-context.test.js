import test from "node:test";
import assert from "node:assert/strict";
import {appendCarePlanRevision,carePlanLink} from "../src/utils/carePlanRegister.js";
import {emptyFormWorkspace,publishTemplate,setDraftAnswer,submitProfileDraft} from "../src/utils/formWorkspace.js";
import {createSubmission,normalizeSubmissions} from "../src/utils/conditionalForms.js";
import {descriptiveFormObservations} from "../src/utils/formObservationContext.js";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
import {careTimeline} from "../src/utils/careObservations.js";
import {conditionalFormTemplates} from "../src/data/conditionalFormTemplates.js";
const template={id:"custom-daily-support",version:1,title:"Fictional daily support",questions:[{id:"note",label:"Describe support",type:"text",required:true}]};
function fixture(){
 let p=appendCarePlanRevision({id:"p",name:"Demo",formWorkspace:publishTemplate(emptyFormWorkspace(),template)},{id:"d",planId:"plan",state:"draft",reference:"Demo plan",categories:["task-assistance"],effectiveAt:10,recordedAt:11});
 p=appendCarePlanRevision(p,{id:"r",planId:"plan",state:"reviewed",reviewer:"Demo reviewer",recordedAt:12});
 p={...p,formWorkspace:setDraftAnswer(p.formWorkspace,template,{id:"f",questionId:"note",value:"Original",now:20})};
 return p;
}
const context=p=>({kind:"task-assistance",source:"reported",occurredAt:15,planReference:" Original external text ",planLink:carePlanLink(p.carePlanRevisions[1])});
test("custom descriptive submission preserves exact schema, source, time, external text and revision through cutoff and backup",()=>{
 const p=fixture(),observation=context(p);
 const saved=submitProfileDraft(p,template,{id:"f",recordedAt:25,draftRevision:1,observation});
 const s=saved.formSubmissions[0];
 assert.deepEqual(s.observation,observation);assert.equal(s.answers.note,"Original");assert.equal(s.recordedAt,25);
 assert.equal(descriptiveFormObservations([s],24).length,0);
 assert.equal(descriptiveFormObservations([s],25)[0].occurredAt,15);
 assert.equal(careTimeline(saved).length,0);
 assert.deepEqual(normalizeSubmissions([s],saved.formWorkspace.templates),[s]);
 assert.deepEqual(buildNormalizedWorkspaceExport({profiles:[saved]}).formSubmissions[0].observation,observation);
 assert.equal(inspectBackupImport({profiles:[saved],templates:[]}).excluded,0);
 assert.equal(saved.formWorkspace.drafts.length,0);
});
test("stale plan selection rejects submission without clearing draft; historical link conflicts block restore",()=>{
 const p=fixture(),observation=context(p);
 const retired=appendCarePlanRevision(p,{id:"ret",planId:"plan",state:"retired",reviewer:"Demo reviewer",recordedAt:22});
 assert.throws(()=>submitProfileDraft(retired,template,{id:"f",recordedAt:25,observation:{...observation,occurredAt:23}}),/no longer eligible/);
 assert.equal(retired.formWorkspace.drafts.length,1);
 const saved=submitProfileDraft(p,template,{id:"f",recordedAt:25,observation});
 const conflict=JSON.parse(JSON.stringify(saved));conflict.formSubmissions[0].observation.planLink.reference="wrong";
 assert.ok(inspectBackupImport({profiles:[conflict],templates:[]}).issues.some(i=>i.category==="Care plan links"));
 const orphan={...saved,carePlanRevisions:[]};
 const result=inspectBackupImport({profiles:[orphan],templates:[]});
 assert.equal(result.excluded,0);assert.ok(result.compatibility.some(i=>i.category==="Care plan links"));
 assert.deepEqual(result.imported.profiles[0].formSubmissions[0].observation,observation);
});
test("explicit built-in context projects original source and occurrence, while legacy metadata stays unspecified",()=>{
 const t=conditionalFormTemplates.find(t=>t.id==="bowel-observation");
 const answers={status:"none"},legacy=createSubmission(t,answers,{id:"legacy",recordedAt:100});
 const current=createSubmission(t,answers,{id:"current",recordedAt:120,observation:{kind:"bowel",source:"reported",occurredAt:90}});
 assert.equal(legacy.observation,undefined);
 const rows=careTimeline({formSubmissions:[legacy,current]});
 assert.equal(rows.find(r=>r.id==="form:legacy").source,"unspecified");
 assert.equal(rows.find(r=>r.id==="form:current").source,"reported");
 assert.equal(rows.find(r=>r.id==="form:current").occurredAt,90);
 assert.throws(()=>createSubmission(t,answers,{id:"bad",recordedAt:120,observation:{kind:"meal",source:"reported",occurredAt:90}}));
 assert.throws(()=>createSubmission(t,answers,{id:"bad",recordedAt:120,observation:{kind:"bowel",source:"member",occurredAt:90}}));
 assert.throws(()=>createSubmission(t,answers,{id:"bad",recordedAt:120,observation:{kind:"bowel",source:"observed",occurredAt:121}}));
});
