import test from "node:test";
import assert from "node:assert/strict";
import {saveUnitNight,appendBedCheck,unitNightRows,unitOutstandingSummary,matrixNeighbor,bedCheckNightTrend,nightSlots} from "../src/utils/unitBedChecks.js";
import {createCareObservation} from "../src/utils/careObservations.js";
import {appendCareReviewEvent,careSnapshot} from "../src/utils/careReviewEvents.js";
import {timestampedCareReport} from "../src/utils/residentialReporting.js";
const date="2026-12-06",unit="Unit A",roster=[{memberId:"a",start:"20:00",end:"06:00",interval:15},{memberId:"b",start:"21:00",end:"07:00",interval:30}];
test("outstanding queue excludes LOA range but not Awake suggestions; historical totals balance",()=>{
 let p=saveUnitNight([{id:"a",name:"A"},{id:"b",name:"B"}],roster,date,unit);
 const a=nightSlots(p[0].bedCheckNights[0]),b=nightSlots(p[1].bedCheckNights[0]),now=b.at(-1)+1000;
 p=appendBedCheck(p,"a",date,{id:"a1",scheduledFor:a[0],status:"awake",staff:"AB"},now);
 p=appendBedCheck(p,"b",date,{id:"b1",scheduledFor:b[0],status:"loa",loaThroughEnd:true,staff:"AB"},now);
 const q=unitOutstandingSummary(unitNightRows(p,date,unit),now);
 assert.equal(q.checkCount,40);assert.equal(q.roundCount,40);assert.equal(q.earliest,a[1]);assert.equal(q.members[1].count,0);
 const [r]=bedCheckNightTrend(p,unit,date,"week",now);
 assert.equal(r.awake,1);assert.equal(r.asleep,0);assert.equal(r.loaRangeDue,20);
 assert.equal(r.scheduled,r.awake+r.asleep+r.otherObserved+r.loaEntries+r.loaRangeDue+r.notObserved+r.outstanding+r.upcoming);
});
test("directional matrix navigation skips unscheduled cells and never wraps",()=>{
 const cells=[{row:1,column:1},{row:2,column:1},{row:3,column:1},{row:3,column:3},{row:5,column:3}];
 assert.equal(matrixNeighbor(cells,cells[2],"ArrowRight"),cells[3]);
 assert.equal(matrixNeighbor(cells,cells[3],"ArrowDown"),cells[4]);
 assert.equal(matrixNeighbor(cells,cells[4],"ArrowDown"),null);
 assert.equal(matrixNeighbor(cells,cells[3],"Home"),cells[2]);
 assert.equal(matrixNeighbor(cells,cells[2],"End"),cells[3]);
});
test("recorded-time care snapshot excludes late entries and uses only eligible amendment versions",()=>{
 const now=Date.UTC(2026,11,8,15),make=(id,recordedAt)=>createCareObservation({id,kind:"drink",source:"observed",status:"drank",occurredAt:now,recordedAt,quantity:{value:250,unit:"mL"}});
 let p={careObservations:[make("a",now),make("b",now+1000)]};
 p=appendCareReviewEvent(p,{id:"am1",type:"quantitative-amendment",observationId:"a",field:"quantity",value:{originalValue:300,originalUnit:"mL"},version:1,supersedes:null,note:"Correction",recordedAt:now+500});
 assert.equal(careSnapshot(p,now).original.length,1);
 assert.equal(careSnapshot(p,now).amended[0].quantity.normalizedValue,250);
 const r=timestampedCareReport(p,date,"all","mL",now+500);
 assert.equal(r.originalTotals.observed.total,250);assert.equal(r.amendedTotals.observed.total,300);assert.equal(r.reviews.length,1);
 assert.equal(careSnapshot(p,now+1000).original.length,2);
});
