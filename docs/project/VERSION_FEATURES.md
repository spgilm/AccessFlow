# AccessFlow Version Features

## Current maintenance reference — December 2026

Package version remains 0.57.7; commit SHA and completed CI identify actual revision. Verified baseline 9398cd8 includes illustrated Member Mode, individualized access, twelve local play worlds, eight games and staff safeguards. Maintenance reorganizes source and docs without adding features. Older version descriptions are historical.

---


This file replaces the scattered per-version report markdown files. It keeps the feature history in one place so the project root stays less cluttered.

## v56.1 — Shared Staff Student Workspace

Changed prototype cloud sync semantics so student profiles are treated as workspace-level records rather than staff-owned records.

Behavior:

```txt
Any signed-in staff account can create a student profile.
A staff member saves the shared student list from Settings.
Other signed-in staff using the same workspace label can load that shared student list.
All loaded students are available in the Staff Mode student selector.
```

Implementation notes:

```txt
loadLatestWorkspaceSnapshot now loads the latest snapshot by workspace_label, not by user_id.
saveWorkspaceSnapshot still records the saving staff user_id.
SupabaseSyncPanel now says Shared staff workspace.
database/v56-1-shared-staff-workspace-policies.sql documents the prototype RLS update.
```

Safety:

This is still a prototype sharing model. It is not a production HIPAA/FERPA organization-membership model.

## v56.0 — Staff Declutter + User Guides

Staff Mode tabs were reorganized into expandable sections so each tab is easier to scan.

Added staff-side expandable groups:

```txt
Dashboard: Daily overview / Readiness and clutter review / Feature guide
Setup: Guided setup wizard
Students: Profile and presets / About Me and templates / Motivation and regulation / Communication and AAC
Choices: Student schedule choices / Talk board and First-Then / Visual library and icons
Schedule: Date and routine shortcuts / Review and add / Edit schedule and steps
Notes: Daily note / Goals and accessibility / Session notes and event log
Reports: Progress and handoff / Communication and support patterns
Settings: Prototype safety and data health / Account and cloud sync / Security and exports / Danger zone
```

Added full user guides:

```txt
docs/user/STUDENT_SIDE_GUIDE.md
docs/user/STAFF_SIDE_GUIDE.md
```

Product decision:

```txt
Staff Mode can contain many tools, but each tab should show a readable workflow rather than one long stack of panels.
```

## v55.1 — Student Visual Size + Play Access Fix

Fixed two student-facing usability problems.

Changes:

```txt
Restored larger emoji/icon sizing inside student visual containers
Added Staff-side Play access helper
Added Enable Play tab button in Staff Mode -> Students -> Student display/access settings
Default custom tab visibility now keeps Play enabled
Student navigation preview now says whether Play is visible or hidden
```

Staff path:

```txt
Staff Mode -> Students -> Student display and access settings -> Enable Play tab
```

The button sets:

```txt
studentModeLayout: tabs
studentNavigationPreset: core
showGamesTab: true
defaultStudentView: schedule
```

## v55.0 — Documentation Structure Cleanup

Reorganized markdown documentation so the project root stays focused on app files.

Root now keeps:

```txt
README.md
```

Documentation now lives in:

```txt
docs/
  README.md
  development/
  project/
  compliance/
  deployment/
  design/
  refactors/
```

This preserves the documentation while making the repo easier to scan and maintain.

## v54.0 — File Structure Organization Pass

Reorganized the formerly flat `src/components` folder into feature-oriented subfolders.

New structure:

```txt
src/components/
  app/
  shared/
  student/
    schedule/
    communication/
    support/
    profile/
    games/
  staff/
    dashboard/
    setup/
    students/
    choices/
    schedule/
    notes/
    reports/
    settings/
```

Added:

```txt
FILE_STRUCTURE.md
```

Product behavior is intended to remain unchanged. This is a maintainability and learning-path refactor.

## v53.3 — Play Tab Access Fix

Restores visible access to the games after the v53 declutter pass.

Changes:

```txt
Default Core navigation is now Schedule, Add, Talk, Help, Calm, Play
Student-facing Games tab label is now Play
Play remains visible by default
Me, Make, and other advanced sections remain hidden unless enabled
v52 games are still available inside Play
```

Product decision:

```txt
Decluttering should not make useful student features disappear.
Play can stay visible as a lower-priority, optional regulation/recreation area.
```

## v53.2 — Student Choice-to-Schedule Clarity Fix

Restores the independence path after the v53 declutter pass.

Changes:

```txt
Default Core navigation is now Schedule, Add, Talk, Help, Calm
Choose tab is renamed Add for student-facing clarity
Schedule screen now includes an Add to schedule launcher
Students can add approved choices directly from Schedule
Staff choice-bank language now says schedule choices / activities the student can add
Empty states explain that staff must add activity choices first
```

Product decision:

```txt
Independence tools should be visible in the student workflow.
Decluttering should not hide the path to self-directed scheduling.
```

## v53.1 — Choice Wheel Upgrade

Upgraded the Games tab Choice Wheel.

Changes:

```txt
Wheel visually spins before selecting
Each color segment can be labeled with a custom choice
Result shows the selected custom label
Reset labels button added
Color names are defaults, not fixed choices
```

## Current release: v53.0 — GUI Declutter Trial

**Purpose:** pause feature expansion and test a lower-clutter Student Mode.

**Student Mode default navigation:**

```txt
Schedule | Talk | Help | Calm
```

**Student navigation presets:**

```txt
Core: Schedule, Talk, Help, Calm
Simple: Schedule, Help, Calm
Communication: Talk, Help, Calm, Schedule
Builder: Schedule, Choose, Make, Help
Full: Me, Schedule, Choose, Make, Talk, Help, Calm, Games
Custom toggles
```

**Student-facing language changes:**

```txt
Profile -> Me
Board -> Talk
Relax -> Calm
```

**Staff Mode changes:**

```txt
Save -> Settings
```

Added `StaffGuiReviewPanel` to the Staff Dashboard to help catch when Student Mode is drifting back into a full/custom layout that may need review.

## v52.0 — Simple Games Pack

Added the Student Mode Games panel with:

```txt
Rock Paper Scissors
Choice / Color Wheel
Word Rescue
Tic Tac Toe
Snake
Dino Jump
Memory Match
Float Bird
```

Word Rescue is the kid-friendly Hangman-style game. It uses “rescue the word” language and avoids hangman wording or imagery.

## v51.4 — Duplicate Tabs Fix

Removed the old `student-mobile-quick-nav` block so Student Mode shows one tab bar instead of two.

## v51.3 — Navigation Symmetry Pack

Added an 8-tab structure for both Student Mode and Staff Mode.

**Student tabs:**

```txt
Profile | Schedule | Choose | Make
Board   | Help     | Relax  | Games
```

**Staff tabs:**

```txt
Dashboard | Setup | Students | Choices
Schedule  | Notes | Reports  | Save
```

## v51.2 — Staff Auth Gate Fix

Added a signed-out Staff Mode gate. If Staff Mode is opened without a staff session, AccessFlow shows a login/create-account screen instead of rendering the full StaffView.

## v51.1 — Staff Mode Fix

Added the missing `StaffReleaseReadinessPanel` import in `StaffView.jsx`.

## v51.0 — Student Navigation Cleanup Pack

Split the old overloaded Today screen into clearer Student Mode sections:

```txt
Profile
Schedule
Choose
Make
Board
Relax
Games
```

## v50.1 — Render JSX Fix

Fixed invalid JSX in four student panels:

```txt
src/components/StudentYesNoPanel.jsx
src/components/StudentSensoryPanel.jsx
src/components/StudentCommunityAccessPanel.jsx
src/components/StudentVocationalTaskPanel.jsx
```

## v50.0 — Solid Release Candidate + Visual Preference Pack

Added Student visual preference modes:

```txt
Balanced visuals + labels
Large visuals
Label-first
Labels only
```

Added Staff release readiness dashboard.

## v49.0 — Visual Coverage Audit + Suggested Icons

Added communication visual audit and suggested Font Awesome icon application for weak visual items.

## v48.0 — Visual Library Assignment Pack

Staff can assign saved Visual Library items to AAC and communication buttons, including emoji, Font Awesome, and uploaded image visuals.

## v47.0 — Communication Visual Customization Pack

Added reusable `StaffVisualChoiceEditor` and staff visual editing for sensory, self-advocacy, community, and vocational communication tools.

## v46.0 — Universal Symbol Labels + AAC Visual Editing

Staff can edit AAC labels, emoji fallbacks, and Font Awesome icons. More student panels use `IconSymbol`.

## v45.0 — Icon Library + Visual Symbol Flexibility

Added Font Awesome support, curated icon library, `IconSymbol`, and Staff Icon Library panel.

## v44.0 — AAC Expansion + Social Communication Pack

Added core words, quick phrases, feelings/intensity, social scripts, and staff AAC expansion settings.

## v43.1 — Prototype Warning Patch

Added persistent prototype safety footer warning:

```txt
Prototype only. Not HIPAA certified. Not FERPA certified. Do not use real student/client data.
```

## v43.0 — Alternative Access + Calm Mode Pack

Added calm screen, communication repair, large-button help mode, switch scanning prototype, eye-gaze friendly preset, calm-first preset, and staff alternative access guide.

## v42.0 — Activity Readiness + Reflection Pack

Added activity prep, reflection, try-again-later request, readiness review, and try-again-later queue.

## v41.0 — Self-Advocacy Passport + Support Pattern Log

Added About Me/self-advocacy passport, staff About Me editor, export, observation log, and activity support pattern indicators.

## v40.0 — Stabilization + Feature Presets + Release Candidate

Added feature presets, feature guide, feature map, and release-candidate checklist.

## v39.0 — Life Skills + Recommendations + Backend Readiness Start

Added community access, vocational supports, support recommendations, caregiver handoff, and normalized backend-readiness scaffold.

## v31–v33 — Communication and Student Autonomy Expansion

Added pain/body communication, sensory requests, regulation pathways, waiting supports, yes/no board, help request builder, decision support, stuck pathway, schedule change requests, communication history, guided schedule builder, and mobile quick navigation work.

## v30 and earlier — Refactor, Schedule, AAC, Support, and Cloud Foundation

Earlier versions established the visual schedule, staff/student modes, activity bank, choice board, reusable templates, Supabase Auth/cloud snapshot foundation, PWA scaffold, display settings, support-event logging, documentation panels, and major App.jsx refactors.

## Safety status

AccessFlow remains a prototype. It is not HIPAA certified, not FERPA certified, and should not be used with real student/client data.

## v57 expansion foundation
Explicit local demo build, storage namespace, no cloud connection in demo, retained workspace session gate, narrower static asset caching, regression suite, fresh deployment plan and 350-concept catalog. Full browser/build verification and dependency pins pending.

## v57.1 structured tracking
Staff Notes adds profile-specific fluid intake/output with US customary/metric switching, timestamp-based concurrent start/stop timers and nonnegative counters. Original units retained, normalized export includes measurements/timers/counters, legacy imports default to empty tracking. No change to existing countdown timer. Main-only development rule. CI records resolved dependency versions. Fictional records only.

## v57.2 conditional documentation
Three fictional branching forms (meal/intake, behavior, bowel observations), six reusable field types, nested required validation, hidden answer pruning, original-unit quantity storage, stopped timer duration copy and saved form history. Legacy import and normalized export extended. Catalog expanded to 365 concepts.

## v57.3 form designer and drafts
Profile-local custom form publishing and revisions, recursive editing of answer branches and required fields, version-specific persisted observation drafts, backup restoration and duplicate submission guard. Built-ins remain unchanged. Catalog 375 concepts.

## v57.4 residential reporting and history
Day and fixed shift windows, including overnight; named container capacities and partial servings; counter adjustment timestamps and legacy baseline; append-only manual measurement corrections; built-in meal-form fluid projection without a duplicate stored record. Tracking schema v2, backup and normalized export extended.

## v57.5 member care reporting
Staff-enabled member self-reporting in About me; shared care form, source-aware residential timeline, retrospective timestamps and backup/export support. Source does not establish verification. Existing form records projected read-only. Ground-up modernization direction documented.

### v57.5 deployment foundation follow-up
Fresh Supabase project with isolated snapshot compatibility schema and rolled-back policy tests; public Render static site verified live; separate demo Blueprint, publishable-key configuration and lazy member/staff workspace imports. Authenticated UI deployment pending.

### Shared workspace follow-up
Shared tabs and disclosure groups, member self-report independent of About me, source-separated residential intake projection and regression coverage.

## v57.6
Explicit persistent designer draft save/restore/discard, shared workspace controls, source-separated intake subtotals and 383 concepts.

### v57.6 care scheduling follow-up
Profile-local configurable shift boundaries, shared report controls, optional derived bed-check planning and explicitly linked completion records, backup/export support.

## v57.7
Grouped staff navigation, dedicated care/forms routes, member picker, simplified dashboard, optional My reports and How to use, searchable staff and plain-language member FAQ. Scoped workspace design tokens; no backend changes.

### v57.7 visual bug fix
Responsive focused member panel padding and nested empty-state spacing, plus Chromium browser smoke and screenshot capture in CI.

### Choice wheel rebuild
Responsive SVG wheel with fixed pointer, clear equal segments, 2–8 editable choices, accessible result, reduced-motion support and repeated-spin alignment tests.

Minor existing-game quality fixes: memory shuffle/reset, Tic Tac Toe accessibility, Dino timer cleanup, Snake end state and game-over controls. Removed legacy wheel CSS; browser test explicitly verifies reduced motion and rendering.

### Recording-driven usability fixes
Correct nested disclosure actions, responsive communication editors, non-stretched settings cards, member profile/preset separation and removal of redundant Add content on Schedule.

### Training assessment prototype
External video links, sample/custom modules, multiple-choice questions, configurable pass marks, scoring and browser-local attempt history. No video hosting or verified staff completion.

### Portrait and desktop usability follow-up
Orientation-aware compact navigation, role-preview landing page preferences, actionable review rows, direct care category selection and explicit source selection, optional detail disclosure, expanded staff route browser audit.

### Daily operations and training assignment follow-up
Future staff plans, weekly occurrences and overlap warnings, role-specific landing pages, dated documentation review, source-aware care entry, version-pinned training assignments, responsive training radio fix and expanded browser audit.

Verified desktop/portrait pass: 60/60 Node tests and 57 route measurements with zero horizontal overflow. Added stronger member layout assertions and native keyboard/touch smoke checks; new run pending.

### Daily workflow integrity
Date-specific notes/handoffs, source-separated care summary, read-only repeated-entry candidates, per-role quick actions, preset navigation correction and honest local profile copy.

### Training renewal and staffing review
Shared local training state, optional renewal periods, version-pinned staffing checks, preserved assessment history, no credential certification.

### Workspace admission
Membership-aware root gate, server identity and RLS membership lookup, scope-bound snapshot access, memory-only authenticated state. Public demo remains isolated.

### Browser expansion
Separate workspace admission smoke, four alternate member presets at three sizes, historical handoff and training renewal checks; grouped care-pair scan.

### Guided demo presentation foundation
Six task-based scenarios, three fictional profiles, linked schedules/care/forms/notes/training/plans, isolated temporary session and reset/exit controls, presentation regression tests.

### Visual card spacing
Independent icon and text tracks, wrapping labels, adaptive card columns, contained images, larger accessibility variants and visual gap browser checks. Simplified activity-add cards.

### Schedule and icon picker reflow
Synchronized visual slot dimensions, typed image/Font Awesome rendering, wrapping schedule and step labels, responsive modal icon grid, native Escape/focus handling and six-viewport browser tests.
