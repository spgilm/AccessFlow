import test from "node:test";
import assert from "node:assert/strict";
import {captureHandoffReview,handoffReviewMatches,reviewedHandoffText} from "../src/utils/handoffReview.js";
import {unfinishedDraftSummary} from "../src/utils/workspaceReview.js";
const input={profileId:"fictional",date:"2026-12-11",report:"Original report\nUnknown / not established",reviewer:" Demo reviewer ",recordedAt:1760000000000,sessionContext:{userId:"staff",organizationId:"demo",role:"staff"}};
test("explicit local handoff review captures exact text, time and client attribution without claiming approval",()=>{
 const review=captureHandoffReview(input);
 assert.equal(review.report,input.report);assert.equal(review.reviewer,"Demo reviewer");assert.equal(review.recordedAt,input.recordedAt);
 assert.equal(review.sessionContext.provenance,"client-recorded-session");
 const text=reviewedHandoffText(review);
 assert.ok(text.endsWith(input.report));assert.match(text,/not authenticated sign-off, clinical approval or completion/);assert.match(text,/not server-verified/);
 assert.throws(()=>captureHandoffReview({...input,reviewer:" "}));
 assert.throws(()=>captureHandoffReview({...input,date:"2026-02-30"}));
 assert.throws(()=>captureHandoffReview({...input,recordedAt:Infinity}));
});
test("a changed report, member, date or client session invalidates reviewed-copy eligibility",()=>{
 const review=captureHandoffReview(input);
 assert.equal(handoffReviewMatches(review,input),true);
 for(const patch of [{report:input.report+"\nNew entry"},{profileId:"other"},{date:"2026-12-12"},{sessionContext:null},{sessionContext:{...input.sessionContext,userId:"other"}}])assert.equal(handoffReviewMatches(review,{...input,...patch}),false);
 assert.equal(handoffReviewMatches(null,input),false);
});
test("unfinished draft visibility separates context-only, answer and empty drafts without changing records",()=>{
 const w={drafts:[{answers:{},observationDraft:{enabled:true}},{answers:{q:"unknown"},observationDraft:{enabled:true}},{answers:{q:0}},{answers:{},observationDraft:{enabled:false}}]};
 const before=JSON.stringify(w);
 assert.deepEqual(unfinishedDraftSummary(w),{total:4,withAnswers:2,withContext:2,contextOnly:1,empty:1});
 assert.deepEqual(unfinishedDraftSummary(null),{total:0,withAnswers:0,withContext:0,contextOnly:0,empty:0});
 assert.equal(JSON.stringify(w),before);
});
