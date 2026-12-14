import test from "node:test";
import assert from "node:assert/strict";
import {memberGoalLabels} from "../src/utils/memberGoalsView.js";
test("member goal view excludes inactive goals and staff-only details",()=>assert.deepEqual(memberGoalLabels([{id:"a",title:" Make lunch ",notes:"private",targetPercent:80},{id:"b",title:"Old",isActive:false}]),[{id:"a",title:"Make lunch"}]));
test("empty and malformed goal entries are safe",()=>{assert.deepEqual(memberGoalLabels(null),[]);assert.deepEqual(memberGoalLabels([null,{title:" "},{title:4}]),[]);});
test("member goal display does not mutate goal history or claim completion",()=>{const g=Object.freeze({id:"a",title:"Travel",isActive:true,notes:"context",targetDays:3});assert.deepEqual(memberGoalLabels(Object.freeze([g])),[{id:"a",title:"Travel"}]);assert.equal(g.targetDays,3);});
