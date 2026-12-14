# Ground-up AccessFlow rebuild

## Current maintenance reference — December 2026

This pass separates the extra-world dispatcher, creative/everyday/music components, shared controls and CSS sections, and adds a current documentation index and repeatable audit. Next review oversized app/staff/member coordinators and historical engines incrementally, using measured workloads and unchanged tests.

---

User direction supersedes strict legacy architecture preservation. Existing source is a feature library, not a constraint on the new platform. Rebuild on main, retain useful member independence and staff features, replace redundant or dated implementations. No Render/Supabase provisioning yet.

## Audit baseline
Checkpoint f9ffed81: 204 source files; styles.css ~159 KB, StudentView.jsx ~32 KB, App.jsx ~30 KB, StaffView.jsx ~29 KB, StudentGamesPanel.jsx ~23 KB. Size is a review signal, not proof of poor performance. Whole-repository review/optimization is not completed.

## Target boundaries
- Domain engines: observation provenance, versioned forms, measurements, timers, corrections, schedules and goals; pure reducers and validated storage contracts.
- Shared UI: reusable accessible controls, data entry, navigation and timelines; member-facing simple language and optional disclosure.
- Workspaces: member, frontline staff, manager, clinician, training and administrator; navigation separate from authorization.
- Persistence: browser-local demo independent of cloud; future fresh organization-isolated backend, explicit migration and audit strategy.
- Styling: inventory CSS usage and accessibility before replacing with tokens and component-scoped styles; do not mechanically delete selectors.

## Sequence
1. Establish source-aware care and a unified observation contract; migrate parallel tracking and form projections without duplicating events.
2. Extract profile/workspace actions from App; split StudentView and StaffView by workflow; replace redundant panels only after identifying capabilities.
3. Audit data presets, utilities, games and styles; consolidate true duplicates, preserve meaningful accessibility variants.
4. Add browser workflows, lint/static checks, profiling baselines and test coverage; record before/after measurements rather than speculative speed claims.
5. Rebuild authorization, storage and fresh hosting separately after local platform development.

## Current limitations
The first care UI is a prototype, profile-scoped and staff-enabled, not actual member authentication or privacy enforcement. Historical form records lack provenance. Existing manual fluid report and new care timeline are not yet unified. Bed-check scheduling, configurable shifts, amendments, reconciliation, designer drafts and full cleanup remain open.

Deployment baseline: initial Render production bundle 983.71 kB JS (258.21 kB gzip), CSS 128.59 kB (18.74 kB gzip). Split member/staff workspaces at the lazy module boundary; measure actual generated chunks and browser behavior rather than claim speed gains. Fresh database has membership and temporary snapshot bridge with tested RLS, but authenticated client is not ready to publish.

Shared workspace controls now replace duplicate implementations; member care access is independent of profile tab. Intake reporting projects records by source rather than mutating originals. Continue with configurable shifts, drafts, scheduled bed checks and auth/persistence boundary.

## v57.7 workflow modernization
Grouped staff destinations with persistent member selection, compact grouped page selector on narrow screens, dedicated care and forms pages, direct dashboard actions, shared role-specific FAQ and scoped workspace tokens. Member navigation presets unchanged; help/report routes are optional supplemental destinations. CI/Render verified for initial workflow commit. Continue browser verification, usability feedback, legacy stylesheet ownership cleanup and normalized auth/persistence.

Focused member panels now share responsive content insets to prevent headings touching rounded borders. Added built-demo Chromium geometry and route smoke checks, with screenshot artifacts. Continue visual regression coverage and full CSS ownership cleanup; this is not a complete accessibility audit.

Choice Wheel replaced the collapsed legacy grid/translated chip design with an explicitly sized SVG and pure spin geometry, plus actual browser checks. Continue auditing other games for sizing and accessibility.

Limit game development to maintenance and accessible optional leisure; prioritize core IDD workflows. Choice wheel and existing game fixes remove redundant wheel styles and improve reset behavior.

Recording audit (0–580 seconds sampled): corrected ancestor disclosure selectors and fixed-width editor columns, reduced settings clutter and redundant Add content. Expand browser coverage beyond these checks; no claim of full accessibility conformance.

Added a separate training workflow rather than placing training controls in member documentation. Keep video links external; authenticated staff learning records require future organization authorization.

Portrait monitor recording is 1080x1872; media queries now consider orientation as well as width. Add all-staff route browser screenshots and overflow audits in phone, portrait monitor and desktop layouts. Review work and direct care categories reduce daily navigation and explicit provenance prevents an accidental direct-observation default. Future: resolve audited overflow, test member routes and implement assignment planning.

Verified 1df207c: 57 route/layout measurements (39 staff, 18 default member), all zero horizontal overflow; 60/60 Node tests, both builds, successful workflow browser tests and live deployment. Follow-up makes member reflow assertions mandatory and exercises native disclosure keyboard behavior plus actual mobile touch emulation. Orientation is first-class, not inferred solely from width.

Auth admission boundary implemented; real synthetic-account Auth/REST and normalized member-level RLS remain required before deploying a separate workspace.

Expanded browser test coverage for non-demo admission without credentials, alternate member presets, historical handoff and training renewal. Database authentication and RLS integration testing remain separate release gates.

Presentation readiness is a standing requirement. Added six guided demo entry points and realistic fictional linked data; isolate guided edits from the ordinary sandbox. Next: more guided interaction checks, visual polish, qualification and shift handoff workflows, normalized authorization.

Member visual cards share explicit icon/text spacing and responsive card sizing; validate internal bounds rather than relying only on page overflow. Guided AAC and activity-choice scenarios provide populated test cases.
