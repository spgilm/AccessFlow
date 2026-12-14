# Code maintenance and feature approval

## Current maintenance reference — December 2026

See [maintenance guide](../development/MAINTENANCE_GUIDE.md) for meaningful comments, module boundaries, measured optimization and documentation updates. The repository-wide inventory covers tracked source paths; initial cleanup targets recent play modules and CSS. Run npm run docs:audit and npm run docs:inventory to identify remaining gaps.

---


## Development policy

- New user-facing capabilities require explicit approval before implementation. Present the intended workflow, benefits, risks and acceptance criteria first.
- Continue confirmed bug repairs, behavior-preserving refactoring, accessibility repairs, regression tests, code organization and documentation without a separate feature decision.
- Work exclusively on main; preserve database-independent demonstration mode, existing tests and six-viewport populated interface coverage. Do not add paid services.
- Verify remote checkpoints and clearly distinguish authored tests from completed CI.

## Documentation standard

Each module explains its responsibility and boundaries. Each named function describes inputs, result, side effects and important invariants where applicable. Each loop, map/filter/reduce traversal and recursive operation explains the collection it processes, why it traverses it, and how it preserves identity/order or avoids mutation. Prefer comments that explain intent and constraints, not merely repeat syntax. Keep comments updated when logic changes. Apply this incrementally to existing modules; do not claim repository-wide coverage until audited.

## Backup restore module map

| Module | Responsibility |
| --- | --- |
| src/utils/importHelpers.js | Normalize workspace/profile data, match retained records by identity, assemble blocking and informational diagnostics. |
| src/utils/backupFieldIntegrity.js | Pure source-present field comparison, narrowly scoped legacy equivalence, and redacted field labels. |
| src/hooks/useCloudSnapshotActions.js | Coordinate file reads, preview lifetime, explicit confirmation and existing snapshot operations. |
| src/components/staff/settings/DataManagementPanel.jsx | Render review and accessible confirmation/cancellation controls. |

### Review flow

Read JSON -> validate envelope and identity -> normalize candidate -> inspect retained fields and exclusions -> show blocking issues and separate compatibility notices -> explicitly confirm only a clean, current preview -> replace workspace.

Recursive comparison preserves source array order and source-present fields while permitting added defaults. Legacy zero draft revisions and false LOA range flags are equivalent to absent flags only at their specific known locations. The original source is never mutated. Record values are not included in field diagnostics.

### Incremental audit priorities

1. Import/export and snapshot orchestration.
2. Overnight check state, queue classification and correction history.
3. Conditional schema, draft and submission reducers.
4. Care observation/review and measurement projection.
5. Staff navigation and shared UI components.
6. Remaining modules, scripts and regression fixtures.

This is an incremental maintenance standard, not a claim that all existing functions and loops have already been documented.

## Overnight bed-check architecture (incremental audit)

- `src/utils/unitBedChecks.js`: pure plan validation, append-only entry validation, chronological chart projection, actionable queue classification, historical reporting and draft roster operations. Latest-entry lookup follows append order, not scheduled-time sorting; current and outstanding rounds share the actionable-slot predicate. Clock values are passed explicitly where deterministic behavior is required.
- `src/components/staff/notes/UnitBedChecks.jsx`: coordinates navigation, date/unit scope, clock and print selection; delegates recording, setup, matrix and reporting UI. Quick actions explicitly record status; suggestions do not constitute observations. The matrix restores focus and navigates actual scheduled cells; correction handlers carry expected entry identity. LOA coverage remains distinct from direct observation. Component boundaries are listed below; remaining collection traversal documentation is incremental.
- `test/bed-check-recorded-history.test.js`: cutoff and correction history, matrix navigation, latest-entry lookup and actionable-round agreement.

Flow: draft roster -> validated immutable night plan -> due slot -> explicit staff action -> append with actual recording timestamp -> latest-entry projection -> reporting or historical cutoff. Do not use scheduled time as recording time or treat inferred status as a confirmed observation. No database is needed for these pure operations.

Accessibility review: existing source includes explicit status buttons, labeled form controls, matrix row/column headers, keyboard navigation, focus restoration and alert feedback. This is source inspection, not new browser or assistive-technology validation.

### Overnight presentation boundaries

All files below reside in `src/components/staff/notes/`. Components remain module-scope React functions with unchanged props, DOM structure, keys and persistence callbacks. The shared review predicate in the utility is used by both matrix and timeline; it delegates due/unrecorded classification to the same actionable predicate as the queue.

| Module | Responsibility |
| --- | --- |
| BedCheckCell.jsx | Explicit recording and append-only correction editor, historical entry display |
| BedCheckRoster.jsx | Draft schedules, reusable preference consent, schedule preview |
| BedCheckMatrix.jsx | Filtered matrix, focus restoration, keyboard navigation and saved-entry advance |
| BedCheckReports.jsx | Handoff, historical trend, cutoff controls and print projections |
| BedCheckRecording.jsx | Current/earlier queues, explicit quick actions, LOA return and saved receipt |
| bedCheckLabels.js | Shared compact status labels |

Source accessibility review retained existing labeled controls, status/alert regions, keyboard help, focus restoration, explicit action buttons and textual trend equivalents. No new capabilities were implemented. Browser and physical assistive-technology validation remain distinct; collection traversal annotations remain incremental.

### Overnight domain boundaries

The stable unitBedChecks.js facade re-exports validation, queues, roster and reports; appendBedCheck remains the explicit write transformation. bedCheckValidation.js owns timestamp and plan validation, normalization and append-order state lookup. bedCheckQueues.js derives actionable work and navigation. bedCheckRoster.js creates schedules and future preferences. bedCheckReports.js derives historical and handoff projections. Dependencies point toward validation, never toward the facade. No module persists records or requires a database.

### Conditional form audit (initial source review)

conditionalForms.js validates bounded recursive schemas, projects visible questions, prunes inactive answers, validates submissions and compares historical schemas. ConditionalFormsPanel.jsx exposes labeled controls, validation descriptions, status announcements and draft-reset confirmation. Further draft workspace reducer inspection and traversal documentation remain pending. Source inspection is not assistive-technology testing.

### Conditional form boundaries

- conditionalForms.js is the stable public facade; conditionalFormSchema.js owns recursive validation and schema identity, conditionalFormAnswers.js owns visible branches and answer transformations, conditionalFormSubmissions.js owns explicit immutable snapshots and historical import diagnostics.
- formWorkspace.js owns profile-local publication and draft reducers. Draft ID, exact template version, timestamp and revision guard stale submission/reset; no reducer persists data directly.
- ConditionalFormsPanel.jsx coordinates selection, consent and saved receipts. ConditionalQuestionInput.jsx renders controlled fields and SubmittedForm.jsx renders read-only historical records with provenance disclosure.

Source accessibility review: retain input labels, invalid-field descriptions, first-error focus, reset consent and focus restoration, status announcements, stopped-timer selection and original units. Browser execution and real assistive-device validation are separate. Overnight remaining traversal annotations and FormDesigner audit remain incremental.

### Member support and form designer audit
voluntarySupport.js builds explicit member messages and gates automatic scanning; no state or persistence. Sensory and regulation panels delegate support logging to the existing callback. Profile-keyed regulation/scanner components prevent retained selections on member changes. FormDesigner remains local authoring with stable-ID edits, recursive branch display and explicit save/publish callbacks; document function and traversal intent incrementally. Remaining profile-level accessibility and designer traversal audit pending.

### Task support boundary
taskRecovery.js builds contextual explicit messages without mutating an activity. StudentInlineSteps renders the existing ordered sequence and assistance controls; its recovery callback is passed through StudentActivityDetail and StudentView. Existing readiness summaries consume known message types without converting them into staff observations. Member checklist and support annotations remain distinct from verified observed performance. Remaining historical assistance provenance and traversal documentation pending.

### Task assistance observation boundary
careObservations.js validates explicit source, kind, status, task and optional plan reference before appending. CareObservationForm.jsx owns temporary input state and actual recording time; ResidentialCarePanel.jsx projects original task/reference in timeline, candidate review and historical snapshots. No checklist state is mutated. Repeated-entry grouping and disposition validation compare task text for the assistance category; matching text is not proof of duplicate identity. Further source-wide traversal documentation remains incremental.

### Community and social support boundaries
communityParticipation.js contains pure fictional rehearsal lookup/feedback and explicit contextual preparation message construction. StudentSocialScriptsPanel separates real messages from local-only rehearsal; StudentActivityReflectionPanel skip is local-only and keyed by member/activity. Community card customization remains authoritative. FormDesigner identity lookup and branch transformations documented further; full repository traversal audit and physical accessibility testing remain incomplete.

### Contextual participation and external care-plan references
communityParticipation.js resolves optional activity by explicit identity and builds immutable contextual message projections. CommunityAccessPanel owns local selection keyed by profile; existing practice component remains non-recording. CareObservationForm preserves external reference text for non-bed-check categories; careObservations.js validates length without inferring approval. Existing conditional form versioning is the basis of future configurable health workflows; CARE_PLAN_GOVERNANCE.md records unresolved governance requirements. Remaining comprehensive traversal and accessibility audit incomplete.

### External plan register boundary
carePlanRegister.js validates and projects immutable append-order revisions, exact reviewed link snapshots and cutoff eligibility. CarePlanRegisterPanel owns transient draft and reviewer input; App supplies recording time. CareObservationForm preserves optional reference and separate exact link; appendCareObservation validates profile-local eligibility. Backup comparison checks revision history and conflicting linked identity; export retains original link. Full traversal audit and physical accessibility remain incremental.

Register transition hardening: retirement resolves the latest non-draft revision independently of the latest draft. Import checks both revision record ID and stable plan/revision tuple, and validates eligibility at the original observation timestamps. Append refuses noncanonical retained history instead of silently dropping it.

### Descriptive form observation context
formObservationContext.js validates optional portable metadata separately from question schemas and checks exact eligible links on submission. FormObservationContext.jsx owns controlled transient fields; ConditionalFormsPanel retains existing draft guards, resets context on template selection and successful submission. SubmittedForm displays historical context, residential reporting lists explicit forms separately at cutoff. Backup validates both care and form links; normalized export retains submissions unchanged. Broader traversal audit remains incomplete.

### Persistent form context boundary
formObservationContext.js owns incomplete draft validation and final context construction; formWorkspace.js retains context on answer edits and advances the shared revision on context edits. ConditionalFormsPanel derives context from the exact selected draft, not independent transient state. Draft import checks exact plan snapshot conflicts and discloses missing links. Context reset uses existing confirmation and revision guard. FormDesigner fresh identity annotation added; comprehensive traversal audit remains incremental.

### Descriptive starter authoring boundary
DescriptiveObservationStarters data module creates fresh question trees per scope; FormDesigner copies one under fresh identity and requires explicit publish. Existing schema and context validators handle exact version and plan link; no custom clinical projections. Context editor consolidates imports and documents explicit patch. Browser reload regression runs after existing guided isolation assertion in disposable sandbox. Comprehensive traversal audit remains incomplete.

### Published category and descriptive history boundary
Schema validator accepts only explicit supported custom category metadata; fingerprint already includes all fields. FormDesigner configures a draft only. Existing context validation resolves fixed category from retained schema, and backup compares exact published versions. DescriptiveFormHistory projects cutoff-qualified rows with exact category/source filters and submission counts; no clinical totals are changed. Added comments for new traversal/authoring paths; full source traversal and physical accessibility audit remain incomplete.

### Descriptive reporting boundary
formObservationContext.js keys exact saved plan tuples and retains historical option order. DescriptiveFormHistory owns independent filter state and static expanded print rendering; SubmittedForm shares the retained-answer projection with descriptiveReport.js. Handoff traverses cutoff-qualified rows by explicit source, retains schema labels and original units, discloses orphan links, and never changes clinical totals. Existing print isolation is retained. Comprehensive traversal documentation remains incremental.

### Print and cutoff continuity
DescriptiveFormHistory retains interactive disclosure nodes during print and separately renders static articles. ResidentialCarePanel keeps the listing mounted for valid zero-row cutoffs so active exact selection is not reset. descriptiveReport validates cutoff bounds, labels the resolved event-day zone and projects original client session attribution. Full traversal documentation remains incremental.

### Local review boundary
handoffReview.js captures and compares exact report/member/date/client session and actual explicit review time; reviewedHandoffText exports the original snapshot with disclaimers. HandoffReportPanel holds transient state keyed by profile, never writes source observations. workspaceReview.js counts original drafts separately by enabled context and entered answers; ConditionalFormsPanel displays version-specific details. Comprehensive traversal audit remains incremental.

### Historical handoff review boundary
handoffReview.js validates portable snapshots, normalizes original append order, rejects conflicting identities and guards against dropping invalid retained history. App checks exact current report and supplies actual save time. HandoffReviewHistory projects selected event day and UTC recording cutoff without changing source rows; historical downloads use saved text. HandoffReportPanel retains local review separately. New traversals documented; broader FormDesigner and comprehensive source audit remain incremental.

### Historical review chronology and authoring traversal
normalizeHandoffReviews visits original order and rejects backwards recording instants rather than sorting; append refuses invalid retained history, and backup preview detects exclusions. History panel discloses invalid retained rows when present. Browser checks actual reload, original snapshot and exact Blob text at the download boundary and profile isolation. FormDesigner annotates matching option append/filter and patch scope. Broader traversal review remains incomplete.

### Retained handoff replacement boundary
handoffReplacement.js compares member-scoped history identities and exact source fields bidirectionally, retains shared append order, counts omissions/additions and reports generic conflict reasons. Import inspection integrates the pure comparison; useCloudSnapshotActions preserves fingerprint/scope guards and explicit omission consent; DataManagementPanel binds acknowledgement to preview token. Download sanitizes prefix independently of suffix. FormDesigner candidate/draft distinction documented. Full traversal and physical accessibility audit pending.

### Historical replacement traversal
historicalReplacement.js compares member-scoped canonical collections, exact identity/alternate plan tuple, shared append order and cross-collection historical schema fingerprints. Night metadata and entries are compared separately so valid correction append remains possible. Current raw rows are checked against the existing normalization/legacy policy. Counts and generic diagnostics only; no merges or writes. Import/restore integrates separate historical summary with existing handoff summary and preview token. FormDesigner version-allocation boundary annotated; broader traversal review pending.

### Tracking and editable documentation boundary
historicalReplacement.js reuses canonical tracking normalization, compares timer lifecycle with only a running-to-stopped exception, and separates counter baseline metadata from adjustment history. documentationReplacement.js validates stable legacy saved-record IDs and editable date-keyed notes without inventing source/time fields. Daily replacement consequences share the existing preview token, while mutable settings and unfinished drafts remain outside immutable comparison. FormDesigner allocation boundary documented. Broader traversal and physical accessibility testing incomplete.

### Backup diagnostic projection and export audit
backupReviewSummary.js centralizes omission/changed-note counts and local admission; cloud uses the same counts with stricter rejection. backupDiagnosticGroups joins existing diagnostic categories without interpreting source payloads; BackupReviewDiagnostics filters display only and is keyed by preview token. DataManagementPanel retains global blocking and consent. normalizedExport adds profile-scoped saved observation/check-in/session-note and published-schema arrays, not unfinished drafts. Portable backup remains authoritative. Mutable schedules/activities, preferences, progress goals, presets and working drafts are not immutable history. Consolidated duplicate QuestionEditor patch documentation. Comprehensive traversal review and physical-device accessibility remain incomplete.

### Redacted review projection and native focus
redactedBackupReview.js builds new count-only objects using fixed collection labels and generic unknown-category aggregation; no arbitrary strings or source object spreads. DataManagementPanel explicitly downloads fixed-name JSON, independently of diagnostic selection or restore eligibility. Cancel restores native selector focus with layout-phase fallback and focus-within styling. Browser intercepts actual Blob and exercises keyboard Enter. FormDesigner copy identity annotation expanded. Full traversal and physical accessibility testing incomplete.

### Member daily entry
memberDailyFocus.js is a pure read-only projection of incomplete activities and configured routes. MemberDailyFocus presents current and next items and explicit support navigation, with existing schedule detail callback and focus return. StudentView places optional schedule tools below tasks and separates primary help from additional tools. WorkflowTabs preserves native buttons and labels, with optional decorative symbols; StudentChoiceBoard uses effective text preferences and explicit nonempty messages. No saved activity mutation on navigation. Full traversal and real member accessibility testing remain pending.


## Maintenance pass 2

Pass 2 extracts profile and member presentation projections, memoizes immutable inputs, documents coordinator and 49 action-handler contracts, and preserves historical validation. Base CSS split is byte-equivalent before bundling. No unmeasured runtime speed claim.
