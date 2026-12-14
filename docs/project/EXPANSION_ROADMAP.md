# AccessFlow expansion roadmap

## Current maintenance reference — December 2026

The canonical catalog contains 397 concepts. Proposed items remain proposed unless evidence supports status changes. The nine approved IDD areas, illustrated member UI and twelve optional play worlds remain in scope. This maintenance pass adds no concepts.

---

Baseline v56.1: 50268b0. Keep original member independence tools available. The [350-concept catalog](PRODUCT_CATALOG.md) is a backlog, not a release promise. Build shared reusable engines rather than hundreds of independent features. All work is demo-only.

| Milestone | Scope | Acceptance criteria |
|---|---|---|
| v57 | Baseline tests, demo isolation, cache restrictions, catalog | No cloud in public demo; normal authentication retained; dependency lock and browser regression still pending |
| v58 | Demo polish and deployment | New static site; staff/member views work without login; reset/import/export tested |
| v59 | Measurement and timing engines | Exact conversion, original units, persistence, multi-member timers and corrections |
| v60 | Structured observations | Stable IDs, occurred/recorded timestamps, source references and record validation |
| v61–62 | Recursive forms and editor | Branch visibility, invalidated child answers, versioned templates, cycle detection |
| v63–64 | Residential, behavior and education | Intake/output, meals, BM, sleep, bed checks, duration, frequency, opportunity and prompts |
| v65–67 | Assignments, analytics, handoffs | Expected vs actual records, overnight shifts, exception handling, human review |
| v68–69 | Academy and automation | Local courses, assessments, completion; deterministic rule execution and idempotent tasks |
| v70 | Member independence | Preserve and extend AAC, visual schedules and accessibility |
| v71–72 | Fresh Supabase and record synchronization | Organization isolation, authorized membership, policy tests and conflict handling |
| v73–75 | Fresh hosting and integrated showcase | Browser regressions, accessibility review, resettable fictional scenarios and portfolio documentation |

## Shared engines
- **learning**: 35 catalog entries; consolidate by common behavior and stable data contracts.
- **scheduling**: 33 catalog entries; consolidate by common behavior and stable data contracts.
- **analytics**: 31 catalog entries; consolidate by common behavior and stable data contracts.
- **measurement**: 18 catalog entries; consolidate by common behavior and stable data contracts.
- **observation**: 52 catalog entries; consolidate by common behavior and stable data contracts.
- **timing**: 23 catalog entries; consolidate by common behavior and stable data contracts.
- **workflow**: 30 catalog entries; consolidate by common behavior and stable data contracts.
- **recordLifecycle**: 31 catalog entries; consolidate by common behavior and stable data contracts.
- **forms**: 32 catalog entries; consolidate by common behavior and stable data contracts.
- **communication**: 30 catalog entries; consolidate by common behavior and stable data contracts.
- **integration**: 8 catalog entries; consolidate by common behavior and stable data contracts.
- **goals**: 22 catalog entries; consolidate by common behavior and stable data contracts.
- **authorization**: 5 catalog entries; consolidate by common behavior and stable data contracts.

## Cross-cutting requirements
- Role-specific landing page preference is separate from authorization. Demo role previews are not RBAC.
- Persist source measurements and normalized units; distinguish US fluid ounces from mass ounces and imperial fluid ounces. Do not automatically convert prescribed medication doses.
- Persist timestamp-based timers; no safety-critical alerts as a substitute for care protocols.
- One observation can feed authorized reports, goals and shift handoffs; no fabricated records or unreviewed AI-generated care notes.
- Use independent public demo storage and fresh Render/Supabase infrastructure only. No paid provisioning.
- Preserve versioned backup imports, mobile layouts, existing functionality, and standing development rules.

## v57.1 early implementation
Measurement and timer core moved forward from v59 to v57.1; staff panel demonstrates volume inputs, concurrent elapsed timers and counters. General measurement UI, shift aggregation, audits, configurable presets and full observation/form engine remain open. The main-only rule supersedes any branch-based workflow suggestion.

Dependency stabilization: exact direct dependency versions and npm-generated lockfile committed; both build modes passed with pinned versions, final locked install CI pending.

## v57.2 progress
Early conditional-form engine and three fictional templates implemented. Continue with editable form schemas, persistent drafts, occurrence/correction histories and daily/shift filtering. Catalog now 365 concepts. Defer Render and Supabase until user directs deployment; prioritize working browser demos.

## v57.3 progress
Recursive form designer and observation draft persistence implemented; custom forms remain profile-local. Catalog 375 concepts. Prioritize shift reporting, container presets, counter and correction history and shared residential projection next; browser automation remains open. Hosting deferred.

## v57.4 progress
Basic residential fluid reports, preset containers, counter history and manual measurement corrections implemented. Next: integrated care dashboard, sleep/bed checks, editable occurrence times and timer/form revisions, organization time zones, configurable shift definitions and provenance mappings. Browser regression automation remains pending; hosting deferred.

Verification: v57.4 CI 31/31 passed, both locked builds. Follow-up adds end-to-end data-layer integration tests and guards; browser testing still pending.

## Ground-up modernization direction (v57.5)
Retain useful capabilities rather than legacy architecture. Source-aware care reports, optional member self-reporting and shared care UI now form the next domain foundation. See [modernization plan](MODERNIZATION_PLAN.md). Prioritize unified observation/measurement projections, role workspaces, feature inventory, shared controls and CSS consolidation; hosting remains deferred.

## v57.6 progress
Shared controls, source-aware intake subtotals, explicit saved designer drafts, configurable three-shift schedule and optional bed-check plan implemented. Catalog 383. Next: normalized member data, account/organization storage, membership-aware access, historical schedule versioning, corrections/reconciliation and browser testing.

## v57.7 progress
Workflow and FAQ modernization, responsive grouped staff navigation and persistent member selection, dedicated care/forms destinations and optional member self-report/help routes. Catalog 387; future handoff-resume idea queued. Next: browser usability and visual validation, further care workflow consolidation, persistent draft handoff, observation reconciliation, normalized authorization/storage. Public demo remains independent of backend.

Training foundation: basic module authoring and quiz scoring implemented for fictional demo use. Next learning priorities: versioned revisions, staff identities and assignments, prerequisites, supervisor-reviewed competency, real completion reports. Video hosting deferred.

Daily operations prototype: future recurring staff plans with conflict warnings, actionable review rows, role landing preferences, version-pinned training assignments and portrait-aware navigation. Next: actual identity/organization boundaries, assignment qualifications, handoff completion and explicit record reconciliation. Catalog 392.

Catalog 397. Added date-aligned reports, role quick actions, candidate-only care reconciliation and training validity throughout planned shifts. Next: persist human reconciliation decisions, shift-specific handoff acknowledgment, verified staff identities and qualifications, accessible alternative preset audit.


## Approved person-centered IDD expansion
See [IDD_EXPANSION.md](IDD_EXPANSION.md) for the approved nine-area crosswalk, priority phases and safeguards. Reuse existing member support and residential engines, keep fictional data only and no new charges. First increment: independent refusal/deferral and default essential-needs AAC phrases. New CI pending.
