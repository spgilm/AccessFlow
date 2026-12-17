# Current system: architecture, behavior and boundaries

This guide supersedes older version-specific architecture descriptions. The app is a React/Vite single-page prototype with domain-specific hooks, local fictional data and a separate authenticated workspace admission path. It is not a production records system.

## Entry, configuration and runtime

1. `src/main.jsx` reads build-time deployment mode and mounts either `PresentationRoot` (demo) or `WorkspaceAdmission` (workspace).
2. Demo uses a dedicated `accessflow.public-demo.v1:` browser namespace. Guided scenarios use a separate in-memory Map and a React remount key; resetting or exiting a scenario discards its temporary edits, not the ordinary sandbox.
3. Workspace admission checks the current auth session and staff membership before mounting App. Stale membership responses are ignored and sign-out removes admission. Server row-level security governs actual requests.
4. `App.jsx` coordinates selected profile, mode, dates, schedule, libraries and documentation, and delegates domain actions to hooks. Components do not own a second persistent copy of the same record.
5. `profileProjection.js` derives the selected profile's schedule, AAC rows and normalized preferences without writes; App memoizes that projection by immutable profile identity and editable date. `memberPresentation.js` derives CSS classes and visibility flags without side effects. Staff assignment normalization is memoized by its source array.
6. `StudentView.jsx` resolves allowed member routes from profile display settings; `StaffView.jsx` renders configured staff workflows. The historic folder and component name `student` means Member Mode, not a restriction on age or setting.

## Member-facing workflows

| Area | Main modules | Behavior and boundary |
|---|---|---|
| My day | MemberDailyFocus, MemberNavigation, ActivityCard, FirstThenView | Current/next visual context; explicit selection and completion; user can refuse or defer. |
| Activities | StudentInlineSteps, StudentActivityDetail, StudentChoiceBank, StudentGuidedScheduleBuilder | Step-by-step navigation; optional spoken instructions; approved choices distinct from today's schedule; completion marks are not independent-performance proof. |
| Communication | StudentChoiceBoard, StudentAacCoreWordsPanel, StudentQuickPhrasesPanel, StudentCommunicationRepairPanel | Choose words/pictures, compose, undo, clear and explicitly say/send; favorites and categories; no automatic consent or support report. |
| Support and regulation | StudentSupportPanel, StudentYesNoPanel, StudentBreakPlan, StudentCalmScreenPanel, StudentRegulationPathway, StudentSwitchScannerPanel | Voluntary help, pause, refusal, calm options and alternative access. No forced participation. |
| Personal space | StudentAboutMePanel, MemberGoalsPanel, StudentCheckInPanel, StudentRewardPanel | Preferences and member-visible goals; reward tools are optional; self-report and staff observation remain distinct. |
| Community and independence | StudentCommunityAccessPanel, StudentVocationalTaskPanel, StudentActivityPrepPanel, StudentActivityReflectionPanel | Individualized preparation and voluntary activities/reflection; no requirement to participate or disclose private information. |
| Recreation and learning | MemberPlayLab, ExtraPlayWorld, MemberPracticePanel, StudentGamesPanel | Fifteen local play worlds, eight existing games, separate practice. See [play-world guide](PLAY_WORLDS.md). |

Member Settings includes individually reversible one-step and spoken-step preferences alongside larger text, spacing and other access options. Defaults for existing profiles are unchanged. A shared read-only example previews step layout, size, spacing and image/word mode in member and staff settings. In one-step presentation, optional support annotations are under a disclosure; they do not become verified observations. Settings changes do not complete steps or change recorded support levels. Keyboard navigation recovers focus to the current step if its previous/next control becomes disabled at an endpoint.

Practice includes an optional two-choice-at-a-time pretend snack plan. Both selections can be skipped or changed, and stopping discards the component's local state. It does not document food, fluid intake, assistance, an outcome, or a score. Three more optional illustrated plans cover preparing for a pretend appointment, shopping, and work. Each uses a single two-option group, reversible selection, explicit skip and review, and a private session-only summary. Keyboard focus moves to the current heading and returns to the original launcher on exit, including all eleven existing practice topics. Staff desktop navigation keeps the selected member selector in view while its sidebar scrolls; unit-wide bed-check scope remains explicit.

The nine approved IDD expansion areas are communication/AAC, sensory support, individualized health, independent living skills, adaptive accessibility, emotional wellness, community participation, social skill development, and self-advocacy/consent. The catalog is an inventory of ideas/statuses, not a validated clinical feature list.

## Staff workflows

The Overview review list links directly to Reports for the selected member. Reports exposes a keyboard-operable jump to weekly progress, including recovery if its disclosure was closed. Weekly reports and the prompt-level CSV now use only explicitly saved schedules during the selected Monday–Sunday week through the selected report date. Missing dates, saved empty days and later excluded dates are distinct; no denominator is displayed as an unavailable percentage rather than 0%. The report uses current records, not an immutable historical as-of snapshot. Goal target semantics, complete historical records, full support event CSV and profile backups remain unchanged. The schedule editor retains its existing fallback for unsaved dates.

Staff Mode is configuration, support and documentation rather than the default member interface. Staff navigation exposes dashboard, assignments, schedule, bed checks, care, forms, notes, reports, students, choices, setup, save, training and help. Profile configuration controls which tools a member sees, visual mode, navigation preset, text size, spacing, choice density, touch size, spoken instructions, independence options and access supports.

Staff record paths retain their historical safeguards:

- Overnight checks require explicit Awake/Asleep confirmation; recording and occurrence timestamps are separate. Cutoffs, corrections, and review history must not silently rewrite original evidence.
- Conditional form visibility follows the authored schema; hidden answers are pruned, submitted schema snapshots preserved, and drafts scoped to their context.
- Care-plan revisions are profile-local and append-only, with stable identity, effective dates, review attribution, retirement and exact observation links.
- Health observations are descriptive, not diagnosis or treatment recommendations. Member-reported, staff-observed and reviewed sources must remain distinguishable.
- Backup review validates before replacement; redacted diagnostics avoid unnecessary record content. Cancellation returns focus to the native file chooser. Reports and exports are fictional, not official records.

## Data and integration boundaries

`src/data` owns default settings, starter fixtures, catalogs and presets. `src/utils` owns deterministic transformations, validation, historical ordering and record export. `src/hooks` coordinates React actions, persistence and effects. `src/services` contains external service integration. `database/fresh` is the isolated workspace migration and synthetic SQL verification; older SQL files are historical scaffolds.

Demo never uses Supabase configuration. Authenticated active storage is memory-only while durable organization-scoped persistence is unvalidated. Snapshot bridging is not normalized record storage. Browser publishable keys are not service-role secrets. Never enter credentials into documentation or real records into the demo.

## Visual and accessibility architecture

Use native buttons, labels, inputs and disclosures. Give controls meaningful accessible names, keep focus visible, restore focus on cancellation and return navigation, and never use a decorative SVG as the only input. Images and symbols are optional; preserve personalized photographs and selected symbols. Text-only, larger text, spacious layout, reduced choices, reduced motion and larger touch settings remain independent profile preferences.

CSS loads in this exact order: base `styles.css`, `legacy-workflow.css`, `legacy-access.css`, `workspace.css`, `member-experience.css`, and `play-worlds.css`. The maintenance split preserves the original rule order; it is a source-organization change, not a measured runtime speedup.

## Verification and evidence

The prior green commit and evidence are in the [checkpoint](../project/DEVELOPMENT_CHECKPOINT.md). Unit tests validate pure logic; populated browser tests exercise actual rendered controls at six viewport sizes. Geometry assertions detect overflow and hidden/unavailable controls, not comprehension or user satisfaction. Screenshot artifacts support visual review. A Render build can be live before CI completes because the existing service's auto-deploy trigger is commit. Do not infer usability, compliance, security certification or performance improvement from a green build.

## Extending the system

Add pure state transitions first, a small view second, and tests third. Keep play state local and optional. Add a profile visibility setting for significant member tools. Document user workflow, data and access boundaries, failure recovery, test coverage and limitations. Review the [maintenance guide](MAINTENANCE_GUIDE.md) and [inventory](REPOSITORY_INVENTORY.md) for concrete entry points.


## Coordinator decomposition — maintenance pass 3

App delegates its shared heading to `components/app/WorkspaceHeader.jsx`; Member Mode delegates personal space to `student/profile/MemberPersonalSpace.jsx`; Staff Mode delegates the reports route to `staff/reports/StaffReportsScreen.jsx`; ProfileManager delegates display configuration to `staff/setup/MemberDisplaySettings.jsx`. Each receives explicit props and callbacks. Existing DOM, route conditions, profile identities and mutation boundaries remain intact. The profile fieldset preserves preset merging and all individualized switches. The report screen preserves review context, date selection and navigation to forms.


## Maintenance pass 4

`MemberIndependenceSettings.jsx` owns controlled presentation of the schedule-independence fieldset; ProfileManager retains the parent patch callback. The optional browser speech-recognition constructor lookup is shared in `src/utils/speechRecognition.js` by three activity-entry forms. Resolving availability does not activate recognition; the respective form still owns its explicit activation, errors and stopping behavior. The existing browser speech engine may use its own service; this refactor does not establish local-only speech processing. No new speech integration or permissions are requested.

## Member navigation, display preferences and intentional AAC

The member header exposes Settings, Larger text, Light/Dark and Read aloud (both on and off). `MemberSettings.jsx` is a dedicated page within the existing member workspace, not an anchor to footer controls. An open Settings page leaves the current route mounted but hidden and inert; exiting restores focus, and the sticky quick navigation only contains profile-enabled Home/Talk/Help/Calm routes. Running timed games and automatic switch scanning stop without silently resuming. Staff mode still passes through the existing PIN/admission guards. Member large text and spacing use the validated profile preference updater, retaining other preferences and historical records.

AAC composition and recently chosen vocabulary stay transient in the member board; clear and undo never append support events. Say explicitly speaks and records a board message with no implication of verified delivery. Existing direct requests remain explicit records and historical board selections are kept in their original records, not reclassified as intentional communication.
