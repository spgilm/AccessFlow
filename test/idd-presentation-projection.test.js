import test from "node:test";
import assert from "node:assert/strict";
import {projectProfile} from "../src/utils/profileProjection.js";
import {memberPresentation} from "../src/utils/memberPresentation.js";

test("profile projection uses the selected date and does not rewrite the profile",()=>{
 const activities=[{id:"base"}],dated=[{id:"dated"}],p={id:"m",activities,schedulesByDate:{"2026-12-14":{activities:dated}},displaySettings:{touchSize:"large"}};
 const before=JSON.stringify(p),view=projectProfile(p,"2026-12-14");
 assert.equal(view.activities,dated);assert.equal(view.displaySettings.touchSize,"large");
 assert.equal(projectProfile(p,"2026-12-15").activities,activities);
 assert.equal(JSON.stringify(p),before);
});
test("profile projection preserves configured AAC and profile-local history",()=>{
 const p={id:"m",choiceBoardItems:[{id:"a",label:"Help",isFavorite:true}],supportEvents:[{id:"event"}],checkIns:[{id:"check"}]};
 const view=projectProfile(p,"2026-12-14");
 assert.equal(view.choiceBoardItems[0].phraseText,"Help");assert.equal(view.choiceBoardItems[0].isFavorite,true);
 assert.equal(view.supportEvents,p.supportEvents);assert.equal(view.checkIns,p.checkIns);
 assert.equal(projectProfile(null,"2026-12-14").activities.length,0);
});
test("member projection preserves older default tools and explicit disabling",()=>{
 const base=memberPresentation(undefined);assert.equal(base.hasHelpTools,true);assert.equal(base.hasAacExpansionTools,true);
 const hidden=memberPresentation({showSupportButtons:false,showBreakPlan:false,showTransitionSupports:false,showYesNoPanel:false,showHelpRequestBuilder:false,showDecisionSupport:false,showStuckPathway:false,showScheduleChangeRequest:false});
 assert.equal(hidden.hasHelpTools,false);
});
test("member layout classes express explicit preferences independently",()=>{
 const s=memberPresentation({interfaceLevel:"simple",studentModeLayout:"firstThenOnly",touchSize:"large",textDisplay:"wordsOnly",reducedChoiceMode:true,reduceMotion:true,eyeGazeFriendly:true});
 assert.equal(s.isSimpleMode,true);assert.equal(s.isFirstThenOnly,true);
 for(const cue of ["student-touch-large","student-text-wordsOnly","student-reduced-choice-mode","student-reduce-motion","student-eye-gaze-friendly"])assert.ok(s.studentFlowClasses.split(" ").includes(cue));
});
