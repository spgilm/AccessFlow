import test from "node:test";import assert from "node:assert/strict";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildBackupPayload} from "../src/utils/exportHelpers.js";
import {createCareObservation} from "../src/utils/careObservations.js";
import {recordMeasurement,emptyTracking} from "../src/utils/tracking.js";
import {correctMeasurement} from "../src/utils/trackingHistory.js";
import {saveUnitNight,appendBedCheck,nightSlots} from "../src/utils/unitBedChecks.js";
import {createSubmission} from "../src/utils/conditionalForms.js";
import {conditionalFormTemplates} from "../src/data/conditionalFormTemplates.js";
const date="2026-12-06";
function fixture(){
 const row=createCareObservation({id:"care",kind:"drink",status:"drank",source:"observed",occurredAt:100,recordedAt:101,notes:"Original",quantity:{value:200,unit:"mL"}});
 const form=createSubmission(conditionalFormTemplates[0],{meal:"breakfast",participated:"yes",consumption:80,assistance:"independent"},{id:"form",recordedAt:101});
 let tracking=recordMeasurement(emptyTracking(),{id:"m",kind:"fluid-intake",value:250,unit:"mL",occurredAt:100,recordedAt:101});
 tracking=correctMeasurement(tracking,"m",{id:"c1",value:300,unit:"mL",now:105,reason:"Review"});
 tracking=correctMeasurement(tracking,"m",{id:"c2",value:350,unit:"mL",now:110,reason:"Further review"});
 let profiles=saveUnitNight([{id:"a",name:"A",careObservations:[row],formSubmissions:[form],tracking}],[{memberId:"a",start:"20:00",end:"21:00",interval:15}],date,"Unit A",100);
 const slot=nightSlots(profiles[0].bedCheckNights[0])[0];
 profiles=appendBedCheck(profiles,"a",date,{id:"bed",scheduledFor:slot,status:"awake",staff:"AB"},slot);
 return {profiles,templates:[],selectedProfileId:"a",documentationDate:date,scheduleDate:"2026-12-07",mode:"staff",studentViewMode:"schedule"};
}
test("portable historical round trip preserves separate dates, quantities, corrections, form and bed-check observations",()=>{
 const data=fixture(),payload=JSON.parse(JSON.stringify(buildBackupPayload(data))),review=inspectBackupImport(payload.data);
 assert.equal(payload.data.scheduleDate,"2026-12-07");assert.equal(review.excluded,0,JSON.stringify(review.issues));
 const saved=review.imported.profiles[0],original=data.profiles[0];
 for(const key of ["careObservations","formSubmissions","tracking","bedCheckNights"])assert.deepEqual(saved[key],original[key]);
 const again=inspectBackupImport(JSON.parse(JSON.stringify(buildBackupPayload(review.imported))).data);
 assert.equal(again.excluded,0);assert.deepEqual(again.imported,review.imported);
});
test("retained fields cannot silently disappear or change, including answers and source metadata",()=>{
 const data=fixture(),p=data.profiles[0];p.careObservations[0].status="none";p.formSubmissions[0].answers["support-detail"]="Hidden";p.bedCheckNights[0].entries[0].source="staff-status-report";p.tracking.measurements[0].recordedAt=99;
 const before=JSON.stringify(data),review=inspectBackupImport(data);assert.equal(JSON.stringify(data),before);
 for(const [category,field] of [["Care observations","quantity"],["Submitted forms","answers"],["Night charts","entries"],["Measurements","recordedAt"]])assert.ok(review.issues.some(i=>i.category===category&&i.reason.includes(field)),JSON.stringify(review.issues));
 assert.equal(review.imported.profiles[0].careObservations.length,1);
});
test("backward imported correction time is excluded and prevents a partial restore",()=>{
 const data=fixture();data.profiles[0].tracking.measurementCorrections[1].recordedAt=104;
 const review=inspectBackupImport(data);assert.ok(review.issues.some(i=>i.category==="Measurement corrections"));assert.equal(review.imported.profiles[0].tracking.measurementCorrections.length,1);
});
