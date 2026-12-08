import test from "node:test";
import assert from "node:assert/strict";
import {weeklyAssignments,assignmentConflicts,normalizeAssignments,cancelAssignment,upcomingAssignments} from "../src/utils/assignmentPlanning.js";
const start=new Date(2026,11,9,22).getTime(),end=new Date(2026,11,10,6).getTime();
const base={memberId:"member",alias:"Demo staff",task:"Direct support",startAt:start,endAt:end};
test("weekly planning preserves local start time and overnight interval",()=>{
 let n=0;const rows=weeklyAssignments(base,3,()=>"shift-"+(++n));
 assert.equal(rows.length,3);
 assert.equal(new Date(rows[1].startAt).getHours(),22);
 assert.equal(new Date(rows[1].endAt).getHours(),6);
 assert.equal(new Date(rows[1].startAt).getDate(),16);
 assert.throws(()=>weeklyAssignments(base,9,()=>"x"));
 assert.throws(()=>weeklyAssignments({...base,endAt:start},1,()=>"x"));
});
test("overlap uses case-normalized alias and half-open boundaries, cancellation retains history",()=>{
 const [a]=weeklyAssignments(base,1,()=>"a");
 const [b]=weeklyAssignments({...base,alias:" DEMO  STAFF ",startAt:end-1000,endAt:end+1000},1,()=>"b");
 const [c]=weeklyAssignments({...base,startAt:end,endAt:end+1000},1,()=>"c");
 assert.deepEqual(assignmentConflicts([a,b,c],a),[b]);
 const rows=cancelAssignment([a,b,c],"b",start);
 assert.equal(assignmentConflicts(rows,a).length,0);
 assert.equal(rows.length,3);
 assert.equal(upcomingAssignments(rows,"member",start).length,2);
 assert.equal(normalizeAssignments([a,a,{id:"invalid"}]).length,1);
});
