import test from "node:test";
import assert from "node:assert/strict";
import { createCareObservation, appendCareObservation, normalizeCareObservations, careTimeline, careSourceGroup } from "../src/utils/careObservations.js";
const sample={id:"care-a",kind:"drink",source:"member",status:"drank",occurredAt:100,recordedAt:200,quantity:{value:8,unit:"us_fl_oz"}};
test("member source stays distinct and normalized quantities survive round trip",()=>{
  const row=createCareObservation(sample);
  assert.equal(row.source,"member");
  assert.equal(row.quantity.normalizedValue,236.5882365);
  assert.deepEqual(normalizeCareObservations(JSON.parse(JSON.stringify([row,row]))),[row]);
  assert.equal(careSourceGroup("reported"),"self-report");
  assert.equal(careSourceGroup("observed"),"observed");
});
test("member reporting is opt-in and cannot impersonate staff",()=>{
  assert.throws(()=>appendCareObservation({},sample,"member"));
  const p={careSelfReportEnabled:true};
  assert.throws(()=>appendCareObservation(p,{...sample,source:"observed"},"member"));
  assert.throws(()=>appendCareObservation(p,sample,"staff"));
  assert.throws(()=>createCareObservation({...sample,kind:"bed-check",status:"completed"}));
  const next=appendCareObservation(p,sample,"member");
  assert.equal(next.careObservations.length,1);
  assert.equal(appendCareObservation(next,sample,"member"),next);
});
test("unknown observations are not zero quantities; future and invalid values rejected",()=>{
  assert.equal(createCareObservation({...sample,status:"unknown"}).quantity,undefined);
  assert.throws(()=>createCareObservation({...sample,occurredAt:201}));
  assert.throws(()=>createCareObservation({...sample,quantity:{value:8,unit:"kg"}}));
  assert.throws(()=>createCareObservation({...sample,kind:"sleep",status:"slept",sleepMinutes:1441}));
  assert.throws(()=>createCareObservation({...sample,kind:"meal",status:"ate",mealPercent:101}));
});
test("form timeline projects once without altering legacy provenance",()=>{
  const form={id:"f",templateId:"bowel-observation",templateVersion:1,recordedAt:200,answers:{status:"none"}};
  const profile={careObservations:[createCareObservation(sample)],formSubmissions:[form,form]};
  const rows=careTimeline(profile);
  assert.equal(rows.length,2);
  assert.equal(rows[0].source,"unspecified");
  assert.equal(rows[0].status,"none");
  assert.equal(profile.careObservations.length,1);
});
