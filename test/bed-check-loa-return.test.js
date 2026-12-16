import test from "node:test";
import assert from "node:assert/strict";
import {
  saveUnitNight, appendBedCheck, unitNightRows, nightSlots, earlyLoaReturnOptions,
  carriedCheck, currentCheck, recordingRound,
} from "../src/utils/unitBedChecks.js";

const date = "2026-12-06";
const unit = "Unit A";

function fixture() {
  let profiles = saveUnitNight(
    [{ id: "a", name: "A" }],
    [{ memberId: "a", start: "20:00", end: "21:00", interval: 15 }],
    date, unit
  );
  const slots = nightSlots(profiles[0].bedCheckNights[0]);
  profiles = appendBedCheck(profiles, "a", date, {
    id: "loa", scheduledFor: slots[0], status: "loa", staff: "AB", loaThroughEnd: true,
  }, slots[0]);
  return { profiles, slots };
}

test("early return offers due range slots only and preserves prior reported coverage", () => {
  let { profiles, slots } = fixture();
  const now = slots[3];
  const chart = () => unitNightRows(profiles, date, unit);

  assert.deepEqual(earlyLoaReturnOptions(chart(), now)[0].slots, slots.slice(1, 4));
  profiles = appendBedCheck(profiles, "a", date, {
    id: "return", scheduledFor: slots[2], status: "awake", staff: "AB",
    expectUnrecorded: true, expectedLoaRangeId: "loa",
  }, now);
  const night = profiles[0].bedCheckNights[0];

  assert.equal(earlyLoaReturnOptions(chart(), now).length, 0);
  assert.equal(night.entries.length, 2);
  assert.equal(carriedCheck(night, slots[1]).loaRange, true);
  assert.equal(carriedCheck(night, slots[3]).status, "awake");
  assert.equal(carriedCheck(night, slots[3]).loaRange, false);
  assert.equal(currentCheck(night, slots[3]), undefined);
  assert.equal(recordingRound(chart(), null, now).remaining, 1);
});

test("early return rejects future and stale range actions without altering history", () => {
  let { profiles, slots } = fixture();
  const input = {
    id: "return", scheduledFor: slots[2], status: "awake", staff: "AB",
    expectUnrecorded: true, expectedLoaRangeId: "loa",
  };

  assert.throws(() => appendBedCheck(profiles, "a", date, input, slots[1]));
  profiles = appendBedCheck(profiles, "a", date, {
    id: "different", scheduledFor: slots[1], status: "asleep", staff: "AB",
  }, slots[1]);
  assert.throws(() => appendBedCheck(profiles, "a", date, input, slots[2]), /coverage has changed/);
  assert.throws(() => appendBedCheck(profiles, "a", date, { ...input, scheduledFor: slots[1] }, slots[2]), /already been recorded/);
  assert.equal(profiles[0].bedCheckNights[0].entries.length, 2);
});
