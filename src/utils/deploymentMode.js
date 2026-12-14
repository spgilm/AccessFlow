/** Build-time deployment and storage boundary. Demo disables backend configuration; workspace admission is distinct from UI mode. */
import {staffAdmissionMatches} from "./workspaceAdmission.js";
// Deployment mode is a build-time setting, not a URL or local storage flag.
/** Read explicit build flag; unknown values select workspace. */
export function getDeploymentMode(env = {}) {
  return env.VITE_ACCESSFLOW_DEMO === "true" ? "demo" : "workspace";
}
/** Fictional demo may expose staff tools; authenticated mode requires a verified match. */
export function canOpenStaff(mode,session,membership) {
  return mode==="demo"||staffAdmissionMatches(session,membership);
}
/** Demo keys never collide with legacy workspace storage keys. */
export function scopedStorageKey(key, mode) {
  return mode === "demo" ? `accessflow.public-demo.v1:${key}` : key;
}
// Authenticated records stay memory-only until durable scoped storage is validated.
/** Resolve the permitted persistent storage key for the deployment mode. */
export function activeStorageKey(key,mode){
  return mode==="demo"?scopedStorageKey(key,mode):null;
}
/** Disable backend integration in demo and reject known secret-key formats. */
export function backendConfig(env = {}) {
  if (getDeploymentMode(env) === "demo") return { url: "", key: "" };
  // Only a publishable browser key (or legacy anon key) belongs in Vite.
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || "";
  if (key.startsWith("sb_secret_")) return { url: "", key: "" };
  return { url: env.VITE_SUPABASE_URL || "", key };
}
export const deploymentMode = getDeploymentMode(import.meta.env ?? {});
