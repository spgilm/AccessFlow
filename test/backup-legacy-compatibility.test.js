import test from "node:test";import assert from "node:assert/strict";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {conditionalFormTemplates} from "../src/data/conditionalFormTemplates.js";
import {saveUnitNight,appendBedCheck,nightSlots} from "../src/utils/unitBedChecks.js";
const date="2026-12-06";
function fixture(){
 const t=conditionalFormTemplates[0];
 let profiles=saveUnitNight([{id:"a",name:"A",formWorkspace:{templates:[],drafts:[{id:"draft",templateKey:t.id+":"+t.version,updatedAt:100,revision:0,answers:{}}]}}],[{memberId:"a",start:"20:00",end:"21:00",interval:15}],date,"Unit A",100);
 const slot=nightSlots(profiles[0].bedCheckNights[0])[0];
 profiles=appendBedCheck(profiles,"a",date,{id:"bed",scheduledFor:slot,status:"awake",staff:"AB"},slot);
 profiles[0].bedCheckNights[0].entries[0].loaThroughEnd=false;
 return {profiles,templates:[],selectedProfileId:"a",documentationDate:date};
}
test("explicit legacy zero revision and false LOA flag are equivalent only in their own fields",()=>{
 const data=fixture(),before=JSON.stringify(data),r=inspectBackupImport(data);
 assert.equal(JSON.stringify(data),before);assert.equal(r.excluded,0,JSON.stringify(r.issues));assert.equal(r.compatibility.length,3);
 assert.equal(r.imported.scheduleDate,date);assert.equal(r.imported.profiles[0].bedCheckNights[0].entries[0].status,"awake");
 assert.equal(r.imported.profiles[0].bedCheckNights[0].entries.length,1);
 data.profiles[0].formWorkspace.drafts[0].revision=-1;
 data.profiles[0].bedCheckNights[0].entries[0].source="staff-status-report";
 const blocked=inspectBackupImport(data);
 assert.ok(blocked.issues.some(i=>i.category==="Unfinished form drafts"));
 assert.ok(blocked.issues.some(i=>i.category==="Night charts"));
});
test("invalid member selection and ambiguous activity template identities fail closed",()=>{
 const data=fixture();
 assert.throws(()=>inspectBackupImport({...data,selectedProfileId:"missing"}),/selected member/);
 assert.throws(()=>inspectBackupImport({...data,templates:[{id:"duplicate"},{id:"duplicate"}]}),/duplicate activity template/);
 assert.throws(()=>inspectBackupImport({...data,templates:[{}]}),/missing or duplicate activity template/);
});
