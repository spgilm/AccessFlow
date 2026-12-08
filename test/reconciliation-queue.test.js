import test from "node:test";
import assert from "node:assert/strict";
import {appendCareReviewEvent,latestPairDecisions,isUnresolvedPair,reviewerLabel,normalizeCareReviewEvents} from "../src/utils/careReviewEvents.js";
import {possibleCarePairs} from "../src/utils/datedReview.js";
import {createCareObservation} from "../src/utils/careObservations.js";
const now=Date.UTC(2026,11,8,15);
const row=(id,source)=>createCareObservation({id,kind:"drink",status:"drank",source,occurredAt:now,recordedAt:now,quantity:{value:250,unit:"mL"}});
const a=row("a","observed"),b=row("b","member"),c=row("c","reported");
const profile={careObservations:[a,b,c]};
const decision={id:"r1",type:"disposition",observationId:"a",otherId:"b",disposition:"separate",note:"Different events",recordedAt:now+1,reviewer:" Casey "};
test("resolved pairs excluded before limit; reopening preserves history and restores eligibility",()=>{
 const p=appendCareReviewEvent(profile,decision),d=latestPairDecisions(p.careReviewEvents);
 assert.equal(isUnresolvedPair(a,b,d),false);
 const candidates=possibleCarePairs([a,b,c],1,"all",(x,y)=>isUnresolvedPair(x,y,d));
 assert.equal(candidates[0].second.id,"c");
 const q=appendCareReviewEvent(p,{...decision,id:"r2",disposition:"reopened",recordedAt:now+2});
 assert.equal(isUnresolvedPair(a,b,latestPairDecisions(q.careReviewEvents)),true);
 assert.equal(isUnresolvedPair(a,b,latestPairDecisions(q.careReviewEvents,now+1)),false);
 assert.equal(q.careReviewEvents.length,2);
});
test("reviewer attribution is explicit, survives normalization, never claims authentication",()=>{
 const p=appendCareReviewEvent(profile,decision),e=p.careReviewEvents[0];
 assert.equal(e.reviewer,"Casey");assert.equal(e.reviewerAttribution,"self-entered");
 assert.equal(reviewerLabel(e),"Casey (self-entered)");
 assert.deepEqual(normalizeCareReviewEvents(JSON.parse(JSON.stringify(p))),p.careReviewEvents);
 assert.throws(()=>appendCareReviewEvent(profile,{...decision,reviewer:"a".repeat(81)}));
 assert.equal(reviewerLabel({}),"Staff (identity not recorded)");
});
