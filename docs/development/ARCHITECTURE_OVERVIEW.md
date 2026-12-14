# AccessFlow Architecture Overview

## Current architecture — December 2026

Read [Current system](CURRENT_SYSTEM.md) first. The old local-storage and snapshot diagrams below are historical: demo mode has a separate browser namespace; guided demos have isolated in-memory stores; workspace admission verifies session and staff membership before mounting App; authenticated active storage is memory-only. The UI delegates domain actions to hooks. Pure game reducers remain local, SVG scenes are decorative, and CSS is ordered base → legacy-workflow → legacy-access → workspace → member-experience → play-worlds. Pure profileProjection and memberPresentation utilities isolate derived state from App and Member Mode; their memoization relies on immutable input identity. See [play worlds](PLAY_WORLDS.md) and [inventory](REPOSITORY_INVENTORY.md).

---


## Current architecture

AccessFlow is currently a React/Vite frontend prototype with optional Supabase snapshot sync.

```txt
React UI
  ↓
App.jsx state coordinator
  ↓
Profile/schedule/documentation data in localStorage
  ↓
Optional Supabase snapshot save/load
```

## Primary runtime modules

```txt
src/App.jsx
src/components/
src/data/
src/utils/
src/services/
src/hooks/
```

## Key state areas

```txt
profiles
selectedProfileId
templates
scheduleDate
documentationDate
mode
studentViewMode
session
syncMetadata
displaySettings
independenceSettings
supportEvents
progressGoals
visualLibrary
choiceBoardItems
```

## Current data persistence

- Browser localStorage is the primary client-side persistence layer.
- Supabase snapshot sync stores a full workspace payload.
- Normalized Supabase tables are scaffolded but are not yet active.

## Student-facing design principle

Student/client autonomy remains primary. Staff tooling should configure and support the student experience without making Student Mode visually overwhelming.

## Current architecture risks

- `App.jsx` is large and should be split into domain hooks.
- Snapshot sync is not sufficient for production audit trails.
- Uploaded images inside snapshots can become large.
- Role permissions are not enforced by a production backend.
- Offline/PWA behavior is app-shell level, not full offline-first sync.


## v27 refactor update

v27 extracts pure helper logic from `App.jsx` into utility modules. This does not complete the full architectural split, but it reduces coupling and makes the next hook-based refactor safer.

Extracted modules:

```txt
readAloudHelpers
cloudErrorHelpers
studentActionHelpers
dateCopyHelpers
staffExportHelpers
workspacePayloadHelpers
```


## v28 hook extraction update

v28 moves side effects into React hooks. The main app coordinator no longer directly owns theme sync, read-aloud event listeners, auth session subscription, legacy StudentView migration, or cloud dirty-state tracking.


## v29 action hook extraction update

v29 continues modularization by moving action-heavy handler groups into hooks.
`App.jsx` still coordinates app state, but more behavior now lives in domain modules.

## v30 architecture update

v30 changes `App.jsx` into a smaller application shell/coordinator. Most user-action logic now lives in hooks under `src/hooks/`.

## v57.1 tracking architecture
`measurement.js` handles dimensional conversions and canonical values. `tracking.js` is a deterministic reducer layer; timestamps and IDs come from the UI, not the reducer. `StructuredTrackingPanel.jsx` renders profile-specific input and uses existing App profile updates; only the active timer display ticks. `importHelpers.js` normalizes new tracking fields and `normalizedExport.js` adds table-like arrays without replacing legacy exports. Original countdown timer is unchanged. New schema is prototype-only.

## Conditional form engine v57.2
`conditionalForms.js` validates bounded trees (20 branch levels, 500 questions), generates visible fields, prunes hidden answers, validates applicable values and snapshots the schema at submission. Reuses the measurement conversion layer; counter and duration controls consume profile tracking values without mutating timers. `ConditionalFormsPanel.jsx` renders three example templates from `conditionalFormTemplates.js`; import normalization revalidates source values and normalized exports include submissions. Future template editor, persisted drafts, event provenance and cross-report integration remain separate milestones.

## v57.3 form workspace
`formWorkspace.js` normalizes custom immutable template versions and partial observation drafts, uses stable question IDs and explicit version keys, and atomically submits/clears the draft in the existing profile reducer. `FormDesigner.jsx` edits recursive choices and publishes profile-local versions. Legacy profiles default to empty workspaces. Template authoring drafts and organization-wide publishing remain future work.

## v57.4 tracking history and residential projection
`trackingHistory.js` provides deterministic container presets, append-order counter adjustments, legacy baseline migration, immutable source measurement rows and correction revisions. `residentialReporting.js` uses local calendar boundaries and projects built-in meal form answers read-only by stable submission/question identity. Normalized export includes source measurements, corrections, presets and counter history; derived form quantities remain in form submissions, not duplicated. Device-local time, not organization time zone; form projection uses submission timestamp; no automatic dedup of independently entered manual records.

## v57.5 care domain
careObservations.js centralizes source, kind, status, quantity and timestamps; CareObservationForm.jsx is shared by both modes. Profile-level care records are normalized and exported; legacy meal/BM forms are projected, not copied. Source is distinct from verification. Client-side mode is not authorization. See project/MODERNIZATION_PLAN.md for replacement architecture.

## Fresh deployment boundaries
Member/staff views use lazy imports under a shared Suspense boundary; App retains domain state and existing access gate. Public demo disables the backend entirely. Fresh Supabase membership policies authorize only assigned staff snapshots; no client-side membership mutation. SQL in database/fresh. Before workspace publication, gate staff UI using membership and scope persistent data by account and organization.

Shared WorkflowTabs/ToolGroup preserve native semantics and workspace CSS hooks. fluidTotalsBySource projects legacy and source-aware records into disjoint buckets without extra persistence.

## v57.7 navigation and help
workspaceNavigation.js defines stable staff route IDs and groups; StaffNavigation renders desktop navigation or a compact native selector using one data source. Member supplemental routes are validated independently of primary display presets. HelpCenter consumes helpContent.js; route buttons are conditional on available destinations. workspace.css owns new shell, help and responsive navigation styles. This grouping is not authorization. Route/search regression tests complement builds, not browser interaction evidence.

Browser regression script (`scripts/browser-smoke.mjs`) runs the built public demo in isolated Chromium via CDP, checks actual element geometry across viewport widths and themes and follows member/staff help routes. CI uploads screenshots. No external browser service, live account or database connection is needed.

Review indicators in workspaceReview.js derive state from existing schedule, notes and form drafts. Staff landing preferences use demo-scoped browser storage and are not permissions. Care entry still writes one existing observation through the shared handler; source must be explicitly chosen by staff. Portrait <=1200px shares compact navigation; all-staff browser route audit records actual geometry and screenshots.

assignmentPlanning.js validates fictional plans and derives overlap from half-open time ranges, with local-calendar weekly recurrence and retained cancellations. trainingAssignments.js derives assignment status from version-pinned post-assignment passed attempts for normalized aliases. No duplicate completion record, verified identity or authorization. Both stores remain separate from member data and backend.

Responsive test coverage: Chromium captures all staff routes and default member primary routes at 390x844, 1080x1872 and 1440x900; both shell/document overflow are asserted. Explicit mobile touch emulation and keyboard disclosure tests supplement these geometry checks; they do not constitute full WCAG conformance or actual device evidence.

Non-demo WorkspaceAdmission is a root boundary, not database authorization. It verifies the server user, organization and own staff membership under RLS; workspace React identity is scoped by organization/user, and authenticated local persistence is intentionally memory-only until a secure durable design is tested. Snapshot calls reverify explicit membership; public demo never configures backend.
