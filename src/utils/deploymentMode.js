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
  // Only a publishable browser key (or legacy anon key) belongs in Vite.
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || "";
  if (key.startsWith("sb_secret_")) return { url: "", key: "" };
  return { url: env.VITE_SUPABASE_URL || "", key };
}
export const deploymentMode = getDeploymentMode(import.meta.env ?? {});
