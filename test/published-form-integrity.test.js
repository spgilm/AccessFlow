import test from "node:test";
import assert from "node:assert/strict";
import {emptyFormWorkspace,publishTemplate,setDraftAnswer,submitProfileDraft} from "../src/utils/formWorkspace.js";
const input={id:"custom-test",title:"Published example",version:1,questions:[{id:"note",label:"Required note",type:"text",required:true}]};
function fixture(){
 const workspace=publishTemplate(emptyFormWorkspace(),input),template=workspace.templates[0];
 return {template,profile:{formWorkspace:setDraftAnswer(workspace,template,{id:"draft",questionId:"note",value:"Original answer",now:100}),formSubmissions:[]}};
}
test("submission rejects altered or unpublished schema and preserves saved draft",()=>{
 const {template,profile}=fixture();
 assert.throws(()=>submitProfileDraft(profile,{...template,questions:[{...template.questions[0],required:false,label:"Changed"}]},{id:"draft",recordedAt:101}),/Published template version/);
 assert.throws(()=>submitProfileDraft(profile,{...template,version:2},{id:"draft",recordedAt:101}),/Published template version/);
 assert.equal(profile.formWorkspace.drafts[0].answers.note,"Original answer");
 const result=submitProfileDraft(profile,template,{id:"draft",recordedAt:101,draftUpdatedAt:100});
 assert.deepEqual(result.formSubmissions[0].template,template);
 assert.equal(result.formSubmissions[0].answers.note,"Original answer");
 assert.equal(result.formWorkspace.drafts.length,0);
 assert.equal(submitProfileDraft(result,template,{id:"draft",recordedAt:102}),result);
});
test("submission refuses stale same-ID edits and pre-draft recording times",()=>{
 const {template,profile}=fixture();
 const changed={...profile,formWorkspace:setDraftAnswer(profile.formWorkspace,template,{id:"new",questionId:"note",value:"Later answer",now:200})};
 assert.throws(()=>submitProfileDraft(changed,template,{id:"draft",recordedAt:201,draftUpdatedAt:100}),/Draft changed/);
 assert.throws(()=>submitProfileDraft(changed,template,{id:"draft",recordedAt:199}),/precede/);
 assert.equal(submitProfileDraft(changed,template,{id:"draft",recordedAt:201,draftUpdatedAt:200}).formSubmissions[0].answers.note,"Later answer");
});
