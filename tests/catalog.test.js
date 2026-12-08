import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const catalog = JSON.parse(readFileSync(new URL("../docs/project/PRODUCT_CATALOG.json", import.meta.url), "utf8"));
test("catalog preserves all 387 ordered unique concepts and valid references", () => {
  assert.equal(catalog.length, 387);
  assert.deepEqual(catalog.map(x => x.id), Array.from({length:387}, (_,i)=>i+1));
  for (const item of catalog) {
    assert.ok(item.title && item.engine);
    assert.ok(["proposed","existing-foundation"].includes(item.status));
    if (item.relatedConcept) assert.ok(item.relatedConcept !== item.id && catalog.some(x=>x.id===item.relatedConcept));
  }
});
