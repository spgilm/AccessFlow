import test from "node:test";
import assert from "node:assert/strict";
import { convertMeasurement, createMeasurement, totalMeasurements } from "../src/utils/measurement.js";
import { emptyTracking, normalizeTracking, recordMeasurement, startEventTimer, stopEventTimer, elapsedMilliseconds, formatDuration, addCounter, adjustCounter } from "../src/utils/tracking.js";
test("US and UK fluid ounces remain distinct; round trips preserve value",()=>{
  assert.equal(convertMeasurement(8,"us_fl_oz","mL"),236.5882365);
  assert.equal(convertMeasurement(1,"imperial_fl_oz","mL"),28.4130625);
  assert.ok(Math.abs(convertMeasurement(convertMeasurement(12,"us_fl_oz","mL"),"mL","us_fl_oz")-12)<1e-10);
  assert.equal(convertMeasurement(32,"F","C"),0);
  assert.ok(Math.abs(convertMeasurement(100,"C","F")-212)<1e-10);
});
test("invalid inputs and incompatible dimensions rejected",()=>{
  for(const value of ["",null,NaN,Infinity,-1]) assert.throws(()=>createMeasurement(value,"mL"));
  assert.throws(()=>convertMeasurement(1,"oz","mL"));
  assert.throws(()=>createMeasurement(1,"toString"));
  assert.throws(()=>totalMeasurements([],"C"));
});
test("mixed measurements retain originals and sum canonically",()=>{
  let s=emptyTracking();
  s=recordMeasurement(s,{id:"a",kind:"fluid-intake",value:8,unit:"us_fl_oz",occurredAt:1});
  s=recordMeasurement(s,{id:"b",kind:"fluid-intake",value:100,unit:"mL",occurredAt:2});
  assert.equal(s.measurements[0].originalUnit,"us_fl_oz");
  assert.equal(totalMeasurements(s.measurements,"mL"),336.5882365);
  assert.equal(recordMeasurement(s,{id:"a",kind:"fluid-intake",value:8,unit:"us_fl_oz",occurredAt:1}),s);
  assert.throws(()=>recordMeasurement(s,{id:"bad",kind:"fluid-intake",value:2,unit:"kg",occurredAt:1}));
});
test("timers survive serialization, support concurrency, and stop once",()=>{
  let s=startEventTimer(emptyTracking(),{id:"a",label:"Behavior",now:1000});
  s=startEventTimer(s,{id:"b",label:"Activity",now:1500});
  s=normalizeTracking(JSON.parse(JSON.stringify(s)));
  assert.equal(elapsedMilliseconds(s.timers[0],4500),3500);
  assert.throws(()=>stopEventTimer(s,"a",500));
  s=stopEventTimer(s,"a",5000);
  assert.equal(elapsedMilliseconds(s.timers[0],9000),4000);
  assert.equal(s.timers[1].endedAt,null);
  assert.equal(stopEventTimer(s,"a",6000),s);
  assert.equal(formatDuration(3661000),"01:01:01");
});
test("counter corrections never go below zero and persist",()=>{
  let s=addCounter(emptyTracking(),{id:"c",label:"Events",now:1});
  assert.equal(adjustCounter(s,"c",-1,2),s);
  s=adjustCounter(s,"c",1,3);
  s=adjustCounter(s,"c",1,4);
  s=normalizeTracking(JSON.parse(JSON.stringify(s)));
  s=adjustCounter(s,"c",-1,5);
  assert.equal(s.counters[0].count,1);
  assert.equal(s.counters[0].updatedAt,5);
});
test("legacy profiles and malformed imports normalize safely",()=>{
  assert.deepEqual(normalizeTracking(undefined),emptyTracking());
  const s=normalizeTracking({unitSystem:"bad",measurements:[null,{id:"x",kind:"fluid-intake",originalValue:3,originalUnit:"kg",occurredAt:0}],timers:[{id:"t",label:"bad",startedAt:10,endedAt:5}],counters:[{id:"c",label:"bad",count:-1,updatedAt:0}]});
  assert.deepEqual(s,emptyTracking());
});
