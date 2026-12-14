# AccessFlow Developer Onboarding

## Current setup

Use Node 22 and `npm ci --registry=https://registry.npmjs.org/`, then `npm test`, `npm run docs:audit`, and `npm run dev`. Set `VITE_ACCESSFLOW_DEMO=true` before starting a fictional demo. Default workspace admission is fail-closed; no demo fallback. Both build modes and Chromium tests are in `.github/workflows/verify.yml`. The existing Render service is a static site publishing dist; do not create infrastructure or add credentials to public demo. Use [current system](CURRENT_SYSTEM.md), [maintenance](MAINTENANCE_GUIDE.md), and [deployment](../deployment/FRESH_DEPLOYMENT.md) for current procedures. Older npm install instructions below are retained only for history.

---


## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Important folders

```txt
src/components    React UI components
src/data          Default settings, starter profiles, presets, static data
src/utils         Pure helper functions and export/report logic
src/services      Supabase/task-generation/service integration logic
src/hooks         Shared React hooks
database          Supabase SQL scaffolds
public            PWA/service worker files
```

## Current deployment

Render Static Site.

```txt
Build Command: npm install --registry=https://registry.npmjs.org/ && npm run build
Publish Directory: dist
```

## Rules for new features

1. Do not add student-facing panels without adding a visibility setting or preset behavior.
2. Do not enter real student/client data in demo/test environments.
3. Preserve Student Choices bank vs Today's Schedule distinction.
4. Preserve Student Mode autonomy.
5. Keep Staff Mode configuration grouped by workflow.
6. Update CODEBASE_INDEX.md and FUNCTION_REFERENCE.md after major changes.
7. Add QA checklist items for new student-facing features.
