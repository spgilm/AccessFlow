import test from "node:test";
import assert from "node:assert/strict";
import { emptyTracking, normalizeTracking, recordMeasurement, addCounter, adjustCounter } from "../src/utils/tracking.js";
import { addContainerPreset, containerQuantity, correctMeasurement, effectiveMeasurements } from "../src/utils/trackingHistory.js";
import { recordsInWindow, reportingWindow, residentialMeasurements } from "../src/utils/residentialReporting.js";
import { createMeasurement } from "../src/utils/measurement.js";
test("overnight and day windows use start inclusive and end exclusive",()=>{
  const start=new Date(2026,11,8,23).getTime(),end=new Date(2026,11,9,7).getTime();
  assert.deepEqual(reportingWindow("2026-12-08","overnight"),{start,end});
  const rows=[start-1,start,end-1,end].map(occurredAt=>({occurredAt}));
  assert.deepEqual(recordsInWindow(rows,"2026-12-08","overnight"),rows.slice(1,3));
  assert.equal(reportingWindow("2026-12-08","day").end,new Date(2026,11,9).getTime());
  assert.throws(()=>reportingWindow("2026-02-30","day"));
});
test("presets retain original capacity and fraction after backup",()=>{
  let s=addContainerPreset(emptyTracking(),{id:"cup",label:"Cup",capacity:8,unit:"us_fl_oz"});
  s=normalizeTracking(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(containerQuantity(s.containerPresets[0],0.5),{value:4,unit:"us_fl_oz"});
  assert.throws(()=>addContainerPreset(s,{id:"bad",label:"Bad",capacity:0,unit:"mL"}));
});
test("legacy counter migrates without inventing occurrence timestamps",()=>{
  let s=normalizeTracking({counters:[{id:"c",label:"Events",count:7,updatedAt:100}]});
  assert.equal(s.counters[0].baselineCount,7);assert.deepEqual(s.counters[0].adjustments,[]);
  s=adjustCounter(s,"c",1,200,{id:"plus"});s=adjustCounter(s,"c",-1,300,{id:"minus",reason:"Duplicate tap"});
  s=normalizeTracking(JSON.parse(JSON.stringify(s)));
  assert.equal(s.counters[0].count,7);assert.equal(s.counters[0].adjustments[1].reason,"Duplicate tap");
  assert.equal(s.counters[0].adjustments[0].occurredAt,200);
  assert.equal(adjustCounter(s,"c",1,200,{id:"plus"}),s);
});
test("measurement correction preserves original row, latest value and history",()=>{
  let s=recordMeasurement(emptyTracking(),{id:"m",kind:"fluid-intake",value:8,unit:"us_fl_oz",occurredAt:100});
  s=correctMeasurement(s,"m",{id:"a",value:100,unit:"mL",now:200,reason:"Correction"});
  s=correctMeasurement(s,"m",{id:"b",value:125,unit:"mL",now:300,reason:"Verified amount"});
  s=normalizeTracking(JSON.parse(JSON.stringify(s)));
  assert.equal(s.measurements[0].originalValue,8);assert.equal(s.measurementCorrections.length,2);
  assert.equal(effectiveMeasurements(s)[0].normalizedValue,125);assert.equal(effectiveMeasurements(s)[0].occurredAt,100);
  assert.throws(()=>correctMeasurement(s,"m",{id:"bad",value:1,unit:"kg",now:400,reason:"Bad unit"}));
  assert.throws(()=>correctMeasurement(s,"m",{id:"bad",value:1,unit:"mL",now:400,reason:""}));
});
test("meal quantity projected once without creating duplicate stored measurement",()=>{
  const s=recordMeasurement(emptyTracking(),{id:"m",kind:"fluid-intake",value:50,unit:"mL",occurredAt:100});
  const form={id:"form",templateId:"meal-observation",templateVersion:1,recordedAt:200,answers:{participated:"yes",fluid:createMeasurement(8,"us_fl_oz")}};
  const rows=residentialMeasurements({formSubmissions:[form,form,{...form,id:"custom",templateId:"custom"}]},s);
  assert.equal(rows.length,2);assert.equal(rows[1].normalizedValue,236.5882365);assert.equal(rows[1].source,"form");
  assert.equal(s.measurements.length,1);assert.equal(rows[1].submissionId,"form");
});
