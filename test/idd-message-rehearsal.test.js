import test from "node:test";
import assert from "node:assert/strict";
import { initialMessageDraft, messageDraftAction, MESSAGE_LIMIT, rehearsalVocabulary } from "../src/utils/messageRehearsal.js";

const settings = {
  coreWords: [{ id: "help", label: "Help" }, { id: "more", label: "More" }],
  quickPhrases: [{ id: "help", label: "I need help" }],
};
const vocabulary = rehearsalVocabulary(settings);
const add = (state, key) => messageDraftAction(state, { type: "add", key, vocabulary });
const act = (state, type) => messageDraftAction(state, { type });

test("rehearsal uses configured labels and namespaces overlapping IDs", () => {
  assert.deepEqual(vocabulary.map(item => item.key), ["words:help", "words:more", "phrases:help"]);
  assert.deepEqual(rehearsalVocabulary(settings, false).map(item => item.label), ["Help", "More"]);
});

test("invalid and duplicate vocabulary entries are ignored without mutation", () => {
  const entries = Object.freeze([{ id: "a", label: " A " }, { id: "a", label: "B" }, null, { id: "b", label: "" }]);
  assert.deepEqual(rehearsalVocabulary({ coreWords: entries }).map(item => item.label), ["A"]);
  assert.equal(entries[0].label, " A ");
});

test("draft preserves selected word order and repeats without altering previous state", () => {
  const empty = initialMessageDraft();
  const one = add(empty, "words:help");
  const three = add(add(one, "words:more"), "words:help");
  assert.deepEqual(three.parts, ["Help", "More", "Help"]);
  assert.deepEqual(one.parts, ["Help"]);
  assert.deepEqual(empty.parts, []);
});

test("unknown words and empty show or undo are no-ops", () => {
  const empty = initialMessageDraft();
  assert.equal(add(empty, "unknown"), empty);
  assert.equal(act(empty, "show"), empty);
  assert.equal(act(empty, "undo"), empty);
});

test("showing requires an explicit action and freezes draft edits until edit is chosen", () => {
  const draft = add(initialMessageDraft(), "words:help");
  const showing = act(draft, "show");
  assert.equal(showing.showing, true);
  assert.equal(add(showing, "words:more"), showing);
  assert.equal(act(showing, "undo"), showing);
  assert.deepEqual(act(showing, "edit"), draft);
});

test("draft is bounded and supports undo, clear and fresh sessions", () => {
  let draft = initialMessageDraft();
  for (let i = 0; i < 30; i++) draft = add(draft, "words:help");
  assert.equal(draft.parts.length, MESSAGE_LIMIT);
  assert.equal(add(draft, "words:more"), draft);
  assert.equal(act(draft, "undo").parts.length, MESSAGE_LIMIT - 1);
  assert.deepEqual(act(act(draft, "show"), "clear"), initialMessageDraft());
  assert.deepEqual(initialMessageDraft().parts, []);
});
