import test from "node:test";
import assert from "node:assert/strict";
import {defaultCareSchedule,appendCareScheduleRevision,careScheduleAt,normalizeCareScheduleRevisions,recordedThrough} from "../src/utils/careSchedule.js";
import {normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
const t=Date.UTC(2026,11,8,15),schedule={...defaultCareSchedule(),zone:"America/New_York"};
const date="2026-12-12",input={id:"r1",effectiveDate:date,recordedAt:t,reason:"Future plan",schedule};
test("cancellation preserves prior plan as of earlier cutoff and suppresses all versions for that effective date",()=>{
 let p=appendCareScheduleRevision({id:"p",name:"Example"},input);
 p=appendCareScheduleRevision(p,{...input,id:"r2",recordedAt:t+1});
 assert.throws(()=>appendCareScheduleRevision(p,{id:"stale",action:"cancel",targetId:"r1",effectiveDate:date,recordedAt:t+2,reason:"Stale"}));
 p=appendCareScheduleRevision(p,{id:"c1",action:"cancel",targetId:"r2",effectiveDate:date,recordedAt:t+2,reason:"Plan canceled",reviewer:"Casey"});
 assert.equal(careScheduleAt(p,date,t+1).revision.id,"r2");
 assert.equal(careScheduleAt(p,date,t+2).revision,null);
 assert.equal(p.careScheduleRevisions[2].reviewerAttribution,"self-entered");
 assert.deepEqual(normalizeCareScheduleRevisions(JSON.parse(JSON.stringify(p.careScheduleRevisions))),p.careScheduleRevisions);
 const imported=normalizeImportedProfile(p);
 assert.equal(buildNormalizedWorkspaceExport({profiles:[imported]}).careScheduleRevisions.length,3);
 p=appendCareScheduleRevision(p,{...input,id:"r3",recordedAt:t+3});
 assert.equal(careScheduleAt(p,date).revision.id,"r3");
 assert.throws(()=>appendCareScheduleRevision(p,{id:"late",action:"cancel",targetId:"r3",effectiveDate:date,recordedAt:Date.UTC(2026,11,12,12),reason:"Too late"}));
});
test("explicit cutoff zone is independent of current schedule and DST duration",()=>{
 assert.equal(recordedThrough("2026-12-08","America/New_York"),Date.UTC(2026,11,9,5)-1);
 assert.equal(recordedThrough("2026-12-08","UTC"),Date.UTC(2026,11,9)-1);
 assert.equal(recordedThrough("2026-03-08","America/New_York")-recordedThrough("2026-03-07","America/New_York"),23*3600000);
});
