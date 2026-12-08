import test from "node:test";
import assert from "node:assert/strict";
import { defaultCareSchedule,validateCareSchedule,normalizeCareSchedule,reportingWindow,recordsInWindow,bedCheckSlots,completedBedCheckInput,parseMinute,minuteLabel } from "../src/utils/careSchedule.js";
import { appendCareObservation,normalizeCareObservations } from "../src/utils/careObservations.js";
function custom(){const s=defaultCareSchedule();s.shifts[2]={id:"overnight",label:"Night",startMinute:1320,endMinute:360};s.bedCheckInterval=120;return s;}
test("custom overnight reporting uses selected start date and half-open bounds",()=>{
 const s=validateCareSchedule(custom()),start=new Date(2026,11,8,22).getTime(),end=new Date(2026,11,9,6).getTime();
 assert.deepEqual(reportingWindow("2026-12-08","overnight",s),{start,end});
 assert.deepEqual(recordsInWindow([start-1,start,end-1,end].map(occurredAt=>({occurredAt})),"2026-12-08","overnight","occurredAt",s),[{occurredAt:start},{occurredAt:end-1}]);
 assert.equal(parseMinute(minuteLabel(1320)),1320);
 assert.throws(()=>parseMinute("24:00"));
});
test("invalid imported schedule falls back safely; zero disables check planning",()=>{
 const s=custom();s.shifts[2].endMinute=s.shifts[2].startMinute;
 assert.throws(()=>validateCareSchedule(s));
 assert.deepEqual(normalizeCareSchedule(s),defaultCareSchedule());
 assert.deepEqual(bedCheckSlots("2026-12-08",defaultCareSchedule(),[],Date.now()),[]);
});
test("scheduled bed checks remain derived until a staff member records completion",()=>{
 const s=custom(),now=new Date(2026,11,9,1).getTime();
 const slots=bedCheckSlots("2026-12-08",s,[],now);
 assert.deepEqual(slots.map(x=>x.status),["due","due","upcoming","upcoming"]);
 assert.throws(()=>completedBedCheckInput(slots[2],now));
 const input=completedBedCheckInput(slots[1],now);
 let profile=appendCareObservation({},input,"staff");
 profile={...profile,careObservations:normalizeCareObservations(JSON.parse(JSON.stringify(profile.careObservations)))};
 assert.equal(profile.careObservations[0].scheduledFor,slots[1].scheduledFor);
 assert.equal(bedCheckSlots("2026-12-08",s,profile.careObservations,now)[1].status,"recorded");
 assert.equal(appendCareObservation(profile,{...input,id:"duplicate"},"staff"),profile);
 assert.throws(()=>appendCareObservation({careSelfReportEnabled:true},{...input,source:"member"},"member"));
});
