# Code maintenance and feature approval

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
- `src/components/staff/notes/UnitBedChecks.jsx`: owns recording, setup, matrix, reporting and print UI. Quick actions explicitly record status; suggestions do not constitute observations. The matrix restores focus and navigates actual scheduled cells; correction handlers carry expected entry identity. LOA coverage remains distinct from direct observation. Further component decomposition and traversal documentation remain pending.
- `test/bed-check-recorded-history.test.js`: cutoff and correction history, matrix navigation, latest-entry lookup and actionable-round agreement.

Flow: draft roster -> validated immutable night plan -> due slot -> explicit staff action -> append with actual recording timestamp -> latest-entry projection -> reporting or historical cutoff. Do not use scheduled time as recording time or treat inferred status as a confirmed observation. No database is needed for these pure operations.

Accessibility review: existing source includes explicit status buttons, labeled form controls, matrix row/column headers, keyboard navigation, focus restoration and alert feedback. This is source inspection, not new browser or assistive-technology validation.
