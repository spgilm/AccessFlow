import test from "node:test";
import assert from "node:assert/strict";
import {saveUnitNight,appendBedCheck,unitNightRows,nightSlots,projectBedCheckProfiles,nextOutstandingCheck,bedCheckHistory,currentCheck,outstandingRounds,currentRound,matchesBedCheckFilter} from "../src/utils/unitBedChecks.js";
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

test("latest slot lookup preserves append order across interleaved corrections",()=>{
 const entries=Object.freeze([{id:"first",scheduledFor:10},{id:"other",scheduledFor:20},{id:"correction",scheduledFor:10}].map(Object.freeze));
 assert.equal(currentCheck({entries},10),entries[2]);
 assert.equal(currentCheck({entries},20),entries[1]);
 assert.equal(currentCheck({entries},30),undefined);
 assert.deepEqual(entries.map(e=>e.id),["first","other","correction"]);
});
test("current round and outstanding queue agree after explicit observation and LOA range",()=>{
 let p=saveUnitNight([{id:"a",name:"A"}],roster,date,unit,t);
 const slots=nightSlots(p[0].bedCheckNights[0]),now=slots.at(-1)+1000;
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:slots[0],status:"awake",staff:"AB"},now);
 p=appendBedCheck(p,"a",date,{id:"a2",scheduledFor:slots[2],status:"loa",staff:"AB",loaThroughEnd:true},now);
 const chart=unitNightRows(p,date,unit);
 assert.deepEqual(outstandingRounds(chart,now).map(([slot])=>slot),[slots[1]]);
 assert.equal(currentRound(chart,now)[0],slots[1]);
 assert.equal(p[0].bedCheckNights[0].entries.length,2);
});

test("review filters distinguish future slots, suggestions and confirmed observations",()=>{
 let p=saveUnitNight([{id:"a",name:"A"}],roster,date,unit,t);
 const slots=nightSlots(p[0].bedCheckNights[0]);
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:slots[0],status:"awake",staff:"AB"},slots[0]);
 const night=p[0].bedCheckNights[0],now=slots[1];
 assert.equal(matchesBedCheckFilter(night,slots[0],"recorded",now),true);
 assert.equal(matchesBedCheckFilter(night,slots[0],"pending",now),false);
 assert.equal(matchesBedCheckFilter(night,slots[1],"recorded",now),false);
 assert.equal(matchesBedCheckFilter(night,slots[1],"pending",now),true);
 assert.equal(matchesBedCheckFilter(night,slots[2],"pending",now),false);
 assert.equal(matchesBedCheckFilter(night,slots[2],"all",now),true);
 assert.equal(night.entries.length,1);
});
test("review filters exclude reported LOA coverage without counting it as a recorded check",()=>{
 let p=saveUnitNight([{id:"a",name:"A"}],roster,date,unit,t);
 const slots=nightSlots(p[0].bedCheckNights[0]);
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:slots[0],status:"loa",staff:"AB",loaThroughEnd:true},slots[0]);
 const night=p[0].bedCheckNights[0],now=slots[1];
 assert.equal(matchesBedCheckFilter(night,slots[0],"recorded",now),true);
 assert.equal(matchesBedCheckFilter(night,slots[1],"recorded",now),false);
 assert.equal(matchesBedCheckFilter(night,slots[1],"pending",now),false);
 assert.equal(matchesBedCheckFilter(night,slots[1],"all",now),true);
 assert.equal(night.entries.length,1);
});

test("overnight facade preserves domain function identities",async()=>{
 const api=await import("../src/utils/unitBedChecks.js");
 const validation=await import("../src/utils/bedCheckValidation.js");
 const queues=await import("../src/utils/bedCheckQueues.js");
 const rosterApi=await import("../src/utils/bedCheckRoster.js");
 const reports=await import("../src/utils/bedCheckReports.js");
 assert.equal(api.currentCheck,validation.currentCheck);
 assert.equal(api.matchesBedCheckFilter,queues.matchesBedCheckFilter);
 assert.equal(api.saveUnitNight,rosterApi.saveUnitNight);
 assert.equal(api.projectBedCheckProfiles,reports.projectBedCheckProfiles);
});
test("roster edits preserve saved historical charts and recorded observations",async()=>{
 const {saveUnitRoster}=await import("../src/utils/unitBedChecks.js");
 let p=saveUnitNight([{id:"a",name:"A"}],roster,date,unit,t);
 const slot=nightSlots(p[0].bedCheckNights[0])[0];
 p=appendBedCheck(p,"a",date,{id:"original",scheduledFor:slot,status:"asleep",staff:"AB"},slot+1000);
 const original=JSON.stringify(p[0].bedCheckNights);
 const changed=saveUnitRoster(p,roster,"Unit B");
 assert.equal(changed[0].bedCheckPreference.unit,"Unit B");
 assert.equal(JSON.stringify(changed[0].bedCheckNights),original);
 assert.equal(JSON.stringify(p[0].bedCheckNights),original);
});
