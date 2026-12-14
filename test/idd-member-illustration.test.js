import test from "node:test";
import assert from "node:assert/strict";
import {memberRouteArt,memberVisualArt} from "../src/utils/memberIllustration.js";
test("every configured member route has a stable pictogram",()=>{for(const id of ["schedule","board","help","relax","games","profile","choose","make"])assert.ok(memberRouteArt(id));assert.equal(memberRouteArt("toString"),null);});
test("illustrated standard emoji cues preserve meaning",()=>{assert.equal(memberVisualArt("💧"),"water");assert.equal(memberVisualArt({type:"emoji",value:"🚽"}),"bathroom");assert.equal(memberVisualArt("✅"),"yes");assert.equal(memberVisualArt("❌"),"no");});
test("custom photos and selected icons are never overridden",()=>{assert.equal(memberVisualArt({type:"image",value:"💧"}),null);assert.equal(memberVisualArt({type:"fontawesome",value:"📅"}),null);assert.equal(memberVisualArt("unknown"),null);assert.equal(memberVisualArt(null),null);});
