import test from "node:test";
import assert from "node:assert/strict";
import { getDeploymentMode, canOpenStaff, scopedStorageKey, backendConfig } from "../src/utils/deploymentMode.js";
test("workspace default requires session", () => {
  assert.equal(getDeploymentMode({}), "workspace");
  assert.equal(canOpenStaff("workspace", null), false);
  assert.equal(canOpenStaff("workspace", { user: { id: "mock" } }), true);
});
test("demo must be explicitly enabled", () => {
  assert.equal(getDeploymentMode({ VITE_ACCESSFLOW_DEMO: "true" }), "demo");
  for (const flag of ["false", "1", "TRUE", undefined]) assert.equal(getDeploymentMode({ VITE_ACCESSFLOW_DEMO: flag }), "workspace");
  assert.equal(canOpenStaff("demo", null), true);
});
test("demo cannot configure cloud backend even with keys", () => {
  const env = { VITE_ACCESSFLOW_DEMO: "true", VITE_SUPABASE_URL: "https://example.invalid", VITE_SUPABASE_ANON_KEY: "mock" };
  assert.deepEqual(backendConfig(env), { url: "", key: "" });
  assert.deepEqual(backendConfig({...env, VITE_ACCESSFLOW_DEMO: "false"}), { url: env.VITE_SUPABASE_URL, key: "mock" });
});
test("demo storage is isolated and legacy keys remain unchanged", () => {
  assert.equal(scopedStorageKey("accessflow.profiles.v5", "workspace"), "accessflow.profiles.v5");
  assert.equal(scopedStorageKey("accessflow.profiles.v5", "demo"), "accessflow.public-demo.v1:accessflow.profiles.v5");
});

test("publishable key preferred, secret key rejected and demo ignores both", () => {
  const env = { VITE_SUPABASE_URL: "https://example.invalid", VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_mock", VITE_SUPABASE_ANON_KEY: "legacy" };
  assert.deepEqual(backendConfig(env), {url:env.VITE_SUPABASE_URL,key:"sb_publishable_mock"});
  assert.deepEqual(backendConfig({...env,VITE_ACCESSFLOW_DEMO:"true"}), {url:"",key:""});
  assert.deepEqual(backendConfig({...env,VITE_SUPABASE_PUBLISHABLE_KEY:"sb_secret_mock"}), {url:"",key:""});
});
