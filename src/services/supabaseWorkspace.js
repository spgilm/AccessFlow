/** Supabase integration boundary. Demo configuration is disabled upstream; workspace snapshot operations recheck membership and depend on backend RLS. This wrapper does not authorize real records. */
import { createClient } from "@supabase/supabase-js";

import { backendConfig } from "../utils/deploymentMode.js";
import {validStaffMembership} from "../utils/workspaceAdmission.js";

const { url: supabaseUrl, key: supabaseAnonKey } = backendConfig(import.meta.env);
const workspaceLabel = import.meta.env.VITE_ACCESSFLOW_WORKSPACE_LABEL || "prototype";

let client = null;

/** Return whether both client config values exist. */
export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/** Return configured workspace label. */
export function getWorkspaceLabel() {
  return workspaceLabel;
}

/** Return config flags without exposing key. */
export function getSupabaseStatus() {
  return {
    configured: isSupabaseConfigured(),
    workspaceLabel,
    hasUrl: Boolean(supabaseUrl),
    hasAnonKey: Boolean(supabaseAnonKey),
  };
}

/** Lazily construct client or throw if unavailable. */
export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }

  return client;
}

/** Resolve session or null when unconfigured. */
export async function getCurrentSession() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return data.session ?? null;
}

/** Forward session changes and return unsubscribe callback. */
export function subscribeToAuthChanges(callback) {
  if (!isSupabaseConfigured()) {
    return () => {};
  }

  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session ?? null);
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

/** Request email/password registration. */
export async function signUpWithEmail(email, password) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/** Request email/password authentication and propagate errors. */
export async function signInWithEmail(email, password) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/** Request OAuth with return URL from current origin/path. */
export async function signInWithGoogle() {
  const supabase = getSupabaseClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : undefined;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/** End current Auth session. */
export async function signOut() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

/** Verify Auth identity then organization and staff membership under RLS. */
export async function getStaffMembership(expectedUserId) {
  if(!expectedUserId||!isSupabaseConfigured())return null;
  const supabase=getSupabaseClient();
  // Verify identity with Auth, then read membership under database RLS.
  const {data:identity,error:identityError}=await supabase.auth.getUser();
  if(identityError)throw new Error(identityError.message);
  if(identity?.user?.id!==expectedUserId)return null;
  const {data:organization,error:orgError}=await supabase.from("organizations").select("id,workspace_label").eq("workspace_label",workspaceLabel).maybeSingle();
  if(orgError)throw new Error(orgError.message);
  if(!organization)return null;
  const {data:membership,error:memberError}=await supabase.from("organization_memberships").select("organization_id,user_id,role").eq("organization_id",organization.id).eq("user_id",expectedUserId).maybeSingle();
  if(memberError)throw new Error(memberError.message);
  return validStaffMembership(expectedUserId,organization,membership);
}

/** Recheck expected user, organization and label before snapshot operation. */
async function requireStaffMembership(expected){
  const current=await getStaffMembership(expected?.userId);
  if(!current||current.organizationId!==expected?.organizationId||current.workspaceLabel!==expected?.workspaceLabel)throw Error("Verified staff membership is required for this workspace.");
  return current;
}

/** Insert supplied snapshot for verified membership. */
export async function saveWorkspaceSnapshot(payload,expectedMembership) {
  const supabase = getSupabaseClient();
  const membership=await requireStaffMembership(expectedMembership);

  const { data, error } = await supabase
    .from("accessflow_workspace_snapshots")
    .insert({
      workspace_label: membership.workspaceLabel,
      user_id: membership.userId,
      payload,
    })
    .select("id, updated_at, user_id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/** Read latest snapshot for verified workspace. */
export async function loadLatestWorkspaceSnapshot(expectedMembership) {
  const supabase = getSupabaseClient();
  const membership=await requireStaffMembership(expectedMembership);

  const { data, error } = await supabase
    .from("accessflow_workspace_snapshots")
    .select("id, payload, created_at, updated_at, user_id")
    .eq("workspace_label", membership.workspaceLabel)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
