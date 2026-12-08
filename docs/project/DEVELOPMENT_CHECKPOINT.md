# v57 foundation checkpoint
Parent: 50268b030b0f77330653dd33957748fed24e5a5b (v56.1).
- Explicit public demo build flag; independent browser storage namespace; cloud configuration disabled in demo; normal workspace continues to require session.
- Restrict service worker to same-origin static shell/assets, remove old AccessFlow caches; do not cache private or no-store responses.
- Add dependency-free Node test suite and GitHub Actions workspace/demo builds.
- No live database, Render service, migration or paid service created.
- Dependency pins/lockfile remain pending verified public-registry install (container DNS unavailable). Existing dependency choices preserved for now.
- Browser regression tests, full build verification, accessibility checks, direct storage audit, organization membership and normalized data migration remain pending. Legacy snapshot policy is not appropriate for the new deployment.
- Next: resolve dependency lock, verify CI, then add measurement/timing engine.

Source-harness verification: 13 assertions passed in JavaScript using the exact new pure module and service worker with mocked browser APIs. Node test suite and full CI build not yet executed at commit creation.

Catalog follow-up: 350 ordered concepts persisted; related-concept references and existing-source foundations tagged. Catalog structure checked in JavaScript; dedicated Node test added. Expansion roadmap includes all shared engines and fresh deployment plan.

## v57.1 structured tracking
Parent b90ae2e. Previous CI run 48078799057 completed successfully: 7/7 tests and both Vite 8.4.2 builds. New tracking utilities, profile-scoped staff Notes panel, backup migration and normalized export additions. New tests cover conversions, cross-dimension rejection, serialization, concurrent timers, idempotent stops, counter corrections, legacy import and normalized export. New CI logs capture resolved dependency versions and public-registry lockfile to enable exact pinning in the next pass. No paid services, branches or database changes. New CI/browser verification pending at commit time. Counters store totals and update timestamps, not individual occurrence audit entries; timers use device wall-clock and are not safety alerts; multi-device synchronization and daily/shift aggregation are not implemented.

Executed exact-source JavaScript tracking harness: 6 test cases / 28 assertions passed (Node test declarations executed in isolated JS with assertion shim). Full Node suite including import/normalized-export integration and Vite builds pending CI.

CI run 48079519171: all 15 Node tests passed. Dependency installation passed, but diagnostic step failed because legacy .npmrc had package-lock=false. Both builds skipped. Pinned all nine direct dependencies to exact observed npm ls versions; re-enabled public-registry lockfile generation, removed lockfile ignore, restricted CI and Render preview configuration to main-only development. Next retrieve actual generated lockfile from CI, validate, commit it, and switch to npm ci. Build verification for this follow-up pending.

CI run 48079720819, job 147524148622: logs confirm 15/15 tests and successful workspace and public demo builds with pinned direct dependencies. Recovered actual npm-generated v3 lockfile from CI output, checked root version, all nine direct dependency versions, all 60 non-root package registry URLs and integrity fields. Committed lockfile and switched CI and Render to npm ci; final npm ci verification pending at commit time. No branches created. Latest next priorities: confirm locked build, browser regression, form engine, measurement date/shift filtering, event corrections and record provenance, fresh hosting setup.

## v57.2 conditional documentation
Parent 16d26ee: locked-install CI run 48079898912 completed successfully. Introduced three example conditional forms, six field types, nested pruning and applicable validation, immutable schema snapshots, profile persistence and export normalization; added form tests and expanded catalog to 365. Draft persistence, editor, linking form quantities to intake aggregates, timer provenance, daily/shift tracking, browser regression and deployment pending. No branches or services created. Continue on main only; always show continuation prompt button and surface new ideas.

Exact-source JS harness executed 6 new form cases / 24 assertions before commit. Full Node suite and Vite builds pending new CI at commit time.

## v57.3 form designer
Parent 3b4da2a; CI 48081074388 verified 22/22 tests, zero skipped, locked install and both builds. Added recursive template designer, immutable profile-local published versions, persistent version-keyed observation drafts, atomic submit/clear and backup migration. Added 10 proposed concepts (375 total). No branches or deployment changes. Unpublished editor work is not persistent. Full browser validation pending.

Exact-source harness: 4 new tests / 16 assertions passed before commit. New CI pending.

## v57.4 residential tracking
Parent a98ed7e; CI 48081993214 completed successfully. Added tracking schema v2, named profile container presets, local calendar day and fixed shift reporting, timestamped counter adjustments, legacy baseline without fabricated history, append-only manual measurement corrections and meal form read-only fluid projection. Prior source measurements retained. Export extends source arrays. No hosting or branches. Limitations: fixed shifts and device time zone, form submission time used for projected intake, no auto-dedup independently entered manual/form events, no timer/form amendment UI, no per-user authenticated audit log, no browser tests. New CI pending at commit time.

Exact-source JS harness: 5 new tests / 23 assertions passed before commit. Full Node suite and locked builds pending CI.

Verification follow-up: run 48082492031 (job 147534006041) completed with 31/31 tests, zero failures/skips, npm ci and both locked Vite builds. Corrected unrelated catalog annotations, guarded invalid report dates and delayed draft-submit actions, added actual meal draft → backup → overnight report → normalized export integration test and delayed duplicate regression. Follow-up CI pending at commit time; browser verification and deployment remain deferred.

## v57.5 modernization and member reporting
Parent f9ffed81; CI 48082818705 verified 33/33 tests, no failures or skips, locked installs and both builds. User authorizes ground-up rebuild with useful existing features retained/improved. New source-aware shared care entry for member and staff, optional profile setting, sleep/meal/drink/BM and staff bed-check observations, retrospective timestamps, separate source-group timeline, projected meal/BM forms, backup normalization and export. No actual member authorization, clinical verification or new infrastructure. Whole-repo cleanup, shared measurement aggregation, scheduled bed checks, configurable shifts, amendments, persistent designer drafts and browser tests pending. See MODERNIZATION_PLAN.md. New CI pending at commit creation.

Exact-source domain harness: 4 tests / 20 assertions passed. Full Node suite, import/export integration and both builds require CI.

## Fresh infrastructure integration
Verified main d0ff842 and CI 48083877355 success (38 tests from prior log verification). Created fresh AccessFlow-v2 (vvhulnygeyfkfzktkojd, us-east-1, ACTIVE_HEALTHY); old project untouched. Render AccessFlow workspace static site accessflow-demo live at https://accessflow-demo.onrender.com; initial deployment d0ff842 succeeded, Node 22.23.5, 983.71 kB JS / 258.21 kB gzip and 128.59 kB CSS / 18.74 kB gzip. Auto-deploy is on commit, not checksPass; dashboard change pending. New database migration applied, rolled-back staff/tenant/member/anon checks passed, tables empty, security advisor no lints. Public demo stays disconnected. Committed SQL sources, deployment runbook, Blueprint configuration, publishable key support and lazy workspace loading. Latest CI/Render measurement pending at commit time. Authenticated deployment blocked on membership-aware UI, scoped local storage and actual auth/API checks. No paid upgrade or old-project changes. Continue ground-up modernization; prior duplicate UI refactor was not committed.

## Shared controls and source-separated intake
Parent 19e2a9d: CI 48086862458 verified 39/39 tests, zero skips/failures and both locked builds. Render auto-deployment verified; main bundle 983.71 to 552.49 kB (43.8% smaller, not a runtime speed claim). Shared WorkflowTabs and ToolGroup replace duplicate implementations; member self-report access no longer depends on About me. Source-separated intake subtotals project legacy and care records without extra persistence. Added reporting regression. CI/Render pending at commit time. No infrastructure changes or paid services.

Executed exact-source JS harness: 1 test / 3 assertions passed before commit.

## v57.6 persistent designer drafts
Explicit profile-local designer draft save/restore/discard, relaxed label validation only in unpublished drafts, strict publication and automatic clearing of saved draft on publish. Catalog expanded to 383; eight new privacy/self-report concepts. Remaining: autosave, configurable shifts, scheduled checks, reconciliation, corrections, organization-scoped storage/membership-aware UI and browser tests. No paid services or new deployment environments.

Executed exact-source JS harness: 2 new designer tests / 8 assertions passed before commit. Full CI/Render verification pending.

## Configurable care shifts and bed-check planning
Profile-local three shift names and time boundaries shared by both residential and quantitative reports; old defaults preserved; local calendar overnight windows, common period picker. Optional bed-check interval derives slots from selected date/shift, records only explicit completed staff observations with stable scheduledFor linkage, rejects duplicates and future slots. Backup normalization and normalized export extended. Fixed three shift slots, device timezone, historical plan is not versioned, no clinical alarms, no independent browser verification. Prior CI 48088628438 succeeded; newest CI/Render pending at commit time.

Executed exact-source JS schedule harness: 3 tests / 13 assertions passed before commit.

## v57.7 workflow modernization
Parent 1f440dc; CI 48089375244 succeeded (45/45 previous log evidence). Responsive grouped staff sidebar and persistent profile selector; care and forms/tracking split from notes; diagnostics relocated to Settings, feature map to FAQ; dashboard cloud indicator corrected for public demo; redundant demo staff button and unused member declarations removed. Member How to use and optional My reports are separate routes, preserving primary presets. Added 12 staff and 10 member FAQ questions, search and contextual route actions; scoped visual styles. Pre-commit exact-source data/route harness 27 assertions passed. New Node/JSX CI and Render pending. Browser visual regression and full legacy CSS consolidation pending. No auth/database/provisioning changes. Main only.

### v57.7 live workflow verification and responsive follow-up
Commit 0993b2c: CI run 48095525566 job 147580442285 verified 48/48 tests, 0 failures, 0 skips, locked npm install and both builds; Render deploy dep-dcc27mojo6nc73cv06ig live. Follow-up: compact grouped page selector below 900px; desktop sidebar remains; member display settings summary moved into How to use, visible mode label Member Mode, redundant dashboard region removed. Catalog now 387 (three help/navigation foundations and one handoff-resume proposal). Updated relevant user and architecture docs. New CI/Render pending at commit time; no browser interaction/visual verification, no backend changes or new spending.

### Focused-panel spacing and browser verification
Parent b2e8af2: CI 48095945312 verified 48/48 tests, zero failures/skips and both locked builds; Render dep-dcc28lgae00c73bkm170 live. User screenshot shows Add heading against rounded border and empty-state panel against outer boundary. Legacy focused-panel has no padding; added scoped responsive panel inset, grid gap and wrapping, without changing theme or member preferences. Added actual built-demo Chromium smoke workflow using native CDP (no added dependency), testing Add geometry at 390/768/1440 widths in light and dark and member/staff FAQ navigation and compact selector. Screenshots captured as CI artifacts; latest execution and deployment pending at commit time. Live URL could not be reached independently from assistant environment; no claim of browser interaction with public production origin. No backend or infrastructure changes.

### Choice wheel rebuild
Parent 983f62f: verified 48/48 tests, six Add geometry scenarios, FAQ smoke and live Render deploy. User 16.5-second recording shows collapsed thin wheel, escaped chips and overlapping controls. Replaced legacy auto-sized CSS wheel with component-owned responsive SVG, fixed top pointer, equal sectors, editable 2–8 choices, full numbered legend, actual result alignment across repeated spins, timer cleanup and reduced motion. Choice is a suggestion, not a required activity. Added geometry/rotation unit tests and Chromium layout, spin and editing checks; screenshots in CI artifacts. Latest CI/deploy pending at commit. No new dependencies, infrastructure or costs authorized.

Choice-wheel follow-up: initial CI 48097659470 passed 50/50 Node tests and both builds, all three wheel square geometry cases (315, 361.77, 448px, zero overflow), but the reduced-motion browser assertion failed after a rapid spin. Explicit no-transition rule outside active animation and rendering barrier added; verify with new CI. Removed obsolete wheel CSS. Small other-game fixes: unbiased memory shuffle, cancel reveal/jump timers on reset/unmount, numbered accessible memory cards, labeled/disabled occupied Tic Tac Toe squares, snake tail/full-board handling and disable Start after game over. Browser smoke covers Tic Tac Toe and memory reset. No new games or feature expansion; main IDD workflows remain priority.

## Recording audit: disclosures and responsive editors
Parent d03c2d0 CI 48098062127 completed successfully. Reviewed sampled frames 0–580 seconds from user ZIP recording; nested Close labels, overflowing AAC/visual editors and stretched settings columns confirmed. Scoped old staff disclosure selectors to direct summaries; independent native Open/Close styling; removed fixed viewport editor rules and added intrinsic-width responsive grids, start alignment, wrapping and report text constraints. Member profile first; presets in separate group. Schedule Add duplication removed when primary Add destination exists. Browser checks add nested disclosure and visible dense editor overflow at 390/768/1440. New CI/Render evidence pending. No backend or paid infrastructure changes.

## Staff training prototype
Verified recording cleanup commit 45570c1: CI 48103122002 passed 50/50 tests, zero skips/failures, both builds; nested disclosures correct and 100 visible editor cards zero overflow at all three widths. Added separate Training & assessments route, sample member-reporting lesson, custom module builder with optional external HTTPS video link, 2–10 multiple-choice questions and pass mark, automatic scoring, immutable module version, local fictional alias and attempt history, reset and input validation. Demo-only storage separate from member backups; no production authentication, video upload/tracking or certification. Added unit/browser checks and FAQ. New CI/deploy verification pending at commit. No infrastructure or costs.

Exact-source precommit scoring/history harness: 5 checks passed. URL validation requires standard Node runtime and is covered by CI tests.

## Portrait and desktop workflow pass
Baseline 3435399: Actions 48103853253 logs confirm 53/53, zero skips/failures, both builds, 300 editor layout checks, training submission/history, choice wheel and FAQ; Render dep-dcc2qlou01pc738no8jg live. User clarified recording is portrait monitor (1080x1872, 589.13 s). Reviewed prior sampled frames including dense settings/editor views; compact navigation now applies in portrait up to 1200px, desktop unchanged. Added review work dashboard with dated schedule/note and draft counts (not completion/signoff), browser-local demo role landing settings, direct category care entry, explicit staff source choice, optional time/notes disclosure and separated reporting preferences. Added exact logic regressions and Chromium all-staff route screenshot/audit at 1080x1872, 390x844 and 1440x900; strict content overflow checks on dashboard/care. Other route overflow is logged for triage. Latest CI and Render pending at commit. No backend/provisioning changes.

Precommit exact-source logic checks: 9 assertions passed.

## Future assignment and training workflow pass
Parent f7804fc: Actions 48105000065 passed 56/56, zero skips/failures, both builds, explicit care source and timeline test. All-staff route audit at 390x844, 1080x1872 and 1440x900: 33/36 zero internal overflow, all 36 zero document overflow; Training showed 10px internal overflow at each width. Corrected full-width radio inputs with explicit size and wrapped text. New demo staff assignments route: 1–8 weekly occurrences, local calendar time, same-alias overlap warnings, cancellation history and overview count. Training assignments use module ID/version, alias and post-assignment passed attempts, due date, cancellation. New logic tests and browser workflow assertions; added member preset page screenshot audit and strict staff overflow checks. Catalog 392. Latest CI and Render pending at commit. No paid services or backend changes; public demo disconnected.

Exact-source precommit plan/training assignment harness: 19 assertions passed.

## Verified desktop/portrait development evidence
Main 1df207c (Actions 48105748389, job 147616885384): 60/60 passed, zero failures/skips, both builds successful; Render dep-dcc2uu8jo6nc73d0crmg live. Browser audit: 13 staff pages × 3 viewport sizes = 39, six default member pages × 3 = 18; every one measured 0 px content and document horizontal overflow. Training 10px regression corrected. 300 editor cards passed layout checks, six Add theme/width checks, staff care provenance/record save, staff assignment save/cancel, training assignment/assessment, choice wheel and disclosure checks passed. This follow-up makes member page overflow a hard assertion, adds native keyboard disclosure and actual phone touch emulation checks (new CI pending), updates feature map and records orientation-aware testing standards. Remaining: alternative member presets, expanded/nested states, real device testing, assistive technology checks, scoped authenticated persistence and normalized database, observation reconciliation. No charges authorized, no database changes.

## Daily workflow and report integrity pass
Verified parent a90fd46 (CI 48106147397 job 147618307573): 60/60 tests, zero skips/failures, both builds, 57 zero-overflow page measurements, 300 editor checks, keyboard disclosure, mobile touch, staff/training assignments; Render dep-dcc2vr1srm7s73bsjorg live. Daily documentation and handoffs now use only dated schedules and same-date support events/check-ins; undated activity fallback excluded from reports; handoff filename/date selector aligned. Handoff includes note review state, all-date response draft counts, source-separated care counts, next steps and support strategies. Care possible repeated-entry review is read-only, capped at 30, never automatically adjusts totals. Role-preview quick actions 0–4 browser-local; member presets explicitly set navigation; corrected misleading shared-profile copy. Added tests, updated guide/FAQ. New CI pending; no database or paid infrastructure changes.
