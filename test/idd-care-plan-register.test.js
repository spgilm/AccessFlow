import test from "node:test";
import assert from "node:assert/strict";
import {appendCarePlanRevision,normalizeCarePlanRevisions,eligibleCarePlans,carePlanLink,latestCarePlanRevisions} from "../src/utils/carePlanRegister.js";
import {appendCareObservation} from "../src/utils/careObservations.js";
import {careSnapshot} from "../src/utils/careReviewEvents.js";
import {normalizeImportedProfile,inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
const draft={id:"draft-1",planId:"plan-a",state:"draft",reference:"Fictional meal plan v1",categories:["meal"],effectiveAt:100,recordedAt:110};
const review={id:"review-1",planId:"plan-a",state:"reviewed",reviewer:"Demo reviewer",recordedAt:120,expectedRevision:1};
const retirement={id:"retire-1",planId:"plan-a",state:"retired",reviewer:"Demo reviewer",recordedAt:300,expectedRevision:2};
const observed={id:"obs",kind:"meal",source:"observed",status:"ate",occurredAt:150,recordedAt:200,mealPercent:50,planReference:"Legacy text remains"};
function reviewed(){return appendCarePlanRevision(appendCarePlanRevision({id:"p",name:"Demo"},draft),review);}
test("plan register preserves immutable draft and explicit review, cutoff and retirement",()=>{
 const p=reviewed(),prior=JSON.stringify(p.carePlanRevisions);
 assert.equal(eligibleCarePlans(p.carePlanRevisions,"meal",115,119).length,0);
 assert.equal(eligibleCarePlans(p.carePlanRevisions,"meal",150,200)[0].revision,2);
 assert.equal(eligibleCarePlans(p.carePlanRevisions,"sleep",150,200).length,0);
 assert.throws(()=>appendCarePlanRevision(p,{...retirement,expectedRevision:1}));
 const retired=appendCarePlanRevision(p,retirement);
 assert.equal(JSON.stringify(p.carePlanRevisions),prior);
 assert.equal(latestCarePlanRevisions(retired.carePlanRevisions,299)[0].state,"reviewed");
 assert.equal(eligibleCarePlans(retired.carePlanRevisions,"meal",310,320).length,0);
 assert.equal(eligibleCarePlans(retired.carePlanRevisions,"meal",150,200)[0].id,"review-1");
 assert.deepEqual(normalizeCarePlanRevisions(retired.carePlanRevisions),retired.carePlanRevisions);
});
test("exact care plan link retains original text, source and cutoff without retargeting",()=>{
 const p=reviewed(),link=carePlanLink(p.carePlanRevisions[1]);
 const saved=appendCareObservation(p,{...observed,planLink:link},"staff");
 assert.equal(saved.careObservations[0].planReference,observed.planReference);
 assert.deepEqual(saved.careObservations[0].planLink,link);
 assert.throws(()=>appendCareObservation(p,{...observed,planLink:{...link,reference:"changed"}},"staff"));
 assert.throws(()=>appendCareObservation({...p,careSelfReportEnabled:true},{...observed,source:"member",planLink:link},"member"));
 const retired=appendCarePlanRevision(saved,retirement);
 assert.equal(careSnapshot(retired,199).original.length,0);
 assert.deepEqual(careSnapshot(retired,200).original[0].planLink,link);
 assert.throws(()=>appendCareObservation(retired,{...observed,id:"late",occurredAt:310,recordedAt:320,planLink:link},"staff"));
 assert.deepEqual(normalizeImportedProfile(JSON.parse(JSON.stringify(retired))).carePlanRevisions,retired.carePlanRevisions);
 assert.deepEqual(buildNormalizedWorkspaceExport({profiles:[retired]}).careObservations[0].planLink,link);
 assert.equal(buildNormalizedWorkspaceExport({profiles:[retired]}).carePlanRevisions.length,3);
});
test("backup inspection blocks conflicting revision snapshots and discloses orphaned links",()=>{
 const p=reviewed(),saved=appendCareObservation(p,{...observed,planLink:carePlanLink(p.carePlanRevisions[1])},"staff");
 const backup=profile=>inspectBackupImport({profiles:[profile],templates:[]});
 assert.equal(backup(saved).excluded,0);
 const conflict=JSON.parse(JSON.stringify(saved));conflict.careObservations[0].planLink.reference="Wrong reference";
 assert.ok(backup(conflict).issues.some(i=>i.category==="Care plan links"));
 const orphan={...saved,carePlanRevisions:[]},result=backup(orphan);
 assert.equal(result.excluded,0);
 assert.ok(result.compatibility.some(i=>i.category==="Care plan links"));
 assert.deepEqual(result.imported.profiles[0].careObservations[0].planLink,saved.careObservations[0].planLink);
 const changed=JSON.parse(JSON.stringify(saved));changed.carePlanRevisions[1].reference="Wrong";
 assert.ok(backup(changed).issues.some(i=>i.category==="Care plan revisions"));
});

test("retirement can stop an existing reviewed plan while a new draft remains unreviewed",()=>{
 const p=reviewed();
 const pending=appendCarePlanRevision(p,{...draft,id:"draft-2",reference:"Fictional meal plan v2",recordedAt:250,effectiveAt:250,expectedRevision:2});
 assert.equal(eligibleCarePlans(pending.carePlanRevisions,"meal",260,270)[0].id,"review-1");
 const retired=appendCarePlanRevision(pending,{...retirement,expectedRevision:3});
 assert.equal(retired.carePlanRevisions[3].reference,draft.reference);
 assert.equal(retired.carePlanRevisions[2].state,"draft");
 assert.equal(eligibleCarePlans(retired.carePlanRevisions,"meal",310,320).length,0);
 assert.deepEqual(normalizeCarePlanRevisions(retired.carePlanRevisions),retired.carePlanRevisions);
 const invalid={...pending,carePlanRevisions:[...pending.carePlanRevisions,{id:"bad"}]};
 assert.throws(()=>appendCarePlanRevision(invalid,{...retirement,expectedRevision:3}),/history needs review/);
});
test("backup cannot silently replace a linked revision identity with another record ID",()=>{
 const p=reviewed(),saved=appendCareObservation(p,{...observed,planLink:carePlanLink(p.carePlanRevisions[1])},"staff");
 const changed=JSON.parse(JSON.stringify(saved));changed.carePlanRevisions[1].id="different-review";
 const result=inspectBackupImport({profiles:[changed],templates:[]});
 assert.ok(result.issues.some(i=>i.category==="Care plan links"));
});
