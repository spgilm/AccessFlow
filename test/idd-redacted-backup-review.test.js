import test from "node:test";
import assert from "node:assert/strict";
import {redactedBackupReview,redactedBackupReviewText} from "../src/utils/redactedBackupReview.js";
const secret="PRIVATE-DO-NOT-EXPORT";
const preview={fileName:secret,reviewId:secret,scope:secret,excluded:3,stale:false,
 imported:{profiles:[{name:secret,report:secret}]},
 issues:[{category:"Measurements replacement",count:2,member:secret,reason:secret,id:secret},{category:secret,count:1,member:secret,reason:secret}],
 compatibility:[{category:"Night charts",member:secret,reason:secret},{category:secret,reason:secret}],
 replacement:{retained:1,omitted:2,added:0,conflicts:0,report:secret},
 historicalReplacement:{omitted:3,collections:[{category:"Measurements",retained:4,omitted:3,added:2,conflicts:1,report:secret},{category:secret,retained:1,omitted:0,added:0,conflicts:0}],editableDailyNotes:{retained:1,omitted:4,changed:5,added:0,observation:secret}}};
test("redacted export uses only fixed categories and counts; hostile text and metadata never leak",()=>{
 const before=JSON.stringify(preview),out=redactedBackupReview(preview),text=redactedBackupReviewText(preview);
 assert.equal(text.includes(secret),false);
 assert.equal(out.blockingDiagnostics,3);
 assert.equal(out.omittedSavedRecords,9);assert.equal(out.changedEditableDailyNotes,5);
 assert.equal(out.status,"blocked");assert.equal(out.cloudEligible,false);
 assert.equal(out.categories.find(x=>x.category==="Measurements").blockingDiagnostics,2);
 const unknown=out.categories.find(x=>x.category==="Other checked category");
 assert.equal(unknown.blockingDiagnostics,1);assert.equal(unknown.compatibilityNotices,1);assert.equal(unknown.replacement.retained,1);
 assert.equal(JSON.stringify(preview),before);
 assert.deepEqual(JSON.parse(text),out);
});
test("stale and blocked review export is not consent or a restorable payload",()=>{
 const stale=redactedBackupReview({...preview,stale:true});
 assert.equal(stale.status,"stale");assert.equal(stale.previewStale,true);assert.equal(stale.cloudEligible,false);
 assert.equal(stale.localRequiresAcknowledgement,true);
 for(const key of ["imported","reviewId","scope","fileName","profiles","acknowledged"])assert.equal(Object.hasOwn(stale,key),false);
 const clean=redactedBackupReview({excluded:0});
 assert.equal(clean.status,"eligible-for-review");assert.equal(clean.cloudEligible,true);
 const omitted=redactedBackupReview({excluded:0,replacement:{omitted:1}});
 assert.equal(omitted.status,"acknowledgement-required");assert.equal(omitted.cloudEligible,false);
 assert.throws(()=>redactedBackupReview(null));
});
test("unknown category strings are aggregated and nonnumeric record payloads cannot become count fields",()=>{
 const out=redactedBackupReview({excluded:0,issues:[{category:secret,count:secret},{category:"Another "+secret,count:1}],
 historicalReplacement:{collections:[{category:secret,retained:secret,omitted:-1,added:2.5,conflicts:0},{category:"Another "+secret,retained:2,omitted:0,added:1,conflicts:0}]}});
 assert.equal(out.categories.length,1);
 assert.deepEqual(out.categories[0],{category:"Other checked category",blockingDiagnostics:1,compatibilityNotices:0,replacement:{retained:2,omitted:0,added:1,conflicts:0,changed:0}});
 assert.doesNotMatch(JSON.stringify(out),/PRIVATE-DO-NOT-EXPORT/);
});
