# Maintenance and code documentation standard

## Source organization

Write code for the next maintainer: use two-space indentation, descriptive names, one statement per line, and readable JSX. Break complex conditions into named functions or ordinary control flow. Document contracts and constraints where they matter; avoid narrating obvious assignments, repeating module summaries, or using release-status language in source comments. Follow the existing style for surrounding code. Keep historical evidence in the checkpoint and archive rather than embedding it in implementation comments. Do not assert human authorship or remove required attribution.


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


## Maintenance pass 3

Verified pass 2: CI 49388175123, 290 tests / 726 audits, no failures. Clean-demo entry JS 647.99 kB (190.19 gzip), CSS 232.39 kB (33.19 gzip), Member Mode 162.83 kB (44.62 gzip), Staff Mode 334.41 kB (75.25 gzip), CareObservationForm 167.07 kB (49.96 gzip). Versus the prior clean demo: entry +0.74 kB, CSS unchanged, Member Mode +0.55 kB, Staff Mode +0.03 kB, care form unchanged. Source modularity is not a download or runtime speed improvement. `npm run benchmark:projection` measures synthetic unchanged-input projection with and without identity/date caching; it checks result equality and logs five-sample median CPU times without a timing gate. This is not a React/browser/participant benchmark.

The audit now also checks that the committed repository inventory includes each source/support path in a clean checkout and has no stale paths. Untracked files inside inventoried folders may be reported. Four view sections are extracted without changing their callbacks or markup; comments on 20 existing modules document admission, storage, backups, history, tracking, reporting and service boundaries. Further semantic review and measured runtime profiling remain open.


## Maintenance pass 4

Verified pass 3: CI 49389785996, job 152010532785, 291 tests / 726 populated audits, zero failures/skips/overflow; 44/44 indexed documents and 420/420 inventoried paths. Clean demo JS 648.12 kB (190.26 gzip), CSS 232.39 kB (33.19 gzip), member 163.11 kB (44.84 gzip), staff 335.35 kB (75.61 gzip), care observation 167.06 kB (49.78 gzip). Compared with pass 2: +0.13, 0, +0.28, +0.94, -0.01 kB respectively. The synthetic unchanged-input projection benchmark measured 23.466260 ms direct versus 0.040781 ms cached median over 10,000 iterations, five samples, 100 choices, Node v22.23.5. This is a narrow CPU comparison, not end-to-end speed.

Address all 52 missing leading headers and 35 generic headers reported by the prior audit. New CI enforces both lists empty as a structural documentation gate; this does not certify every function or comment semantically. Extract independence controls and consolidate identical constructor lookup; no speculative deletion. Browser smoke harness records seven paired transitions between Talk and Add after two warm-up pairs, 1440x900 fixture, programmatic native click to second animation frame, and member DOM element counts; JSON is in the screenshot artifact and CI logs. No timing threshold, hardware/assistive-device claim, or real participant validation. The measurement includes frame scheduling and is not input-to-paint or memory profiling. Keep repeated comparisons on matching fixture, browser and runner.


## Maintenance pass 5

Weekly progress formatting accepts an existing summary, so App does not repeat the same seven-day schedule derivation for its report. The compatibility API remains unchanged; the formatter does not mutate the supplied summary. Two regression tests check identical output, nullish names, event text and summary immutability. No historical schedule semantics, permissions, data shape or dependency changes. Runtime savings are not measured.


## Maintenance pass 6

Pass 5 verified: CI 49829638456, 295 tests and 726 populated audits, zero failures/skips/overflow. Shared SupportChoiceGrid now renders the native choices previously repeated in waiting, repair, quick phrase and yes/no panels. Existing CSS, labels, item order and event category/prefix are retained; waiting keeps its text-derived accessible name. The pure supportChoiceEvent formatter is covered for all five existing event prefixes. Repair vocabulary is an immutable standalone module; four optional accommodation phrases extend existing IDs without interpreting messages as consent or automatically recording anything. Two authored tests; verify browser and CI before superseding baseline. No claimed runtime improvement or real-device validation.


## Maintenance pass 7

Pass 6 verified at CI 49833564527: 297 tests, 726 geometry audits, no failures/skips/overflow. Timer transitions are pure and the interval now depends on running state/duration rather than each remaining-second update; visible action labels match the native button name. Timing remains a best-effort UI countdown, not a clinical clock; background throttling may delay ticks. Manual scan movement wraps both directions, extra-slow timing is available, a text highlight indicates position without repetitive live announcements, and reduced motion disarms auto scanning. No selection is recorded merely by highlighting. Four authored tests and timer browser assertions require CI. No runtime gain measured.


## Maintenance pass 8

Pass 7 verified: CI 49834921478, 301 unit tests / 726 populated audits, zero failures/skips/overflow. Member access preference normalization and targeted updates are pure, allowlisted and use existing display settings storage, not new local storage keys. Member pace/manual-only, short repair instructions and partner preference are distinct from support events. Staff can view and edit the same bounded preferences; no diagnosis or consent is inferred. Guided scenarios retain settings only in their own session, public demo uses isolated browser persistence, workspace remains memory-only. A single optional browser heap sample is diagnostic only and cannot establish a leak or improvement. Three authored tests and new browser assertions need CI. No added dependencies or backend changes.

The follow-up browser coverage switches between two fictional profiles using the existing staff member picker, verifies the original member's stored values return, enables reduced motion through staff settings, verifies manual stepping remains available, then restores the preference. In-place automatic scanning disarming is tested separately through the member manual-only setting. These are authored checks, pending completed CI.


## Maintenance pass 9

Pass 8 verified at CI 49839070473 and 49839203893: 304 unit tests, 732 populated audits, zero failures/skips/overflow. Dwell controller has an injected scheduler, invalidates stale callbacks, and only highlights; explicit native activation is still required. Dwell defaults off, pauses automatic scanning when enabled, and stores a bounded profile setting. The sensory panel now reuses SupportChoiceGrid with unchanged event category, prefix and order. Four additional accommodation messages use existing communication-repair events, not a new historical schema. Short instruction variants preserve the full choices. Browser heap sampling now logs eight readings around seven paired routes; these are diagnostic Chromium estimates without forced garbage collection, not a leak test. Four authored tests and new browser assertions await CI.


## Maintenance pass 10

Pass 9 verified at CI 49841810722: 308 unit tests, 732 populated geometry audits, zero failures/skips/overflow, repeated browser heap samples recorded. Extracted MemberCalmRoute preserves existing DOM and conditional tools while moving their composition out of StudentView. Shared additional partner preference controls retain the primary legacy choice and allow multiple validated communication and sensory accommodations; explicit support requests remain separate. Three new local practice topics (laundry, appointments, free time), short prompt variants, and 20-snapshot bounded picture undo allow voluntary practice and error recovery without scores or records. Eight authored tests and new browser assertions await CI. No new dependencies or backend changes.


## Pass 11 regression correction

CI 49845268252 failed exactly one assertion (distinct practice artwork). Laundry now maps to its dedicated existing laundry illustration instead of home. No assertion or historical behavior changed. Browser stages were skipped in the failed run; verify the repair independently.


Pass 11 interactive expansion: extract Shop/Garden/Mosaic from MemberPlayLab into CorePlayWorlds without changing markup or reducers. Add a thirteenth optional world, Laundry room, with bounded reversible local item state, accessible native controls and no time pressure or records. Browser smoke retains the earlier seven-pair route/heap sample and adds another seven-pair block under the same session and viewport. Four additional tests target 320; all existing assertions remain. New CI required; no hardware, paid resources or real data.

## Readability review

The documentation audit now reports file sizes and counts of lines longer than 160 and 300 characters across source, tests, scripts and documentation. These are review priorities, not a lint gate: SVG paths, URLs and embedded fixtures can legitimately be long. Inspect the five largest and densest files in each group before selecting the next refactor. The play hub, accommodation controls, laundry reducer and tests were reformatted; pagination now clamps its visible page when options shrink. The laundry scene depicts all item positions without introducing another storage or scoring path. Repeated route profiling shares one measurement loop with the original sample counts preserved.

## Feature development and maintainability

Treat substantial feature development and readable implementation as parallel requirements. Prefer complete voluntary interactions (choice, state, recovery, exit) over isolated UI additions. Document the domain contract, keep the state transitions testable, and verify the full existing regression suite. Keep the 397 catalog concepts and established record boundaries. The outing planner provides four practice stages, optional supplies and accommodations, reversible changes and explicit breaks. Bed-check handoff/trend presentation and early-return test fixtures were reformatted without altering their assertions or observation semantics.

## Private message rehearsal and retained heap

The core-word panel now offers local message practice using the configured AAC words and enabled quick phrases. Drafts are capped at 12 parts, can be edited or cleared, and are discarded on closing, route exit or profile change. Showing a draft is a visual action; the practice panel never calls the support-event callback. The existing communication board retains its original recording behavior. The Chromium harness adds a separate collected-heap baseline and two seven-pair blocks after the existing latency samples. Compare used heap only within the same fixture and browser; forced collection is diagnostic, not proof of a leak or a runtime speed gain. Historical bed-check report controls were reformatted without altering projections or cutoff semantics.

## Recording cards and lunch practice

BedCheckRecordingCards contains the two due-slot action forms; RecordingView still owns queue selection, saved receipt identity and correction focus. The extraction preserves callback payloads, stale-slot guards and actual recording timestamps. LunchWorld uses a local reducer for optional packing, container changes, pause/resume, opening/closing and 20-step undo. No dietary advice, care events or storage is involved. The post-collection heap diagnostic now records four seven-pair blocks (28 pairs), preserving the original latency benchmark and first two collected-heap blocks. Compare the trend, not just the final value.
