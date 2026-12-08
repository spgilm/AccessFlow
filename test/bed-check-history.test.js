import test from "node:test";
import assert from "node:assert/strict";
import {createNightPlan,nightSlots,saveUnitNight,appendBedCheck,previousUnitRoster,bedCheckHistory,precedingNightDate,carriedCheck} from "../src/utils/unitBedChecks.js";
import {buildHandoffReport} from "../src/utils/handoffReport.js";
const roster=[{memberId:"a",start:"20:00",end:"06:00",interval:15}],unit="Unit A";
const p=[{id:"a",name:"A"},{id:"b",name:"B"}];
test("copy most recent unit roster only, including historical intervals but no entries",()=>{
 let profiles=saveUnitNight(p,[...roster,{...roster[0],memberId:"b"}],"2026-12-01",unit);
 profiles=saveUnitNight(profiles,[{...roster[0],interval:30}],"2026-12-03",unit);
 assert.deepEqual(previousUnitRoster(profiles,"2026-12-04",unit),{date:"2026-12-03",roster:[{...roster[0],interval:30}]});
 assert.deepEqual(previousUnitRoster(profiles,"2026-12-01",unit),{date:"",roster:[]});
});
test("history counts only explicit latest observations, not suggestions or LOA ranges",()=>{
 let profiles=saveUnitNight(p,roster,"2026-12-01",unit);
 profiles=saveUnitNight(profiles,roster,"2026-12-08",unit);
 const n=profiles[0].bedCheckNights[1],t=nightSlots(n),now=t.at(-1)+1000;
 profiles=appendBedCheck(profiles,"a",n.date,{id:"a1",scheduledFor:t[0],status:"awake",staff:"AB"},now);
 profiles=appendBedCheck(profiles,"a",n.date,{id:"a2",scheduledFor:t[0],status:"asleep",staff:"AB",note:"Correction"},now+1);
 profiles=appendBedCheck(profiles,"a",n.date,{id:"a3",scheduledFor:t[2],status:"loa",loaThroughEnd:true,staff:"AB"},now+2);
 const week=bedCheckHistory(profiles,unit,n.date,"week",now+2),month=bedCheckHistory(profiles,unit,n.date,"month",now+2);
 assert.equal(week.members[0].nights,1);assert.equal(month.members[0].nights,2);
 assert.equal(week.members[0].asleep,1);assert.equal(week.members[0].awake,0);
 assert.equal(week.members[0].loaRangeDue,38);assert.equal(week.members[0].actionableDue,1);
 assert.equal(week.members[0].scheduled,41);
 assert.equal(carriedCheck(profiles[0].bedCheckNights[1],t[1]).status,"asleep");
});
test("morning handoff includes prior night separately from selected date",()=>{
 const profiles=saveUnitNight(p,roster,"2026-12-07",unit);
 const report=buildHandoffReport({profile:profiles[0],activities:[],dailyNote:{date:"2026-12-08"},progressGoals:[]});
 assert.match(report,/Morning handoff — prior night starting 2026-12-07/);
 assert.equal(precedingNightDate("2026-01-01"),"2025-12-31");
});
test("DST elapsed intervals distinguish repeated hours and reject nonexistent local boundaries",()=>{
 const old=process.env.TZ;process.env.TZ="America/New_York";
 try{
  const fall=createNightPlan({date:"2026-10-31",unit,start:"20:00",end:"06:00",interval:60});
  const spring=createNightPlan({date:"2026-03-07",unit,start:"20:00",end:"06:00",interval:60});
  assert.equal(nightSlots(fall).length,12);assert.equal(nightSlots(spring).length,10);
  const repeated=nightSlots(fall).filter(t=>new Date(t).getHours()===1);
  assert.equal(repeated.length,2);assert.notEqual(new Date(repeated[0]).getTimezoneOffset(),new Date(repeated[1]).getTimezoneOffset());
  assert.throws(()=>createNightPlan({date:"2026-03-08",unit,start:"02:30",end:"06:00",interval:15}));
 }finally{if(old===undefined)delete process.env.TZ;else process.env.TZ=old;}
});
