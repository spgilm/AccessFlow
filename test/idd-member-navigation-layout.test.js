import test from "node:test";
import assert from "node:assert/strict";
import {memberNavigationGroups,memberMoreOpen} from "../src/utils/memberNavigationLayout.js";
import {resolveStudentTabs} from "../src/data/displaySettings.js";
test("core routes stay together, all configured routes retained without mutation",()=>{const tabs=resolveStudentTabs({studentNavigationPreset:"core"}),before=JSON.stringify(tabs),g=memberNavigationGroups(tabs);assert.deepEqual(g.primary.map(t=>t.id),["schedule","board","help","relax"]);assert.deepEqual(g.secondary.map(t=>t.id),["choose","games"]);assert.equal(JSON.stringify(tabs),before);});
test("communication preset retains member-selected ordering",()=>assert.deepEqual(memberNavigationGroups(resolveStudentTabs({studentNavigationPreset:"communication"})).primary.map(t=>t.id),["board","help","relax","schedule"]));
test("restricted or custom routes are never expanded or discarded",()=>{assert.deepEqual(memberNavigationGroups([{id:"games"}]),{primary:[{id:"games"}],secondary:[]});assert.deepEqual(memberNavigationGroups([]),{primary:[],secondary:[]});});
test("compact tools stay discoverable and never hide the active route",()=>{const extra=[{id:"games"}];assert.equal(memberMoreOpen(true,false,extra,"schedule"),false);assert.equal(memberMoreOpen(true,true,extra,"schedule"),true);assert.equal(memberMoreOpen(true,false,extra,"games"),true);assert.equal(memberMoreOpen(false,false,extra,"schedule"),true);});
