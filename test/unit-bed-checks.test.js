import test from "node:test";
import assert from "node:assert/strict";
import {createNightPlan,nightSlots,saveUnitNight,appendBedCheck,normalizeBedCheckNights,nightSummary,unitNightRows,defaultNightDate} from "../src/utils/unitBedChecks.js";
import {normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
const date="2026-12-06",unit="Unit A",profiles=[{id:"a",name:"A"},{id:"b",name:"B"},{id:"c",name:"C"}];
const roster=[{memberId:"a",start:"20:00",end:"06:00",interval:15},{memberId:"b",start:"21:00",end:"07:00",interval:30},{memberId:"c",start:"22:00",end:"06:00",interval:60}];
test("individual intervals, overnight inclusive endpoints and chronological unit rows",()=>{
 const saved=saveUnitNight(profiles,roster,date,unit);
 assert.deepEqual(saved.map(p=>nightSlots(p.bedCheckNights[0]).length),[41,21,9]);
 const chart=unitNightRows(saved,date,unit);
 assert.equal(chart.members.length,3);assert.equal(chart.rows[0][1].length,1);
 assert.equal(chart.rows.find(([t])=>t===saved[2].bedCheckNights[0].startAt)[1].length,3);
 assert.equal(unitNightRows(saved,date,"Other unit").rows.length,0);
 assert.throws(()=>saveUnitNight(saved,roster,date,unit));
 assert.equal(profiles[0].bedCheckNights,undefined);
});
test("recorded status, actual timestamps, correction history and source separation",()=>{
 const saved=saveUnitNight(profiles,roster,date,unit),night=saved[0].bedCheckNights[0],slot=night.startAt;
 const input={id:"check-1",scheduledFor:slot,status:"asleep",staff:"AB"};
 assert.throws(()=>appendBedCheck(saved,"a",date,input,slot-1));
 const first=appendBedCheck(saved,"a",date,input,slot+60000);
 assert.throws(()=>appendBedCheck(first,"a",date,{...input,id:"check-2",status:"loa"},slot+120000));
 const second=appendBedCheck(first,"a",date,{...input,id:"check-2",status:"loa",note:"Reported away"},slot+120000);
 assert.equal(second[0].bedCheckNights[0].entries[0].status,"asleep");
 assert.equal(second[0].bedCheckNights[0].entries[1].supersedes,"check-1");
 assert.equal(second[0].bedCheckNights[0].entries[1].source,"staff-status-report");
 assert.equal(nightSummary(second[0].bedCheckNights[0],slot+120000).observed,0);
 assert.equal(nightSummary(second[0].bedCheckNights[0],slot+120000).loa,1);
 assert.equal(appendBedCheck(second,"a",date,input,slot+120000),second);
 assert.equal(second[1],saved[1]);
});
test("plan and history survive imports and exports; malformed slot entries rejected",()=>{
 const saved=saveUnitNight(profiles,roster,date,unit),night=saved[0].bedCheckNights[0];
 const next=appendBedCheck(saved,"a",date,{id:"check-1",scheduledFor:night.startAt,status:"toilet",staff:"AB"},night.startAt+1000);
 const imported=normalizeImportedProfile(JSON.parse(JSON.stringify(next[0])));
 assert.deepEqual(imported.bedCheckNights,next[0].bedCheckNights);
 assert.equal(buildNormalizedWorkspaceExport({profiles:[imported]}).bedCheckNights.length,1);
 assert.equal(normalizeBedCheckNights([{...night,entries:[{id:"bad",scheduledFor:night.startAt+1000,recordedAt:night.startAt+2000,status:"asleep",staff:"AB"}]}])[0].entries.length,0);
});
test("invalid dates, intervals, equal endpoints and duplicate roster members are rejected",()=>{
 const plan={...roster[0],date,unit};
 for(const patch of [{date:"2026-02-30"},{interval:20},{end:"20:00"},{unit:" "}])assert.throws(()=>createNightPlan({...plan,...patch}));
 assert.throws(()=>saveUnitNight(profiles,[roster[0],roster[0]],date,unit));
 assert.equal(defaultNightDate(new Date(2026,11,7,3).getTime()),date);
});
