import test from "node:test";import assert from "node:assert/strict";import {inspectBackupImport} from "../src/utils/importHelpers.js";import {createSubmission,inspectSubmissions} from "../src/utils/conditionalForms.js";import {conditionalFormTemplates} from "../src/data/conditionalFormTemplates.js";
const meal=conditionalFormTemplates[0],answers={meal:"breakfast",participated:"yes",consumption:80,assistance:"independent"};
const valid=createSubmission(meal,answers,{id:"valid",recordedAt:100});
test("import preview reports exact form exclusion reasons without mutating backup",()=>{
 const forged=createSubmission({...meal,title:"Altered"},answers,{id:"forged",recordedAt:101});
 const data={profiles:[{id:"a",name:"A",formSubmissions:[forged,valid,valid],careObservations:[{id:"bad"}]}],templates:[]};
 const before=JSON.stringify(data),preview=inspectBackupImport(data);
 assert.equal(JSON.stringify(data),before);assert.equal(preview.excluded,3);
 assert.equal(preview.imported.profiles[0].formSubmissions.length,1);
 assert.deepEqual(inspectSubmissions(data.profiles[0].formSubmissions).issues.map(x=>x.index),[0,2]);
 assert.ok(preview.issues.some(i=>i.reason.includes("Schema conflicts")));assert.ok(preview.issues.some(i=>i.reason.includes("Duplicate submission")));assert.ok(preview.issues.some(i=>i.category==="Care observations"));
});
test("valid historical backup previews without exclusions; duplicate member identities fail closed",()=>{
 const p={id:"a",name:"A",formSubmissions:[valid]},data={profiles:[p],templates:[]};
 const preview=inspectBackupImport(data);
 assert.equal(preview.excluded,0);assert.deepEqual(preview.imported.profiles[0].formSubmissions,[valid]);
 assert.throws(()=>inspectBackupImport({...data,profiles:[p,p]}),/duplicate member/);
});
