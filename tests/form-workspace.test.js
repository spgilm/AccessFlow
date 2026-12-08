import test from "node:test";
import assert from "node:assert/strict";
import { emptyFormWorkspace, normalizeFormWorkspace, publishTemplate, availableTemplates, findDraft, setDraftAnswer, submitProfileDraft, editQuestion, makeQuestion } from "../src/utils/formWorkspace.js";
import { conditionalFormTemplates } from "../src/data/conditionalFormTemplates.js";
const custom={id:"custom",version:1,title:"Example",questions:[{id:"q",label:"Choice",type:"choice",options:[{value:"yes",label:"Yes",questions:[{id:"child",type:"text",label:"Detail",required:true}]},{value:"no",label:"No"}]}]};
test("published revisions are immutable and latest version is selectable",()=>{
 let w=publishTemplate(emptyFormWorkspace(),custom);
 w=publishTemplate(w,{...custom,title:"Revised"});
 assert.equal(w.templates[0].title,"Example");assert.equal(availableTemplates(w).find(t=>t.id==="custom").version,2);
 assert.throws(()=>publishTemplate(w,conditionalFormTemplates[0]));
});
test("recursive editor preserves other branches and removes descendants",()=>{
 const changed=editQuestion(custom.questions,"child",q=>({...q,label:"Updated"}));
 assert.equal(changed[0].options[0].questions[0].label,"Updated");
 assert.equal(custom.questions[0].options[0].questions[0].label,"Detail");
 assert.equal(editQuestion(changed,"child",()=>null)[0].options[0].questions.length,0);
 assert.deepEqual(makeQuestion("x","quantity").units,["mL","us_fl_oz"]);
});
test("partial drafts survive reload, prune inactive fields, and submit once",()=>{
 let w=publishTemplate(emptyFormWorkspace(),custom);
 const t=w.templates[0];
 w=setDraftAnswer(w,t,{id:"draft",questionId:"q",value:"yes",now:1});
 w=setDraftAnswer(w,t,{id:"ignored",questionId:"child",value:"partial",now:2});
 w=normalizeFormWorkspace(JSON.parse(JSON.stringify(w)));
 assert.equal(findDraft(w,t).id,"draft");assert.equal(findDraft(w,t).answers.child,"partial");
 w=setDraftAnswer(w,t,{id:"ignored",questionId:"q",value:"no",now:3});
 assert.deepEqual(findDraft(w,t).answers,{q:"no"});
 const p=submitProfileDraft({formWorkspace:w},t,{id:"draft",recordedAt:4});
 assert.equal(p.formSubmissions.length,1);assert.equal(p.formWorkspace.drafts.length,0);
 assert.equal(submitProfileDraft(p,t,{id:"draft",recordedAt:4}),p);
});
test("older draft stays tied to original template after publishing revision",()=>{
 let w=publishTemplate(emptyFormWorkspace(),custom);
 w=setDraftAnswer(w,w.templates[0],{id:"d",questionId:"q",value:"yes",now:1});
 w=publishTemplate(w,{...custom,title:"New"});
 w=normalizeFormWorkspace(JSON.parse(JSON.stringify(w)));
 assert.ok(findDraft(w,w.templates[0]));assert.equal(findDraft(w,w.templates[1]),undefined);
 assert.deepEqual(normalizeFormWorkspace(undefined),emptyFormWorkspace());
});
