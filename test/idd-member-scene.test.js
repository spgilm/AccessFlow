import test from "node:test";
import assert from "node:assert/strict";
import {memberSceneKind} from "../src/utils/memberScene.js";
test("approved scenes match only their exact meanings",()=>{assert.equal(memberSceneKind(" Library visit "),"library");assert.equal(memberSceneKind("Choose a book"),"chooseBook");assert.equal(memberSceneKind("Return a book"),null);});
test("personalized photo is not overridden by approved art",()=>assert.equal(memberSceneKind("Library visit",{type:"image",value:"data:image/png;base64,abc"}),null));
test("non matching activity does not receive unrelated imagery",()=>{assert.equal(memberSceneKind(null),null);assert.equal(memberSceneKind("Laundry"),null);});
test("personalized non-photo cues win over stock scenes",()=>{
 for(const visual of ["🎒",{type:"emoji",value:"🧺"},{type:"fontawesome",value:"star"}])assert.equal(memberSceneKind("Choose a book",visual),null);
 assert.equal(memberSceneKind("Choose a book",{type:"emoji",value:"📚"}),"chooseBook");
});
