import test from "node:test";
import assert from "node:assert/strict";
import {defaultCareSchedule,reportingWindow,appendCareScheduleRevision,careScheduleAt,normalizeCareScheduleRevisions} from "../src/utils/careSchedule.js";
test("saved schedule zone preserves boundaries independently of device zone and handles DST",()=>{
 const schedule={...defaultCareSchedule(),zone:"America/New_York"};
 assert.equal(reportingWindow("2026-12-08","morning",schedule).start,Date.UTC(2026,11,8,12));
 const spring=reportingWindow("2026-03-08","day",schedule),fall=reportingWindow("2026-11-01","day",schedule);
 assert.equal(spring.end-spring.start,23*3600000);
 assert.equal(fall.end-fall.start,25*3600000);
 const gap={...schedule,shifts:schedule.shifts.map(s=>s.id==="morning"?{...s,startMinute:150}:s)};
 assert.equal(reportingWindow("2026-03-08","morning",gap).start,Date.UTC(2026,2,8,7,30));
 const repeated={...schedule,shifts:schedule.shifts.map(s=>s.id==="morning"?{...s,startMinute:90}:s)};
 assert.equal(reportingWindow("2026-11-01","morning",repeated).start,Date.UTC(2026,10,1,5,30));
});
test("future effective replacement preserves zone and previous recorded projection",()=>{
 const t=Date.UTC(2026,11,8,15),date="2026-12-12",schedule={...defaultCareSchedule(),zone:"America/New_York"};
 const p=appendCareScheduleRevision({}, {id:"v1",effectiveDate:date,recordedAt:t,reason:"Future plan",schedule});
 const q=appendCareScheduleRevision(p,{id:"v2",effectiveDate:date,recordedAt:t+1,reason:"Replacement",schedule:{...schedule,zone:"America/Los_Angeles"}});
 assert.equal(careScheduleAt(q,date,t).schedule.zone,"America/New_York");
 assert.equal(careScheduleAt(q,date).schedule.zone,"America/Los_Angeles");
 assert.equal(careScheduleAt(q,"2026-12-11").revision,null);
 assert.deepEqual(normalizeCareScheduleRevisions(JSON.parse(JSON.stringify(q.careScheduleRevisions))),q.careScheduleRevisions);
});
