import test from "node:test";
import assert from "node:assert/strict";
import {recordedSchedule,recordsForDay,careReviewCounts,possibleCarePairs} from "../src/utils/datedReview.js";
import {resolveQuickActions} from "../src/data/workspaceNavigation.js";
const date="2026-12-08",time=new Date(2026,11,8,12).getTime();
test("historical reports never attribute undated legacy activities or another day's events",()=>{
 const profile={activities:[{id:"legacy"}],schedulesByDate:{[date]:{activities:[{id:"dated"}]}}};
 assert.deepEqual(recordedSchedule(profile,"2026-12-07"),{recorded:false,activities:[]});
 assert.deepEqual(recordedSchedule(profile,date),{recorded:true,activities:[{id:"dated"}]});
 assert.deepEqual(recordsForDay([{id:1,date},{id:2,date:"2026-12-07"},{id:3,createdAt:time},{id:4}],date).map(r=>r.id),[1,3]);
});
test("care review preserves source and does not treat candidate matches as confirmed duplicates",()=>{
 const a={id:"a",kind:"drink",status:"drank",source:"observed",occurredAt:time};
 const b={...a,id:"b",source:"member",occurredAt:time+1000};
 const c={...a,id:"c",occurredAt:time+360000};
 const rows=[a,b,c];
 assert.deepEqual(careReviewCounts(rows,date),{observed:2,"self-report":1,other:0});
 assert.deepEqual(possibleCarePairs(rows),[{first:a,second:b}]);
 assert.equal(rows.length,3);
});
test("quick actions sanitize duplicate or unavailable routes and retain empty choices",()=>{
 assert.deepEqual(resolveQuickActions({admin:["care","care","bad","notes","forms","faq","save"]},"admin"),["care","notes","forms","faq"]);
 assert.deepEqual(resolveQuickActions({admin:[]},"admin"),[]);
 assert.deepEqual(resolveQuickActions({},"admin"),["care","notes","forms"]);
});
