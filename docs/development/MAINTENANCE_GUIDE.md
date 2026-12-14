# Maintenance and code documentation standard

## Source organization

Keep one responsibility per module. Separate pure data and transformations from React effects and view state. Prefer small named components over deeply nested or single-line functions. Extract shared behavior only after confirming that its semantics are identical. Preserve stable IDs, callback contracts, accessible names and historical record shape.

Every new or materially changed module should explain its responsibility and boundaries at the top. Document exported functions/components and non-obvious private logic: parameters, return values, state ownership, effects, cleanup, validation, source provenance, security assumptions and invariants. Explain why a guard exists, not merely what the next line does. Add concise comments to tricky JSX sections, CSS cascade order and accessibility workarounds. Avoid repetitive generic v15 banners and comments that falsely imply safety guarantees.

## Optimization

Start with measurement: bundle report, render profiler, browser performance trace, memory or a representative workload. Refactor for readability independently of claimed speed. Do not remove validation, reduce test coverage, add a network dependency, or replace native controls merely to make code shorter. Reuse deterministic derived state and bound audio/timer/collection resources. Keep the lockfile and pinned versions unchanged unless a dependency update is deliberate.

The December maintenance pass splits the large workspace stylesheet into contiguous workspace, member-experience and play sections. Concatenation is byte-identical before bundling; the import order is unchanged. ExtraPlayWorld is now a small dispatcher, and its domain views and shared controls are separate. The music cleanup clears its owned context reference. No measured runtime performance improvement is claimed.

## Documentation workflow

- Root README and current system guide explain how to run and understand the current product.
- Keep the checkpoint short: latest verified commit, CI counts, pending regressions, new changes, deployment status, and next work. Archive historical entries; do not delete evidence.
- Update user guides, feature map, QA checklist and limitations when user-facing behavior changes.
- Update architecture, security, migration and data-model notes when boundaries change.
- Update the product catalog status only when evidence supports it. Do not convert proposed concepts to implemented by implication.
- Run `npm run docs:audit` for the current documentation registry, local-link checks in current entry points and a source comment inventory. Run `npm run docs:inventory` for a per-file inventory of detected declarations and relative imports.
- The audit is deliberately heuristic. A comment count or symbol scan cannot verify the accuracy or completeness of explanations. Review the actual source and revise comments as part of each change.

## Verification and release

Use Node 22, `npm ci`, `npm test`, both workspace and demo builds, and Chromium smoke coverage. Do not weaken assertions to pass CI. Preserve the six viewport sizes and check source, build, browser, Render and real-user validation as distinct evidence. No extra charges, no unauthorized backend changes and no real data. Main only with an expected-parent guard. Inspect remote HEAD after the update.

## Remaining maintenance backlog

Large `src/styles.css`, App.jsx, StudentView.jsx, StaffView.jsx, ProfileManager.jsx and domain-specific documentation engines still require careful incremental review. The repository-wide inventory is complete for the tracked source paths, but the initial maintenance pass does not certify that every legacy function is fully explained. Continue module-by-module comments and targeted refactoring, guided by regression evidence.


## Maintenance pass 2

The App profile projection and Member Mode presentation flags are now separate pure modules with four regression tests. App reuses the projection until profile identity or editable date changes; StaffView reuses normalized assignments until their input changes. These reduce repeated derivation by design, but no browser latency or memory improvement has yet been measured. The base stylesheet is split at the existing v20 and v43 section boundaries; concatenation matches the previous 154,961-character source exactly. The full six-file CSS cascade remains order-sensitive. Do not reorder it. Comments in the record engines and 49 action handlers explain their contracts; existing validation logic is retained. No dependency or database changes.

Measured prior clean-demo bundle from completed CI 49386781223: entry JavaScript 647.25 kB (190.03 kB gzip), main CSS 232.39 kB (33.19 kB gzip), StudentView 162.28 kB, StaffView 334.38 kB, CareObservationForm 167.07 kB. Compare against the clean-demo build in the new CI, not workspace or fixture builds. Size is not a latency benchmark.
