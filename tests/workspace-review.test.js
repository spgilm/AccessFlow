import test from "node:test";
import assert from "node:assert/strict";
import {dailyNoteState,reviewCounts} from "../src/utils/workspaceReview.js";
import {resolveStaffLanding} from "../src/data/workspaceNavigation.js";
test("documentation status does not imply approval or completion",()=>{
 assert.equal(dailyNoteState({observation:" ",promptLevel:"Not recorded"}),"Not started");
 assert.equal(dailyNoteState({engagement:"High engagement"}),"Started — review needed");
 assert.equal(dailyNoteState({observation:"Example"}),"Started — review needed");
});
test("review counts use existing records without creating new records",()=>{
 const profile={formWorkspace:{drafts:[{id:"a"},{id:"b"}],designerDraft:{id:"c"}}};
 const result=reviewCounts(profile,[{completed:false},{completed:true}],{});
 assert.deepEqual(result,{remainingActivities:1,totalActivities:2,noteState:"Not started",formDrafts:2,designerDraft:true});
 assert.equal(profile.formWorkspace.drafts.length,2);
});
test("role-specific landing preference validates route and preserves fallback",()=>{
 assert.equal(resolveStaffLanding({directSupport:"care"},"directSupport"),"care");
 assert.equal(resolveStaffLanding({directSupport:"unavailable"},"directSupport"),"dashboard");
 assert.equal(resolveStaffLanding({},"teacherSpecialist"),"schedule");
 assert.equal(resolveStaffLanding({},"unknown"),"dashboard");
});
