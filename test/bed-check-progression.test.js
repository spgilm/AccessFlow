import test from "node:test";
import assert from "node:assert/strict";
import {saveUnitNight,appendBedCheck,unitNightRows,nightSlots,filterNightChart,outstandingRoundFor,unitOutstandingSummary} from "../src/utils/unitBedChecks.js";
const date="2026-12-06",unit="Unit A",roster=[{memberId:"a",start:"20:00",end:"21:00",interval:15},{memberId:"b",start:"20:00",end:"21:00",interval:30}];
test("pinned round advances only after explicit check and retains earlier outstanding work",()=>{
 let p=saveUnitNight([{id:"a",name:"A"},{id:"b",name:"B"}],roster,date,unit);
 const slots=nightSlots(p[0].bedCheckNights[0]),now=slots.at(-1)+1000;
 const view=()=>filterNightChart(unitNightRows(p,date,unit),"a");
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:slots[0],status:"awake",staff:"AB"},now);
 assert.equal(outstandingRoundFor(view(),slots[2],now)[0],slots[2]);
 p=appendBedCheck(p,"a",date,{id:"a2",scheduledFor:slots[2],status:"asleep",staff:"AB"},now);
 assert.equal(outstandingRoundFor(view(),slots[2],now)[0],slots[3]);
 assert.equal(outstandingRoundFor(view(),slots.at(-1)+1,now)[0],slots[1]);
 assert.equal(unitOutstandingSummary(view(),now).checkCount,3);
 assert.equal(unitOutstandingSummary(unitNightRows(p,date,unit),now).checkCount,6);
 assert.equal(view().members.length,1);
});
