# Fresh deployment (prototype only)
Old Render and Supabase services are retired. Do not restore their database.
## Public demo
Create a new Render static site from this repository; build npm ci --registry=https://registry.npmjs.org/ && npm run build; publish dist; set VITE_ACCESSFLOW_DEMO=true. Omit backend keys. Verify Student and Staff Mode, reset, backup export/import and reload on mobile/desktop. Keep demo on a separate origin from workspace. Demo can be built locally with VITE_ACCESSFLOW_DEMO=true npm run build (PowerShell: set $env:VITE_ACCESSFLOW_DEMO="true" first).
## Authenticated workspace
Do not provision until new schema and organization authorization are tested. Create a fresh Supabase project, use explicitly authorized memberships, RLS and minimal grants, configure redirects for the new Render origin; frontend publishable key only. Never copy the v56.1 shared snapshot policies. Use fictional data only. No paid service authorization.

Main-only workflow: no pull-request preview deployments. All direct dependencies pinned from CI; lockfile generation re-enabled using public npm registry. The public-registry npm lockfile is now committed. Render and CI use npm ci. Check the latest Actions result before enabling auto-deployment.
