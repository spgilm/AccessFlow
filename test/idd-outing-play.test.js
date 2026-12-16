import test from "node:test";
import assert from "node:assert/strict";
import { initialOuting, outingAction, outingStages } from "../src/utils/outingPlay.js";

const act = (state, type, id) => outingAction(state, { type, id });

test("outing requires a chosen destination but never requires packing or accommodations", () => {
  const empty = initialOuting();
  assert.equal(act(empty, "next"), empty);
  let state = act(empty, "destination", "park");
  for (let i = 0; i < 3; i++) state = act(state, "next");
  assert.equal(state.plan.stage, outingStages.length - 1);
  assert.deepEqual(state.plan.supplies, []);
  assert.deepEqual(state.plan.accommodations, []);
  assert.equal(act(state, "next"), state);
});

test("outing choices toggle independently and preserve earlier snapshots", () => {
  const start = initialOuting();
  const packed = act(act(start, "destination", "library"), "supply", "water");
  const supported = act(packed, "accommodation", "quiet");
  assert.deepEqual(supported.plan.supplies, ["water"]);
  assert.deepEqual(supported.plan.accommodations, ["quiet"]);
  assert.deepEqual(packed.plan.accommodations, []);
  assert.deepEqual(start.plan.supplies, []);
  assert.deepEqual(act(supported, "supply", "water").plan.supplies, []);
});

test("outing rejects unknown catalog IDs and unknown actions", () => {
  const start = initialOuting();
  for (const type of ["destination", "supply", "accommodation", "unknown"]) {
    assert.equal(act(start, type, "constructor"), start);
  }
});

test("break pauses navigation and selection until an explicit resume", () => {
  const state = act(act(initialOuting(), "destination", "cafe"), "next");
  const paused = act(state, "pause");
  for (const [type, id] of [["next"], ["back"], ["destination", "park"], ["supply", "water"], ["accommodation", "quiet"]]) {
    assert.equal(act(paused, type, id), paused);
  }
  assert.equal(act(paused, "pause"), paused);
  assert.deepEqual(act(paused, "resume").plan, state.plan);
});

test("outing undo restores a prior plan including reset and pause", () => {
  const ready = act(act(initialOuting(), "destination", "park"), "supply", "bag");
  const paused = act(ready, "pause");
  assert.deepEqual(act(paused, "undo"), ready);
  assert.deepEqual(act(act(ready, "reset"), "undo"), ready);
});

test("outing backtracking preserves choices without forcing completion", () => {
  const packed = act(act(act(initialOuting(), "destination", "park"), "next"), "supply", "water");
  const back = act(packed, "back");
  assert.equal(back.plan.stage, 0);
  assert.deepEqual(back.plan.supplies, ["water"]);
  assert.equal(act(back, "back"), back);
});

test("outing history is bounded and sessions start independently", () => {
  let state = initialOuting();
  for (let i = 0; i < 50; i++) state = act(state, "supply", "water");
  assert.equal(state.history.length, 20);
  assert.deepEqual(initialOuting().history, []);
  assert.deepEqual(initialOuting().plan.supplies, []);
});

test("repeated same destination and empty reset are no-ops", () => {
  const empty = initialOuting();
  assert.equal(act(empty, "reset"), empty);
  const selected = act(empty, "destination", "library");
  assert.equal(act(selected, "destination", "library"), selected);
});
