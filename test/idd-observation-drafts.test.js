import test from "node:test";
import assert from "node:assert/strict";
import {emptyFormWorkspace,publishTemplate,setDraftAnswer,setDraftObservation,findDraft,normalizeFormWorkspace,clearDraft,submitProfileDraft} from "../src/utils/formWorkspace.js";
import {appendCarePlanRevision,carePlanLink} from "../src/utils/carePlanRegister.js";
import {emptyObservationContext} from "../src/utils/formObservationContext.js";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
const template={id:"custom-draft-context",version:1,title:"Fictional observation",questions:[{id:"note",label:"Note",type:"text",required:true}]};
function fixture(){
 let p=appendCarePlanRevision({id:"p",name:"Demo",formWorkspace:publishTemplate(emptyFormWorkspace(),template)},{id:"d",planId:"p1",state:"draft",reference:"Demo plan",categories:["task-assistance"],effectiveAt:10,recordedAt:11});
 p=appendCarePlanRevision(p,{id:"r",planId:"p1",state:"reviewed",reviewer:"Demo reviewer",recordedAt:12});
 return p;
}
const entry=p=>({enabled:true,kind:"task-assistance",source:"reported",when:"2026-12-11T09:00",occurredAt:15,reference:" Original text ",planId:"r",planLink:carePlanLink(p.carePlanRevisions[1])});
const save=(p,e=entry(p))=>setDraftObservation(p.formWorkspace,template,{id:"f",entry:e,now:20});
test("context-only draft survives serialization and answer edits with exact version isolation",()=>{
 const p=fixture(),w=save(p),first=findDraft(w,template);
 assert.equal(first.id,"f");assert.deepEqual(first.answers,{});
 const restored=normalizeFormWorkspace(JSON.parse(JSON.stringify(w)));
 assert.deepEqual(findDraft(restored,template),first);
 const answered=setDraftAnswer(restored,template,{id:"other",questionId:"note",value:"Observed detail",now:19});
 const next=findDraft(answered,template);
 assert.equal(next.id,"f");assert.equal(next.updatedAt,20);assert.equal(next.revision,2);
 assert.deepEqual(next.observationDraft,first.observationDraft);
 const revised=publishTemplate(answered,{...template,title:"New version"});
 assert.equal(findDraft(revised,revised.templates[1]),undefined);
 assert.deepEqual(findDraft(revised,template),next);
 assert.equal(inspectBackupImport({profiles:[{...p,formWorkspace:revised}],templates:[]}).excluded,0);
});
test("context edits and explicit clearing advance shared revision; stale submit/reset cannot discard newer work",()=>{
 const p=fixture(),w=save(p),first=findDraft(w,template);
 const answered=setDraftAnswer(w,template,{id:"f",questionId:"note",value:"Detail",now:20});
 const cleared=setDraftObservation(answered,template,{id:"f",entry:emptyObservationContext(),now:20});
 const latest=findDraft(cleared,template);
 assert.equal(latest.revision,3);assert.equal(latest.observationDraft.enabled,false);
 assert.equal(latest.answers.note,"Detail");
 assert.equal(clearDraft(cleared,template,first),cleared);
 assert.throws(()=>setDraftObservation(cleared,template,{id:"f",entry:entry(p),now:20,expected:first}),/Draft changed/);
 assert.throws(()=>submitProfileDraft({...p,formWorkspace:cleared},template,{id:"f",recordedAt:25,draftRevision:1,draftUpdatedAt:20}),/Draft changed/);
 assert.throws(()=>submitProfileDraft({...p,formWorkspace:cleared},template,{id:"f",recordedAt:25,draftRevision:3,draftUpdatedAt:20,observation:{kind:"task-assistance",source:"reported",occurredAt:15}}),/context changed/);
 const saved=submitProfileDraft({...p,formWorkspace:cleared},template,{id:"f",recordedAt:25,draftRevision:3,draftUpdatedAt:20});
 assert.equal(saved.formSubmissions[0].observation,undefined);assert.equal(saved.formWorkspace.drafts.length,0);
});
test("saved context preserves occurrence instant and exact link; stale or conflicting links cannot silently retarget",()=>{
 const p=fixture(),w=setDraftAnswer(save(p),template,{id:"f",questionId:"note",value:"Detail",now:21});
 const saved=submitProfileDraft({...p,formWorkspace:w},template,{id:"f",recordedAt:25,draftRevision:2,draftUpdatedAt:21});
 assert.equal(saved.formSubmissions[0].observation.occurredAt,15);
 assert.equal(saved.formSubmissions[0].observation.planReference," Original text ");
 assert.deepEqual(saved.formSubmissions[0].observation.planLink,entry(p).planLink);
 const retired=appendCarePlanRevision({...p,formWorkspace:w},{id:"ret",planId:"p1",state:"retired",reviewer:"Demo reviewer",recordedAt:22});
 const changed=setDraftObservation(w,template,{id:"f",entry:{...entry(p),when:"",occurredAt:undefined},now:23});
 assert.throws(()=>submitProfileDraft({...retired,formWorkspace:changed},template,{id:"f",recordedAt:25,draftRevision:3,draftUpdatedAt:23}),/no longer eligible/);
 assert.equal(findDraft(changed,template).observationDraft.planId,"r");
 const conflict=JSON.parse(JSON.stringify({...p,formWorkspace:w}));conflict.formWorkspace.drafts[0].observationDraft.planLink.reference="Wrong";
 assert.ok(inspectBackupImport({profiles:[conflict],templates:[]}).issues.some(i=>i.category==="Draft care plan links"));
 const orphan=inspectBackupImport({profiles:[{...p,formWorkspace:w,carePlanRevisions:[]}],templates:[]});
 assert.equal(orphan.excluded,0);assert.ok(orphan.compatibility.some(i=>i.category==="Draft care plan links"));
});
