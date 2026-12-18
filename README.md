# AccessFlow

A member-first visual independence, communication, daily living and play platform for people with intellectual and developmental disabilities (IDD). The member is the primary user; staff configure, personalize and document support.

**Fictional prototype only.** Never enter real member or staff information. AccessFlow is not a certified medical, educational, clinical or agency records product.

[Open the public demonstration](https://accessflow-demo.onrender.com/) · [Documentation](docs/README.md) · [Current checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md)

## What it does

- **My day:** visual Now/Next, daily schedule, First/Then, selectable activities and optional single-step instructions.
- **Talk and Help:** picture-based AAC, private composition until explicit Say, favorites, voluntary support requests, communication repair, yes/no and refusal.
- **My settings:** dedicated member page, reversible larger text, spacing and access preferences; quick light/dark and read-aloud controls remain in the member header.
- **Calm and Me:** sensory choices, breaks, preferences, check-ins, member-visible goals and individualized accessibility.
- **Play:** fifteen interactive play worlds, eight existing games, and optional everyday practice. Play is for enjoyment, never a compulsory assessment.
- **Staff:** profile setup, individualized plans, activity and AAC libraries, residential documentation, conditional forms, bed checks, care-plan revisions, review, handoff, reporting and backup tools.

The [397-concept product catalog](docs/project/PRODUCT_CATALOG.md) includes implemented, proposed and partially supported ideas; it is not a claim that every concept is complete.

## Run locally

Use Node 22 (see `.node-version`) and the committed npm lockfile.

```sh
npm ci --registry=https://registry.npmjs.org/
npm test
npm run dev
```

To run the fictional demo, set `VITE_ACCESSFLOW_DEMO=true` in a local environment file or shell before starting Vite. The default non-demo build requires verified staff admission; it does not silently enter demo mode. Do not add Supabase credentials to the public demonstration.

```sh
npm run build
npm run docs:audit
npm run docs:inventory
npm run test:render
```

Browser smoke tests use Chromium and the build output. Follow the [QA guide](docs/development/QA_CHECKLIST.md) and [deployment guide](docs/deployment/FRESH_DEPLOYMENT.md) for separate workspace-admission, test-fixture demo and clean public builds.

## Architecture and development

| Area | Location |
|---|---|
| Browser entry and mode admission | `src/main.jsx`, `src/components/app/` |
| App coordinator | `src/App.jsx` |
| Member and staff presentation | `src/components/student/`, `src/components/staff/` |
| Shared UI | `src/components/shared/` |
| Data, rules and reducers | `src/data/`, `src/utils/` |
| Domain actions and effects | `src/hooks/` |
| External integration | `src/services/`, `database/` |
| CSS cascade | `src/styles.css`, `src/styles/legacy-workflow.css`, `src/styles/legacy-access.css`, `src/styles/workspace.css`, `src/styles/member-experience.css`, `src/styles/play-worlds.css` |
| Automated tests | `test/`, `tests/`, `scripts/browser-smoke.mjs` |

Read the [current system guide](docs/development/CURRENT_SYSTEM.md), [play-world developer guide](docs/development/PLAY_WORLDS.md), [maintenance guide](docs/development/MAINTENANCE_GUIDE.md) and [full repository inventory](docs/development/REPOSITORY_INVENTORY.md).

## Verified baseline

Commit `71c01ea860c9a1bc5a814278c58d1753491e1895`: [CI 49871048267](https://github.com/spgilm/AccessFlow/actions/runs/49871048267), 342 passing tests and 762 populated geometry audits, zero failures/skips. Phase 1 source `cca7f2c6717f08b6f5c7e05b149378638f01da69` passed [CI 50059715810](https://github.com/spgilm/AccessFlow/actions/runs/50059715810) on a non-deploy branch: 349 unit tests, five render tests, 816 populated geometry audits, zero failures/skips/overflow. See the [checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md) for local and browser evidence.

Phase 7 source `7e967b0b2a13f1bd2468ab4858b19907d17d8dc8` passed [CI 50306007518](https://github.com/spgilm/AccessFlow/actions/runs/50306007518): 381 unit and nine render tests, 954 populated geometry audits, zero failures/skips/overflow. All 388 previous test names and 942 audit keys retained. See the [checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md) for benchmark variability, the corrected narrow-screen regression and verification limits.

Phase 6 source `974063dc4ad59ed92d09dadccb98f3a6543a38da` passed [CI 50300708552](https://github.com/spgilm/AccessFlow/actions/runs/50300708552): 379 unit and nine render tests, 942 populated geometry audits, zero failures/skips/overflow. All previous test names and audit keys retained. See the [checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md) for evidence and limitations.

Phase 5 source `9c0a7f1cc44c72c1f2762bf877f459d5acd3c6f4` passed [CI 50298592354](https://github.com/spgilm/AccessFlow/actions/runs/50298592354): 374 unit and nine render tests, 924 populated geometry audits, zero failures/skips/overflow. All previous test names and audit keys retained. See the [checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md) for evidence and verification limits.

Phase 4 source `8eb8b9f8e7c2263fb1500a76b75eae73450c8f75` passed [CI 50297143039](https://github.com/spgilm/AccessFlow/actions/runs/50297143039): 369 unit and nine render tests, 912 populated geometry audits, zero failures/skips/overflow. All prior test names and audit keys retained. See the [checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md) for evidence and limitations.

Phase 3 source `ef42203533ddae7b21290a8ddf8c040bfacf985d` passed [CI 50120241350](https://github.com/spgilm/AccessFlow/actions/runs/50120241350) on a non-deploy branch: 363 unit tests, nine render tests, and 900 populated Chromium geometry audits with zero failures/skips/overflow. All 359 prior tests and 846 prior audits are retained. Phase 3 adds three optional illustrated independent living plans, direct staff report access and dated-only weekly reporting and prompt exports. See the [checkpoint](docs/project/DEVELOPMENT_CHECKPOINT.md) for performance, historical validation and verification limits.

Main is the deployment branch, and the existing Render service automatically deploys main after checks pass. A dedicated validation branch runs the same standard public CI without artifact uploads; no merging, deployment or paid resources are authorized by a validation run.

## History

The [archived historical README](docs/archive/README_HISTORY.md) and [historical checkpoint](docs/archive/DEVELOPMENT_HISTORY.md) preserve prior work. Use current documentation for current procedures.
