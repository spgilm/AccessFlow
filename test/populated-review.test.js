import test from "node:test";
import assert from "node:assert/strict";
import {possibleCarePairs} from "../src/utils/datedReview.js";
import {adjustCount} from "../src/utils/conditionalForms.js";
test("source-filtered reconciliation retains the other original account without changing rows",()=>{
 const rows=[{id:"a",kind:"drink",status:"drank",source:"observed",occurredAt:100},{id:"b",kind:"drink",status:"drank",source:"reported",occurredAt:200},{id:"c",kind:"drink",status:"drank",source:"member",occurredAt:300}];
 const before=JSON.stringify(rows);
 assert.deepEqual(possibleCarePairs(rows,30,"observed").map(p=>[p.first.id,p.second.id]),[["a","b"],["a","c"]]);
 assert.equal(possibleCarePairs(rows,30,"self-report").length,3);
 assert.deepEqual(possibleCarePairs(rows,30,"other"),[]);
 assert.equal(possibleCarePairs(rows,0).length,0);
 assert.equal(JSON.stringify(rows),before);
});
test("conditional count controls respect minimum, maximum and safe integer bounds",()=>{
 assert.equal(adjustCount({min:1,max:3},1,-1),1);
 assert.equal(adjustCount({min:1,max:3},3,1),3);
 assert.equal(adjustCount({min:1,max:3},2,1),3);
 assert.equal(adjustCount({},0,-1),0);
 assert.equal(adjustCount({},Number.MAX_SAFE_INTEGER,1),Number.MAX_SAFE_INTEGER);
});
