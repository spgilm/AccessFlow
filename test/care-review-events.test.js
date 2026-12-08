import test from "node:test";
import assert from "node:assert/strict";
import {appendCareReviewEvent,normalizeCareReviewEvents,reviewHistory,careReviewActivityCounts} from "../src/utils/careReviewEvents.js";
import {createCareObservation,careTimeline} from "../src/utils/careObservations.js";
import {localDateKey} from "../src/utils/careSchedule.js";
import {normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
import {buildPresentationSeed} from "../src/data/presentationScenarios.js";
const now=Date.UTC(2026,11,8,15);
const row=(id,source)=>createCareObservation({id,kind:"drink",status:"drank",source,occurredAt:now,recordedAt:now,quantity:{value:250,unit:"mL"}});
const profile={id:"member",name:"Example",careObservations:[row("a","observed"),row("b","member")]};
const decision={id:"review-1",type:"disposition",observationId:"a",otherId:"b",disposition:"same",note:"Compare accounts",recordedAt:now+1};
test("review events append without changing originals or provenance; revisions retain history",()=>{
 const next=appendCareReviewEvent(profile,decision);
 const amended=appendCareReviewEvent(next,{...decision,id:"review-2",observationId:"b",otherId:"a",disposition:"reopened",recordedAt:now+2});
 assert.deepEqual(careTimeline(amended),careTimeline(profile));
 assert.equal(amended.careObservations,profile.careObservations);
 assert.equal(reviewHistory(amended.careReviewEvents,"a","b").length,2);
 assert.equal(reviewHistory(amended.careReviewEvents,"b","a").at(-1).disposition,"reopened");
 assert.equal(appendCareReviewEvent(amended,decision),amended);
});
test("addenda and dispositions survive portable backup normalization and normalized export",()=>{
 const next=appendCareReviewEvent(appendCareReviewEvent(profile,decision),{id:"add-1",type:"addendum",observationId:"b",note:"Clarification only",recordedAt:now+3});
 const imported=normalizeImportedProfile(JSON.parse(JSON.stringify(next)));
 assert.deepEqual(imported.careReviewEvents,next.careReviewEvents);
 assert.equal(buildNormalizedWorkspaceExport({profiles:[imported]}).careReviewEvents.length,2);
 assert.deepEqual(careReviewActivityCounts(next,localDateKey(now)),{dispositions:1,addenda:1});
 assert.deepEqual(careReviewActivityCounts(next,"2000-01-01"),{dispositions:0,addenda:0});
});
test("reject orphaned, duplicated, invalid or backdated review events",()=>{
 for(const patch of [{otherId:"missing"},{otherId:"a"},{note:" "},{recordedAt:now-1},{disposition:"invalid"}])assert.throws(()=>appendCareReviewEvent(profile,{...decision,...patch}));
 assert.equal(normalizeCareReviewEvents({...profile,careReviewEvents:[decision,decision,{...decision,id:"bad",otherId:"missing"}]}).length,1);
});
test("invalid visual fixtures are absent from every normal guided presentation",()=>{
 const clean=buildPresentationSeed("forms",now);
 const testSeed=buildPresentationSeed("forms",now,{testFixtures:true});
 assert.equal(clean.profiles[0].visualLibrary.some(x=>x.id.includes("missing-")),false);
 assert.equal(testSeed.profiles[0].visualLibrary.filter(x=>x.id.includes("missing-")).length,2);
});
