import test from "node:test";
import assert from "node:assert/strict";
import {memberDailyFocus,memberFocusRoutes,memberRouteSymbols} from "../src/utils/memberDailyFocus.js";
import {resolveStudentTabs,shouldShowText,shouldShowVisuals} from "../src/data/displaySettings.js";
test("daily focus shows first two unfinished activities without changing original order or completion",()=>{
 const rows=[{id:"a",completed:true},{id:"b",completed:false},{id:"c",completed:true},{id:"d",completed:false}];
 const before=JSON.stringify(rows),focus=memberDailyFocus(rows);
 assert.equal(focus.current,rows[1]);assert.equal(focus.next,rows[3]);assert.equal(focus.status,"ready");
 assert.equal(JSON.stringify(rows),before);
});
test("empty and completed schedules never present a completed activity as current",()=>{
 assert.deepEqual(memberDailyFocus([]),{current:null,next:null,status:"empty"});
 assert.deepEqual(memberDailyFocus([{id:"a",completed:true}]),{current:null,next:null,status:"done"});
 assert.deepEqual(memberDailyFocus([{id:"a",completed:false}]),{current:{id:"a",completed:false},next:null,status:"ready"});
});
test("member shortcuts respect custom routes, board-only and first-then-only access",()=>{
 assert.deepEqual(memberFocusRoutes(resolveStudentTabs({studentNavigationPreset:"simple"})),{help:true,talk:false,calm:true});
 assert.deepEqual(memberFocusRoutes(resolveStudentTabs({studentModeLayout:"boardOnly"})),{help:false,talk:true,calm:false});
 assert.deepEqual(memberFocusRoutes(resolveStudentTabs({studentModeLayout:"firstThenOnly"})),{help:false,talk:false,calm:false});
 assert.deepEqual(memberFocusRoutes([]),{help:false,talk:false,calm:false});
 assert.ok(Object.values(memberRouteSymbols).every(Boolean));
 assert.equal(shouldShowText({visualPreference:"labelsOnly",showWords:false,textDisplay:"iconsOnly"}),true);
 assert.equal(shouldShowVisuals({visualPreference:"labelsOnly",showWords:false,textDisplay:"iconsOnly"}),false);
});
import { getFirstThenActivities } from "../src/utils/activityHelpers.js";
test("schedule projections preserve both historical successor policies for every six-row completion mask", () => {
  for (let count = 0; count <= 6; count++) {
    for (let mask = 0; mask < 2 ** count; mask++) {
      const rows = Object.freeze(Array.from({length: count}, (_, i) =>
        Object.freeze({id: String(i), completed: Boolean(mask & (1 << i))})));
      const firstIndex = rows.findIndex(row => !row.completed);
      const remaining = rows.filter(row => !row.completed);
      assert.deepEqual(getFirstThenActivities(rows), {
        first: remaining[0] ?? null,
        then: firstIndex < 0 ? null : rows[firstIndex + 1] ?? null,
        allDone: count > 0 && remaining.length === 0
      });
      const focus = memberDailyFocus(rows);
      assert.deepEqual(focus, {
        current: remaining[0] ?? null,
        next: remaining[1] ?? null,
        status: count === 0 ? "empty" : remaining.length === 0 ? "done" : "ready"
      });
      assert.strictEqual(focus.current, remaining[0] ?? null);
      assert.strictEqual(focus.next, remaining[1] ?? null);
    }
  }
  assert.deepEqual(memberDailyFocus(null), {current: null, next: null, status: "empty"});
});

import { useScheduleActivityActions } from "../src/hooks/useScheduleActivityActions.js";

test("step completion reuses the preview but applies queued changes to the latest row", () => {
  const row = {id:"a", steps:[{id:"s",label:"Pack",completed:false}],completed:false};
  let update, selected="a";
  const actions = useScheduleActivityActions({
    activities:[row], selectedActivityId:selected,
    setSelectedActivityId:value=>{selected=value;},
    updateSelectedProfileActivities:fn=>{update=fn;},
    clearPortableStatuses(){}, setAnnouncement(){}, playStudentAudioFeedback(){}
  });
  actions.handleToggleStep("a","s");
  assert.equal(selected,null);
  assert.equal(update([row])[0].completed,true);
  const newer = {...row,steps:[...row.steps,{id:"extra",completed:false}]};
  const [result] = update([newer]);
  assert.equal(result.completed,false);
  assert.equal(result.steps[0].completed,true);
  assert.equal(result.steps[1],newer.steps[1]);
  assert.equal(row.steps[0].completed,false);
});
