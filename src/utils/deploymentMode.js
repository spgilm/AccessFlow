// Deployment mode is a build-time setting, not a URL or local storage flag.
export function getDeploymentMode(env = {}) {
  return env.VITE_ACCESSFLOW_DEMO === "true" ? "demo" : "workspace";
}
export function canOpenStaff(mode, session) {
  return mode === "demo" || Boolean(session);
}
export function scopedStorageKey(key, mode) {
  return mode === "demo" ? `accessflow.public-demo.v1:${key}` : key;
}
export function backendConfig(env = {}) {
  if (getDeploymentMode(env) === "demo") return { url: "", key: "" };
  return { url: env.VITE_SUPABASE_URL || "", key: env.VITE_SUPABASE_ANON_KEY || "" };
}
export const deploymentMode = getDeploymentMode(import.meta.env ?? {});
