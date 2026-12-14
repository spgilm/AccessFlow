import test from "node:test";
import assert from "node:assert/strict";
import {inspectBackupImport,normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {emptyTracking,recordMeasurement,startEventTimer,stopEventTimer,addCounter,adjustCounter} from "../src/utils/tracking.js";
import {correctMeasurement} from "../src/utils/trackingHistory.js";
const copy=x=>JSON.parse(JSON.stringify(x));
const preview=(p,q)=>inspectBackupImport({profiles:[q],templates:[]},{currentProfiles:[p]});
const date="2026-12-11";
function fixture(){
 let tracking=recordMeasurement(emptyTracking(),{id:"m",kind:"fluid-intake",value:250,unit:"mL",occurredAt:10,recordedAt:11});
 tracking=correctMeasurement(tracking,"m",{id:"correction",value:300,unit:"mL",now:12,reason:"Original reason"});
 tracking=startEventTimer(tracking,{id:"timer",label:"Fictional timer",now:20});
 tracking=addCounter(tracking,{id:"counter",label:"Fictional count",now:30});
 tracking=adjustCounter(tracking,"counter",1,31,{id:"first"});
 return normalizeImportedProfile({id:"member",name:"Demo",tracking,supportEvents:[{id:"event",label:"Original support message"}],supportObservations:[{id:"observation",whatHappened:"Original support observation"}],checkIns:[{id:"check",feeling:"Original feeling"}],sessionNotes:[{id:"session",focus:"Original session"}],documentationByDate:{[date]:{date,observation:"Original editable note"}}});
}
test("retained measurement and saved communication/documentation identities reject changed snapshots",()=>{
 const p=fixture();
 for(const [category,mutate] of [
  ["Measurements",x=>{const row=x.tracking.measurements[0];row.originalValue=275;row.normalizedValue=275;}],
  ["Measurement corrections",x=>x.tracking.measurementCorrections[0].reason="Changed reason"],
  ["Support and communication events",x=>x.supportEvents[0].label="Changed message"],
  ["Support observations",x=>x.supportObservations[0].whatHappened="Changed support"],
  ["Member check-ins",x=>x.checkIns[0].feeling="Changed feeling"],
  ["Saved session notes",x=>x.sessionNotes[0].focus="Changed session"]
 ]){
  const q=copy(p);mutate(q);
  const incoming=inspectBackupImport({profiles:[q],templates:[]});
  assert.equal(incoming.excluded,0,JSON.stringify(incoming.issues));
  const result=preview(p,q);
  assert.ok(result.issues.some(i=>i.category===category+" replacement"),category);
  assert.doesNotMatch(JSON.stringify(result.issues),/Changed reason|Changed message|Changed support|Changed feeling|Changed session/);
 }
});
test("valid timer stop and counter append preserve original tracking history; rewriting a stop or adjustment is blocked",()=>{
 const p=fixture();
 let tracking=stopEventTimer(p.tracking,"timer",40);
 tracking=adjustCounter(tracking,"counter",1,41,{id:"second"});
 const next={...p,tracking};
 assert.equal(preview(p,next).excluded,0,JSON.stringify(preview(p,next).issues));
 const reopened=copy(next);reopened.tracking.timers[0].endedAt=null;
 assert.ok(preview(next,reopened).issues.some(i=>i.category==="Event timers replacement"));
 const rewritten=copy(next);rewritten.tracking.counters[0].adjustments[0].reason="Changed";
 assert.ok(preview(next,rewritten).issues.some(i=>i.category==="Counter adjustments replacement"));
 const rollback=preview(next,p);
 assert.ok(rollback.historicalReplacement.omitted>=1);
 const baseline=copy(p);baseline.tracking.counters[0].baselineCount=2;baseline.tracking.counters[0].count=3;
 assert.ok(preview(p,baseline).issues.some(i=>i.category==="Counters replacement"));
});
test("editable daily notes disclose changed and omitted dates, while ambiguous saved identities block restore",()=>{
 const p=fixture(),q=copy(p);q.documentationByDate[date].observation="Edited note";
 q.notes="Editable profile settings";q.tracking.unitSystem="metric";
 let r=preview(p,q);
 assert.equal(r.excluded,0);assert.equal(r.historicalReplacement.editableDailyNotes.changed,1);
 assert.equal(r.historicalReplacement.omitted,0);
 delete q.documentationByDate[date];r=preview(p,q);
 assert.equal(r.excluded,0);assert.equal(r.historicalReplacement.editableDailyNotes.omitted,1);
 q.supportEvents.push(copy(q.supportEvents[0]));
 assert.ok(preview(p,q).issues.some(i=>i.category==="Support and communication events"));
 q.supportEvents=[];r=preview(p,q);
 assert.equal(r.excluded,0);assert.equal(r.historicalReplacement.omitted,1);
 const other={...p,id:"other",name:"Other"};
 assert.equal(preview(p,other).excluded,0);
});
