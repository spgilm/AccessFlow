import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = readFileSync(new URL("../public/service-worker.js", import.meta.url), "utf8");
function harness() {
  const handlers = {}, writes = [], deleted = [];
  const cache = { put: async (r) => writes.push(r.url), match: async () => undefined };
  const ctx = { URL, self: { registration: { scope: "https://demo.example/" }, addEventListener: (name, fn) => handlers[name] = fn, skipWaiting: async () => {}, clients: { claim: async () => {} } }, caches: { keys: async () => ["accessflow-v20-app-shell","other-app"], delete: async k => deleted.push(k), open: async () => cache }, fetch: async () => ({ ok: true, type: "basic", redirected: false, headers: { get: () => "" }, clone: () => ({}) }) };
  runInNewContext(source, ctx);
  return { handlers, writes, deleted, ctx };
}
test("cache eligibility excludes API, external, credentialed, query and non-GET requests", async () => {
  const { handlers, writes } = harness();
  for (const [url, method, auth] of [
    ["https://api.example/rest/v1/members","GET",false],
    ["https://demo.example/api/members","GET",false],
    ["https://demo.example/assets/app.js?token=test","GET",false],
    ["https://demo.example/assets/app.js","GET",true],
    ["https://demo.example/assets/app.js","POST",false],
    ["https://demo.example/member","GET",false]]) {
    handlers.fetch({ request: {url,method,headers:{has:()=>auth}}, respondWith:()=>assert.fail("unsafe request intercepted") });
  }
  let promise;
  handlers.fetch({ request:{url:"https://demo.example/assets/app.js",method:"GET",headers:{has:()=>false}}, respondWith:p=>promise=p });
  await promise;
  assert.deepEqual(writes,["https://demo.example/assets/app.js"]);
});
test("old AccessFlow cache removed without deleting other app caches", async () => {
  const { handlers, deleted } = harness(); let promise;
  handlers.activate({waitUntil:p=>promise=p}); await promise;
  assert.deepEqual(deleted,["accessflow-v20-app-shell"]);
});
