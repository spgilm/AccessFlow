import test from "node:test";
import assert from "node:assert/strict";
import {saveUnitNight,appendBedCheck,unitNightRows,nightSlots,projectBedCheckProfiles,nextOutstandingCheck,bedCheckHistory} from "../src/utils/unitBedChecks.js";
const date="2026-12-06",unit="Unit A",roster=[{memberId:"a",start:"20:00",end:"21:00",interval:15}];
const t=new Date(2026,11,6,12).getTime();
test("recorded-time projection retains original until correction timestamp and excludes later chart creation",()=>{
 let p=saveUnitNight([{id:"a",name:"A"}],roster,date,unit,t);
 const slots=nightSlots(p[0].bedCheckNights[0]),now=slots.at(-1)+1000;
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:slots[0],status:"awake",staff:"AB"},now);
 p=appendBedCheck(p,"a",date,{id:"a2",scheduledFor:slots[0],status:"asleep",staff:"AB",note:"Correction"},now+1000);
 assert.equal(projectBedCheckProfiles(p,t-1)[0].bedCheckNights.length,0);
 const before=bedCheckHistory(projectBedCheckProfiles(p,now),unit,date,"week",now);
 assert.equal(before.members[0].awake,1);assert.equal(before.members[0].asleep,0);
 const after=bedCheckHistory(projectBedCheckProfiles(p,now+1000),unit,date,"week",now+1000);
 assert.equal(after.members[0].awake,0);assert.equal(after.members[0].asleep,1);
 assert.equal(p[0].bedCheckNights[0].entries.length,2);
});
test("matrix next outstanding wraps around without selecting current or treating suggestions as completed",()=>{
 let p=saveUnitNight([{id:"a",name:"A"}],roster,date,unit,t);
 const slots=nightSlots(p[0].bedCheckNights[0]),now=slots.at(-1)+1000;
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:slots[0],status:"awake",staff:"AB"},now);
 const chart=unitNightRows(p,date,unit);
 assert.equal(nextOutstandingCheck(chart,{memberId:"a",slot:slots.at(-1)},now).slot,slots[1]);
 assert.equal(nextOutstandingCheck(chart,{memberId:"a",slot:slots[1]},now).slot,slots[2]);
 assert.equal(nextOutstandingCheck(chart,{memberId:"a",slot:slots[1]},slots[1]),null);
});
