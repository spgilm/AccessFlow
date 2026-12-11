import test from "node:test";
import assert from "node:assert/strict";
import {emptyFormWorkspace,publishTemplate,setDraftAnswer,setDraftObservation,findDraft,submitProfileDraft,normalizeFormWorkspace} from "../src/utils/formWorkspace.js";
import {createSubmission,normalizeSubmissions,inspectSubmissions,validateTemplate,schemaFingerprint} from "../src/utils/conditionalForms.js";
import {fixedFormCategory,descriptiveFormObservations,filterDescriptiveForms,descriptiveSourceCounts} from "../src/utils/formObservationContext.js";
import {appendCarePlanRevision,carePlanLink} from "../src/utils/carePlanRegister.js";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {timestampedCareReport} from "../src/utils/residentialReporting.js";
const t={id:"custom-version-scope",version:1,title:"Fictional support",questions:[{id:"note",label:"Note",type:"text",required:true}]};
const answers={note:"Unknown"};
const context=(kind,source="reported",occurredAt=100)=>({kind,source,occurredAt});
test("explicit published category is optional immutable version metadata; old schema remains unconfigured",()=>{
 let w=publishTemplate(emptyFormWorkspace(),t);
 const legacy=w.templates[0];
 w=setDraftAnswer(w,legacy,{id:"old",questionId:"note",value:"Original",now:100});
 w=publishTemplate(w,{...legacy,observationCategory:"skin-observation"});
 const configured=w.templates[1];
 assert.equal(fixedFormCategory(legacy),null);assert.equal(fixedFormCategory(configured),"skin-observation");
 assert.equal(legacy.observationCategory,undefined);assert.equal(findDraft(w,configured),undefined);
 assert.equal(findDraft(w,legacy).id,"old");
 assert.notEqual(schemaFingerprint(configured),schemaFingerprint({...configured,observationCategory:"hygiene"}));
 assert.throws(()=>validateTemplate({...t,observationCategory:"bed-check"}));
 assert.throws(()=>validateTemplate({...t,observationCategory:null}));
 assert.throws(()=>createSubmission(configured,answers,{id:"wrong",recordedAt:110,observation:context("hygiene")}));
 const noContext=createSubmission(configured,answers,{id:"optional",recordedAt:110});
 assert.equal(noContext.observation,undefined);
 const old=createSubmission(legacy,answers,{id:"legacy",recordedAt:110,observation:context("hygiene")});
 assert.deepEqual(normalizeSubmissions([old,noContext],w.templates),[old,noContext]);
 const changed={...noContext,template:{...noContext.template,observationCategory:"hygiene"}};
 assert.equal(inspectSubmissions([changed],w.templates).issues.length,1);
 assert.equal(inspectBackupImport({profiles:[{id:"p",name:"Demo",formWorkspace:w,formSubmissions:[old,noContext]}],templates:[]}).excluded,0);
});
test("configured category constrains persistent context and exact plan linkage without reusing an old version",()=>{
 let p=appendCarePlanRevision({id:"p",name:"Demo",formWorkspace:publishTemplate(emptyFormWorkspace(),{...t,observationCategory:"mobility-positioning"})},{id:"d",planId:"p1",state:"draft",reference:"Fictional mobility plan",categories:["mobility-positioning"],effectiveAt:10,recordedAt:11});
 p=appendCarePlanRevision(p,{id:"r",planId:"p1",state:"reviewed",reviewer:"Demo reviewer",recordedAt:12});
 const template=p.formWorkspace.templates[0],link=carePlanLink(p.carePlanRevisions[1]);
 const entry={enabled:true,kind:"",source:"reported",when:"",reference:"Original reference",planId:"r",planLink:link};
 let w=setDraftAnswer(p.formWorkspace,template,{id:"f",questionId:"note",value:"Reported detail",now:20});
 assert.throws(()=>setDraftObservation(w,template,{id:"f",now:21,entry:{...entry,kind:"hygiene"}}));
 w=setDraftObservation(w,template,{id:"f",now:21,entry});
 w=normalizeFormWorkspace(JSON.parse(JSON.stringify(w)));
 const d=findDraft(w,template);
 const saved=submitProfileDraft({...p,formWorkspace:w},template,{id:d.id,recordedAt:25,draftUpdatedAt:d.updatedAt,draftRevision:d.revision});
 assert.equal(saved.formSubmissions[0].observation.kind,"mobility-positioning");
 assert.deepEqual(saved.formSubmissions[0].observation.planLink,link);
 assert.equal(saved.formSubmissions[0].template.observationCategory,"mobility-positioning");
 assert.equal(inspectBackupImport({profiles:[saved],templates:[]}).excluded,0);
});
test("historical descriptive filters retain exact source and category, cutoff and order without changing clinical totals",()=>{
 const rows=[
 createSubmission(t,answers,{id:"reported",recordedAt:110,observation:context("hygiene")}),
 createSubmission(t,answers,{id:"observed",recordedAt:120,observation:context("hygiene","observed")}),
 createSubmission(t,answers,{id:"other",recordedAt:130,observation:context("skin-observation","other")}),
 createSubmission(t,answers,{id:"unknown-source",recordedAt:140,observation:context("hygiene","unspecified")}),
 createSubmission(t,answers,{id:"later",recordedAt:200,observation:context("hygiene","reported")}),
 createSubmission(t,answers,{id:"legacy",recordedAt:150})
 ];
 const original=JSON.stringify(rows),history=descriptiveFormObservations(rows,150);
 assert.deepEqual(history.map(r=>r.id),["reported","observed","other","unknown-source"]);
 assert.deepEqual(filterDescriptiveForms(history,{kind:"hygiene",source:"reported"}).map(r=>r.id),["reported"]);
 assert.deepEqual(descriptiveSourceCounts(filterDescriptiveForms(history,{kind:"hygiene"})),{observed:1,reported:1,other:0,unspecified:1});
 assert.equal(filterDescriptiveForms(history,{source:"missing"}).length,0);
 const report=timestampedCareReport({formSubmissions:rows},"1970-01-01","all","mL",150);
 assert.equal(report.descriptiveForms.length,4);assert.equal(report.original.length,0);
 assert.equal(report.originalTotals.observed.count,0);assert.equal(report.originalTotals.other.count,0);
 assert.equal(JSON.stringify(rows),original);
});
