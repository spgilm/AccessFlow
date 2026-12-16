import test from "node:test";
import assert from "node:assert/strict";
import { initialLaundry, laundryAction, laundryItems, laundryStages } from "../src/utils/laundryPlay.js";

test("laundry moves only the selected item without altering earlier states", () => {
  const start = initialLaundry();
  const next = laundryAction(start, { type: "next", id: "shirt" });

  assert.deepEqual(start.positions, [0, 0, 0]);
  assert.deepEqual(next.positions, [1, 0, 0]);
  assert.deepEqual(laundryAction(next, { type: "next", id: "socks" }).positions, [1, 0, 1]);
});

test("laundry moves are bounded and invalid actions are harmless", () => {
  let state = initialLaundry();
  assert.equal(laundryAction(state, { type: "back", id: "shirt" }), state);
  assert.equal(laundryAction(state, { type: "next", id: "unknown" }), state);

  for (let i = 0; i < 3; i++) {
    state = laundryAction(state, { type: "next", id: "shirt" });
  }

  assert.equal(state.positions[0], laundryStages.length - 1);
  assert.equal(laundryAction(state, { type: "next", id: "shirt" }), state);
  assert.equal(laundryAction(state, { type: "back", id: "shirt" }).positions[0], 2);
  assert.equal(laundryItems.length, 3);
});

test("laundry undo reverses a move or reset and remains local", () => {
  const start = initialLaundry();
  const moved = laundryAction(start, { type: "next", id: "towel" });
  const reset = laundryAction(moved, { type: "reset" });
  const undo = laundryAction(reset, { type: "undo" });

  assert.deepEqual(undo.positions, moved.positions);
  assert.deepEqual(laundryAction(undo, { type: "undo" }).positions, start.positions);
  assert.deepEqual(initialLaundry(), start);
});

test("laundry history is bounded and no-op actions allocate no history", () => {
  let state = initialLaundry();
  assert.equal(laundryAction(state, { type: "reset" }), state);
  for (let i = 0; i < 50; i++) {
    state = laundryAction(state, { type: i % 2 ? "back" : "next", id: "shirt" });
  }

  assert.equal(state.past.length, 20);
});
