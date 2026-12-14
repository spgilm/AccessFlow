import test from "node:test";
import assert from "node:assert/strict";
import {memberBoardChoices,memberGameDetails} from "../src/utils/memberExperience.js";
const rows=Object.freeze([{id:"a",category:"core"},{id:"b",category:"food",isFavorite:true},{id:"c",category:"core",isFavorite:true},{id:"d"}].map(Object.freeze));
test("favorite vocabulary spans categories without changing configured items",()=>{const before=JSON.stringify(rows);assert.deepEqual(memberBoardChoices(rows,"core",true).map(x=>x.id),["b","c"]);assert.equal(JSON.stringify(rows),before);});
test("regular category keeps favorites first and other words available",()=>{assert.deepEqual(memberBoardChoices(rows,"core").map(x=>x.id),["c","a"]);assert.deepEqual(memberBoardChoices(rows,"custom").map(x=>x.id),["d"]);});
test("all and empty vocabulary views are safe",()=>{assert.equal(memberBoardChoices(rows,"all").length,4);assert.deepEqual(memberBoardChoices(null,"all",true),[]);});
test("all eight game descriptions are meaningful and unknown IDs safe",()=>{for(const id of ["rps","wheel","word","ttt","snake","dino","memory","float"])assert.ok(memberGameDetails(id).symbol&&memberGameDetails(id).description);assert.equal(memberGameDetails("toString").symbol,"");});
