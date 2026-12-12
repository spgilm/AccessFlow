import test from "node:test";
import assert from "node:assert/strict";
import {captureHandoffReview,appendHandoffReview,normalizeHandoffReviews,historicalHandoffReviews,historicalHandoffText} from "../src/utils/handoffReview.js";
import {normalizeImportedProfile,inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
const profile={id:"fictional",name:"Demo"};
const prepared=captureHandoffReview({profileId:profile.id,date:"2026-12-11",report:"Original report\nMember declined to share",reviewer:"Demo reviewer",recordedAt:100,sessionContext:{userId:"staff",organizationId:"demo",role:"staff"}});
const row={id:"review-1",...prepared,reviewedAt:prepared.recordedAt,recordedAt:200};
test("explicit saved handoff review retains immutable original text and both timestamps; replay is idempotent",()=>{
 const saved=appendHandoffReview(profile,row),original=JSON.stringify(saved);
 assert.equal(profile.handoffReviews,undefined);
 assert.equal(saved.handoffReviews[0].report,prepared.report);
 assert.equal(saved.handoffReviews[0].reviewedAt,100);assert.equal(saved.handoffReviews[0].recordedAt,200);
 assert.equal(appendHandoffReview(saved,row),saved);
 assert.throws(()=>appendHandoffReview(saved,{...row,report:"Changed"}),/Conflicting/);
 assert.throws(()=>appendHandoffReview(saved,{...row,id:"other",recordedAt:199}),/precedes/);
 assert.throws(()=>appendHandoffReview({...profile,id:"other"},row));
 assert.throws(()=>appendHandoffReview(profile,{...row,reviewedAt:201}));
 assert.equal(JSON.stringify(saved),original);
 const text=historicalHandoffText(saved.handoffReviews[0]);
 assert.ok(text.endsWith(prepared.report));assert.match(text,/not authenticated sign-off, clinical approval or completion/);
 assert.match(text,/Saved: 1970-01-01T00:00:00.200Z/);assert.match(text,/Review recorded: 1970-01-01T00:00:00.100Z/);
});
test("historical review cutoff uses explicit save time and event day, not preparation or current report",()=>{
 const saved=appendHandoffReview(appendHandoffReview(profile,row),{...row,id:"review-2",date:"2026-12-12",recordedAt:300});
 assert.deepEqual(historicalHandoffReviews(saved,"2026-12-11",199),[]);
 assert.deepEqual(historicalHandoffReviews(saved,"2026-12-11",200).map(r=>r.id),["review-1"]);
 assert.deepEqual(historicalHandoffReviews(saved,"2026-12-12",300).map(r=>r.id),["review-2"]);
 assert.deepEqual(historicalHandoffReviews(saved,"2026-12-11",Infinity),[]);
 assert.deepEqual(historicalHandoffReviews(saved,"2026-02-30",300),[]);
 assert.equal(historicalHandoffReviews({...saved,notes:"Changed later"},"2026-12-11",300)[0].report,prepared.report);
});
test("backup and normalized export preserve exact review snapshots and reject duplicate or cross-profile identities",()=>{
 const saved=appendHandoffReview(profile,row),restored=normalizeImportedProfile(JSON.parse(JSON.stringify(saved)));
 assert.deepEqual(restored.handoffReviews,saved.handoffReviews);
 assert.deepEqual(buildNormalizedWorkspaceExport({profiles:[restored]}).handoffReviews,saved.handoffReviews);
 const inspect=p=>inspectBackupImport({profiles:[p],templates:[]});
 assert.equal(inspect(saved).excluded,0);
 for(const invalid of [[row,{...row,report:"Conflict"}],[{...row,profileId:"other"}],[{...row,recordedAt:99}]]){
  const damaged={...profile,handoffReviews:invalid};
  assert.ok(inspect(damaged).issues.some(i=>i.category==="Historical handoff reviews"));
  assert.throws(()=>appendHandoffReview(damaged,{...row,id:"new",recordedAt:300}));
 }
 assert.deepEqual(normalizeHandoffReviews(profile),[]);
});
