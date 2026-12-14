import test from "node:test";
import assert from "node:assert/strict";
import {localLinks,describeSource,audit} from "../scripts/docs-audit.mjs";

test("documentation audit extracts only local inline links and strips anchors",()=>{
 assert.deepEqual(localLinks("[A](a.md#top) [B](https://example.com) [C](#here) [D](../README.md)"),["a.md","../README.md"]);
});
test("source inventory detects declarations, relative imports and header comments",()=>{
 const m=describeSource('/** Contract. */\nimport {x} from "./x.js";\nexport function foo(){}\nexport const value=1;');
 assert.deepEqual(m.exports,["foo","value"]);assert.deepEqual(m.imports,["./x.js"]);assert.equal(m.header,true);assert.equal(m.generic,false);
 assert.equal(describeSource("/** Source file for AccessFlow. Provides part of the app */").generic,true);
});
test("every current documentation file is indexed and current entry-point links resolve",()=>{
 const result=audit();assert.deepEqual(result.unindexed,[]);assert.deepEqual(result.broken,[]);assert.ok(result.modules>200);assert.ok(result.docs>35);
});

test("repository inventory covers current source and support paths without stale entries",()=>{
 const result=audit().repositoryInventory;
 assert.equal(result.expected,result.indexed);
 assert.deepEqual(result.missing,[]);assert.deepEqual(result.stale,[]);
});

/** Module headers are required; boilerplate is not a meaningful contract. */
test("all source modules have leading non-generic headers",()=>{
 const result=audit();
 assert.deepEqual(result.withoutHeader,[]);
 assert.deepEqual(result.genericHeaders,[]);
});
