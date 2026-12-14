import test from "node:test";
import assert from "node:assert/strict";
import {memberGameArt,memberPracticeArt,memberCheckInArt,staffRouteArt} from "../src/utils/sitewideArt.js";
import {staffRouteIds} from "../src/data/workspaceNavigation.js";
import {practiceTopics} from "../src/utils/memberPractice.js";
test("each staff route has an illustration",()=>{assert.equal(staffRouteIds.length,14);assert.ok(staffRouteIds.every(id=>staffRouteArt(id)));assert.equal(staffRouteArt("toString"),null);});
test("eight games have distinct illustrations",()=>{const ids=["rps","wheel","word","ttt","snake","dino","memory","float"];assert.equal(new Set(ids.map(memberGameArt)).size,8);assert.ok(ids.every(id=>memberGameArt(id)));});
test("all practice topics retain distinct art",()=>{assert.equal(new Set(practiceTopics.map(t=>memberPracticeArt(t.id))).size,practiceTopics.length);assert.ok(practiceTopics.every(t=>memberPracticeArt(t.id)));});
test("check-in choices preserve energy and need cues",()=>{assert.deepEqual(["Low","Okay","High"].map(memberCheckInArt),["batteryLow","batteryMid","batteryFull"]);assert.equal(memberCheckInArt("Drink"),"water");assert.equal(memberCheckInArt("unknown"),null);});
