# Fresh deployment (fictional data only)

## Current maintenance reference — December 2026

The existing Render site is https://accessflow-demo.onrender.com/. Baseline 9398cd8 passed CI 49384713266 (283 tests, 726 geometry audits). Actual Render auto-deploy has been triggered by commits despite checksPass in the repository blueprint. Verify deployed revision separately. Node 22, npm ci, clean demo build; no new resources, credentials or billing changes.

---

## Public demonstration
Live Render service: https://accessflow-demo.onrender.com. Workspace AccessFlow; static site accessflow-demo; GitHub spgilm/AccessFlow main; dist; Node 22; starter build pipeline. Initial deploy d0ff842 succeeded; logs show 983.71 kB JS (258.21 kB gzip), 128.59 kB CSS (18.74 kB gzip), zero reported npm audit vulnerabilities. Environment names NODE_VERSION, SKIP_INSTALL_DEPS and VITE_ACCESSFLOW_DEMO verified; values are not returned by Render's read API. Do not add any Supabase keys to the demo. render.yaml specifies demo=true and checksPass. The existing manually created service reports autoDeployTrigger=commit; change Settings > Auto-Deploy > After CI Checks Pass in Render dashboard. A repository YAML change alone does not update an unmanaged live service.
## Fresh Supabase
AccessFlow-v2, B.R.I.D.G.E., us-east-1, project ref vvhulnygeyfkfzktkojd, ACTIVE_HEALTHY. Old project remains inactive and untouched. Applied migration 20261208145128_accessflow_isolated_workspace_foundation; source and rolled-back SQL tests in database/fresh. Memberships provisioned by trusted admin; client can read own membership only; staff append/read snapshots only for assigned organization; members and anonymous accounts denied. Verified synthetic SQL role assertions, empty tables after rollback and no security advisor findings. No actual accounts, organizations or snapshots seeded.
## Authenticated prototype gate
Do NOT add credentials to public demo. A separate authenticated origin is not provisioned yet. Before connecting: implement membership-aware staff navigation, user/organization-scoped local persistence and sign-out cleanup, test actual authentication/REST with fictional accounts, set explicit redirect URLs, and verify organization isolation. Temporary snapshot bridge is not normalized clinical storage; replace with record-level tables and authorization. Prefer VITE_SUPABASE_PUBLISHABLE_KEY; legacy anon key remains compatible. Never expose secret/service-role keys. No real IDD data or paid services.
## Operational checks
Main only. npm ci and both CI builds. Verify Render's actual deployed commit, logs and live URL after changes. Browser interaction verification remains pending; independent HTTP fetch was unavailable. Monitor free usage limits in dashboards; do not approve paid upgrades.

### Membership admission implementation
Non-demo main mounts WorkspaceAdmission first. It verifies identity via Auth getUser, reads the configured organization and user's membership under existing RLS, and admits only staff/admin. App is keyed by user/organization; snapshot operations reverify the same membership. Authenticated local-storage reads/writes are disabled pending a validated durable scope design, so unsaved state is discarded on sign-out. Demo storage unchanged. No live migration or workspace deployment this pass. Remaining gate: test actual auth/REST with synthetic accounts, normalized record tables and policies, scoped durable persistence if needed, and redirect validation.

CI now runs a browser admission smoke on the unconfigured standard build before compiling and testing the public demo. This is a no-backend gate test, not proof of successful Auth/REST integration.
