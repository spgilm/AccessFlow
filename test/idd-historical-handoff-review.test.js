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

test("imported handoff history cannot normalize backwards save times or sort them into apparent validity",()=>{
 const later={...row,id:"later",recordedAt:300},backwards={...row,id:"backwards",recordedAt:250};
 const original={...profile,handoffReviews:[row,later,backwards]},before=JSON.stringify(original);
 assert.deepEqual(normalizeHandoffReviews(original).map(r=>r.id),["review-1","later"]);
 assert.deepEqual(historicalHandoffReviews(original,row.date,299).map(r=>r.id),["review-1"]);
 assert.ok(inspectBackupImport({profiles:[original],templates:[]}).issues.some(i=>i.category==="Historical handoff reviews"));
 assert.throws(()=>appendHandoffReview(original,{...row,id:"next",recordedAt:400}),/Review historical/);
 assert.equal(JSON.stringify(original),before);
});
test("equal save times retain explicit append order and same-date snapshots never merge",()=>{
 const next={...row,id:"equal",report:"Different original report",reviewedAt:150};
 const p=appendHandoffReview(appendHandoffReview(profile,row),next);
 assert.deepEqual(normalizeHandoffReviews(p).map(r=>r.id),["review-1","equal"]);
 assert.deepEqual(historicalHandoffReviews(p,row.date,200).map(r=>r.report),[row.report,next.report]);
 assert.equal(appendHandoffReview(p,next),p);
 assert.throws(()=>appendHandoffReview(p,{...next,reviewer:"Changed"}),/Conflicting/);
 assert.equal(inspectBackupImport({profiles:[p],templates:[]}).excluded,0);
});
test("same review ID in distinct member histories remains scoped; exact export ignores current report changes",()=>{
 const a=appendHandoffReview(profile,row),other={id:"other",name:"Other fictional member"};
 const b=appendHandoffReview(other,{...row,profileId:other.id,report:"Other member report"});
 const restored=JSON.parse(JSON.stringify([a,b])).map(normalizeImportedProfile);
 assert.equal(inspectBackupImport({profiles:restored,templates:[]}).excluded,0);
 assert.equal(historicalHandoffReviews(restored[0],row.date,200)[0].report,row.report);
 assert.equal(historicalHandoffReviews(restored[1],row.date,200)[0].report,"Other member report");
 const exported=buildNormalizedWorkspaceExport({profiles:restored}).handoffReviews;
 assert.deepEqual(exported.map(r=>[r.profileId,r.id]),[[profile.id,row.id],[other.id,row.id]]);
 assert.equal(historicalHandoffText(historicalHandoffReviews({...restored[0],notes:"Later notes"},row.date,200)[0]),historicalHandoffText(a.handoffReviews[0]));
 assert.throws(()=>appendHandoffReview(other,row));
});
