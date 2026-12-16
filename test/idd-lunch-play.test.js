import test from "node:test";
import assert from "node:assert/strict";
import { initialLunch, lunchAction } from "../src/utils/lunchPlay.js";

const act = (state, type, id) => lunchAction(state, { type, id });

test("lunch selections are independent, reversible and immutable", () => {
  const start = initialLunch();
  const one = act(start, "toggle", "apple");
  const two = act(one, "toggle", "water");
  assert.deepEqual(two.lunch.items, ["apple", "water"]);
  assert.deepEqual(act(two, "toggle", "apple").lunch.items, ["water"]);
  assert.deepEqual(one.lunch.items, ["apple"]);
  assert.deepEqual(start.lunch.items, []);
});

test("lunch container changes preserve packed items", () => {
  const packed = act(initialLunch(), "toggle", "sandwich");
  const bag = act(packed, "container", "bag");
  assert.equal(bag.lunch.container, "bag");
  assert.deepEqual(bag.lunch.items, ["sandwich"]);
  assert.equal(act(bag, "container", "bag"), bag);
});

test("lunch rejects unknown options and actions", () => {
  const start = initialLunch();
  for (const type of ["toggle", "container", "unknown"]) {
    assert.equal(act(start, type, "__proto__"), start);
  }
});

test("closing an empty lunch is permitted and requires explicit reopening", () => {
  const closed = act(initialLunch(), "close");
  assert.equal(closed.lunch.closed, true);
  assert.equal(act(closed, "toggle", "apple"), closed);
  assert.equal(act(closed, "container", "bag"), closed);
  assert.equal(act(closed, "close"), closed);
  assert.deepEqual(act(closed, "open").lunch, initialLunch().lunch);
});

test("taking a break blocks edits but preserves member selections", () => {
  const packed = act(initialLunch(), "toggle", "crackers");
  const paused = act(packed, "pause");
  for (const [type, id] of [["toggle", "water"], ["container", "bag"], ["close"], ["open"], ["pause"]]) {
    assert.equal(act(paused, type, id), paused);
  }
  assert.deepEqual(act(paused, "resume").lunch, packed.lunch);
});

test("undo restores a lunch after close, reset and pause", () => {
  const packed = act(initialLunch(), "toggle", "water");
  for (const type of ["close", "reset", "pause"]) {
    assert.deepEqual(act(act(packed, type), "undo"), packed);
  }
});

test("lunch history is bounded and empty reset does not allocate", () => {
  const start = initialLunch();
  assert.equal(act(start, "undo"), start);
  assert.equal(act(start, "reset"), start);
  let state = start;
  for (let i = 0; i < 50; i++) state = act(state, "toggle", "apple");
  assert.equal(state.history.length, 20);
});

test("each lunch session starts without another session's choices", () => {
  const first = act(initialLunch(), "toggle", "apple");
  const second = initialLunch();
  assert.deepEqual(first.lunch.items, ["apple"]);
  assert.deepEqual(second.lunch.items, []);
  assert.deepEqual(second.history, []);
});
