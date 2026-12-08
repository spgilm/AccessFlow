import test from "node:test";
import assert from "node:assert/strict";
import {emptyFormWorkspace,publishTemplate,setDraftAnswer,submitProfileDraft} from "../src/utils/formWorkspace.js";
import {normalizeSubmissions,createSubmission} from "../src/utils/conditionalForms.js";
import {reviewSessionContext} from "../src/utils/reviewSessionContext.js";
const templateInput={id:"custom-context",version:1,title:"Example",questions:[{id:"note",label:"Note",type:"text",required:true}]};
test("admitted session context persists with immutable submission and portable normalization",()=>{
 const context=reviewSessionContext("workspace",{user:{id:"u1"}},{userId:"u1",organizationId:"org1",workspaceLabel:"Example",role:"staff"});
 const w=publishTemplate(emptyFormWorkspace(),templateInput),t=w.templates[0],draft=setDraftAnswer(w,t,{id:"d1",questionId:"note",value:"Original",now:100});
 const profile=submitProfileDraft({formWorkspace:draft},t,{id:"d1",recordedAt:101,draftRevision:1,sessionContext:context});
 assert.deepEqual(profile.formSubmissions[0].sessionContext,context);
 assert.deepEqual(normalizeSubmissions(JSON.parse(JSON.stringify(profile.formSubmissions))),profile.formSubmissions);
 assert.equal(profile.formSubmissions[0].answers.note,"Original");
 assert.equal(profile.formWorkspace.drafts.length,0);
});
test("invalid or absent context never becomes asserted account provenance",()=>{
 const raw={note:"Example"};
 const base=createSubmission(templateInput,raw,{id:"s1",recordedAt:100});
 assert.equal(base.sessionContext,undefined);
 assert.equal(createSubmission(templateInput,raw,{id:"s2",recordedAt:100,sessionContext:{userId:"u1",organizationId:"org1",role:"owner"}}).sessionContext,undefined);
 const context={userId:"u1",organizationId:"org1",role:"staff",provenance:"server-verified"};
 assert.equal(createSubmission(templateInput,raw,{id:"s3",recordedAt:100,sessionContext:context}).sessionContext.provenance,"client-recorded-session");
});
