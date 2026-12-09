import test from "node:test";import assert from "node:assert/strict";import {inspectHistoricalFields,fieldLabels} from "../src/utils/backupFieldIntegrity.js";
// Check recursion and diagnostic redaction independently of workspace normalization.
test("field policy compares source-present fields and preserves array order",()=>{
 const raw={answers:{list:["a","b"],legacy:7},recordedAt:100};
 assert.deepEqual(inspectHistoricalFields("Submitted forms",raw,{...raw,added:true},1).fields,[]);
 assert.deepEqual(inspectHistoricalFields("Submitted forms",raw,{...raw,answers:{list:["b","a"],legacy:7}},1).fields,["answers"]);
 assert.equal(fieldLabels(["answers","private-key","another-private-key"]),"answers, other field");
});
// An equivalence is scoped to a known category and must not suppress other changes.
test("field policy retains blocking changes alongside compatibility notices",()=>{
 const raw={revision:0,answers:{note:"original"}},saved={answers:{note:"changed"}};
 const result=inspectHistoricalFields("Unfinished form drafts",raw,saved,1);
 assert.deepEqual(result.fields,["answers"]);assert.equal(result.compatibility.length,1);
 assert.deepEqual(inspectHistoricalFields("Submitted forms",raw,saved,1).fields,["revision","answers"]);
 assert.equal(raw.revision,0);
});
