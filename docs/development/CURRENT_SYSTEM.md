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
| Recreation and learning | MemberPlayLab, ExtraPlayWorld, MemberPracticePanel, StudentGamesPanel | Twelve local play worlds, eight existing games, separate practice. See [play-world guide](PLAY_WORLDS.md). |

The nine approved IDD expansion areas are communication/AAC, sensory support, individualized health, independent living skills, adaptive accessibility, emotional wellness, community participation, social skill development, and self-advocacy/consent. The catalog is an inventory of ideas/statuses, not a validated clinical feature list.

## Staff workflows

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

## Schedule and AAC release-readiness boundary

Visual scheduling and AAC are the primary member workflows. Planned local wall-clock times are optional plan metadata, not occurrence timestamps; reminders are in-app and session-only. Routine append is non-destructive; timers derive remaining time from an elapsed deadline. No reminder or timer automatically completes a task. The full AAC board can open inside an active task without changing its current step. The grid-size preference is profile-keyed and transient.

Approved phrase audio is stored on existing profile-owned vocabulary items. The local WAV validator accepts bounded 16-bit PCM, canonicalizes the data without original metadata, and checks exact configured phrase correspondence before playback. New saves are limited to 20 recordings and 750,000 encoded characters per profile; imported records are not deleted to meet the budget. This is an application limit, not a guarantee of browser storage capacity across all profiles. Playback requires an explicit action; message changes, hidden pages, and unmounts stop member AAC audio. Local voices remain preferred; browser-default speech may use an online service and requires a member choice. A generated speaker-test tone is a diagnostic, not speech.

Bundled speech review: eSpeak NG (https://github.com/espeak-ng/espeak-ng) is a GPL-3.0-or-later synthesizer with WAV output. Consider an isolated build-time generator of original generic phrases rather than shipping a runtime. Review the exact engine/voice version, output rights and attribution before committing any generated audio. Piper's voice licensing guidance (https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md) distinguishes engine rights from voice/training-data rights; model provenance and any base-model restrictions must be reviewed separately. No third-party voice or bundled speech assets have been acquired or cleared. A release candidate still needs physical Android and iOS audible playback, assistive input and participant usability validation. Do not present synthetic PCM test tones as spoken phrases.

### Offline prototype and alternative input

The development-only script `scripts/prototype-offline-aac.mjs` generates eleven fixed generic phrases using the installed eSpeak built-in en-us voice at 135 words/minute and amplitude 90. It canonicalizes WAVs, checks non-silence and writes SHA-256 provenance. It does not install software, request network access, consume member data, or make any runtime speech assets available. The locally evaluated engine is eSpeak 1.48.15 (Debian package 1.48.15+dfsg-3+b2). See https://www.gnu.org/licenses/gpl-faq.html for the distinction between software licensing and output rights; confirm voice-specific rights before release. Candidate audio requires exact-phrase human transcription, intelligibility and volume review, and physical device playback validation.

AAC scanning supports an explicitly enabled focused keyboard target: right/left moves, Enter/Space selects, Tab leaves. No global key listeners or automatic selection. Physical switch compatibility is unverified. The task creation preview respects configured visual preferences; unchanged suggested labels can retain their authored visuals even when reordered. The existing default generator path is unchanged.

### Draft step editing and CI efficiency

Removing a step in the member activity editor preserves the selected surviving step and its timer; removing the selected step selects the next surviving row or the previous row at the end. This is transient draft presentation, not a saved schedule change. The open draft PR uses one pull-request verification per revision; main pushes and manual dispatch remain eligible for the full unchanged verification suite. Superseded pull-request runs may be cancelled, without cancelling main verification.
