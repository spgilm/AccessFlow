# Approved IDD expansion roadmap

## Current maintenance reference — December 2026

All nine approved areas remain intact. Twelve voluntary play worlds and eight existing games supplement rather than replace member choice and support tools. Maintenance changes are behavior-preserving in intent; no participant usability or clinical effectiveness claim is made.

---


Approved by the user in this conversation on 2026-12-09: nine areas, fictional prototype implementation and planning only, no new charges. This is a cross-reference to the existing 397-concept catalog, not 397 new commitments or nine duplicate engines. All prototype data must be fictional. Preserve member autonomy, no forced compliance, no inferred clinical observations or consent, actual timestamps, privacy, historical integrity, explicit Awake/Asleep confirmation and database-independent operation. No clinical diagnosis, treatment, medication calculation or emergency monitoring automation; qualified review is required before clinical use.

| Area / priority | Existing catalog IDs | Next workflow and acceptance criteria |
| --- | --- | --- |
| AAC / P1 | 85,86,97,339–342,353,363 | Extend existing boards and repair tools; individual vocabulary retained; explicit message selection only; assisted provenance separate. |
| Adaptive accessibility / P1 | 95,96,336–338,343,388 | Reuse display settings and switch scanner; consistent target size, contrast, motion and keyboard navigation; member preferences survive reload. |
| Self-advocacy / P1 | 89,351,354,355,366,373,379,381,383 | Existing decision tool includes refusal and deferral independent of offered choices; no automatic consent or task completion; explicit support event only. |
| Sensory toolkit / P2 | 96,319,352,369 | Reuse sensory, break and regulation panels; member-chosen supports and opt-out; no imposed physical intervention or withholding breaks. |
| Emotional wellness / P2 | 24,140,352,354,376,377 | Optional check-in and coping choices; no forced disclosure, clinical classification or punitive score; distinguish member/assisted report. |
| Independent living / P2 | 84,92–94,144,145,259,299,303,356–358,368 | Extend task guides; editable sequence and assistance level; explicit observed evidence separate from checklist progress. |
| Individualized health / P3 | 16–30,241,246,249,257,291,307,312–315 | Approved plan reference plus configurable observations, actual event/entry times and explicit source; no software-generated clinical instructions or dose changes. |
| Community participation / P3 | 91,258,303,362,364,374,375 | Outing preparation and reflection through existing community cards; voluntary participation, no continuous location tracking. |
| Social skills / P3 | 87,97,353,363,375 | Extend existing social scripts with optional scenarios and boundaries; allow declining and asking for help; no masking/compliance score. |

## First increment

Extend StudentDecisionSupport with a separate always-available response group while the tool is enabled. Refusal and deferral use existing decision-choice history, never a consent or completed-care record. Extend default AAC quick phrases for essential needs; explicitly configured arrays (including empty arrays) remain unchanged. No new storage schema or backend. Two pure regression cases cover independent alternatives, unknown IDs, immutable defaults and custom vocabulary preservation. Browser validation is pending. Existing support events are client-recorded messages; do not interpret these as verified identity or legally valid consent. Staff and member preview modes are not authorization boundaries.

## Later increments

Audit existing member routes and display settings, add member-specific vocabulary and accessible interaction testing, then extend sensory/emotional workflows and task assistance. Health features require care-plan review and explicit observational provenance. Community and social practice should reuse existing preparation and reflection workflows. Each increment must document exact acceptance criteria and preserve existing CI coverage. Approval applies to the nine listed areas, not unrelated functionality.

## Sensory and adaptive accessibility increment
Parent 2a733578 passed 152 tests and 354 populated audits. Extend configured sensory requests with an independent break button; regulation adds voluntary privacy, more-time and break messages without prior disclosure. Declining clears local selections. Break timers are guides, not readiness signals. Switch scanning respects reduced motion, permits manual stepping and retains native button semantics; auto/manual highlight never records. Profile keys isolate local regulation/scanner state. Two unit regressions and twelve new populated browser audits authored, not yet executed. No new storage or services. Broader individualized preference and hardware accessibility testing remain pending.

## Independent living increment
Use existing saved step sequence and support annotations. Add explicit task-linked help, try-later and decline controls in the existing task editor (both schedule and First/Then). Requests feed existing readiness/try-later history, not completion or staff observations. Checklist completion and selected support level are not verified independent performance. Browser scenario repair preserves board-only communication and moves Help/Calm assertions to independent-living fixture. Two unit and six geometry regressions authored; actual staff-observed assistance history remains pending.

## Individualized health and assistance provenance increment
Verified parent: 156 tests and 372 geometry audits. Add task-assistance reporting through the existing care observation engine. Member self-report and assisted self-report remain distinct from staff-observed and staff-recorded reports; task and optional staff-entered plan reference retained as part of the original record. Reference only, not verification of plan approval or an automated care instruction. Explicit decline/unknown statuses, no inferred independence, no automatic checklist mutation. Historical cutoff and export retain original fields; candidate reconciliation requires matching task text. Two unit and twelve browser audits authored. Further individualized health categories and clinical governance pending; no real-world clinical use.

## Community and social participation increment
Verified parent: 158 tests and 384 geometry audits. Add contextual outing preparation preferences to the existing activity support tool; use the saved first step and individualized About Me tips. Add optional reflection skip with no new event; previous explicitly recorded reflections remain intact. Extend default community cards (leave, refuse, more time), preserving custom arrays including empty. Reuse social scripts panel with local fictional scenarios about space, joining and understanding, no grade or staff report; allow stop at any time. Two unit and twelve browser geometry audits authored, pending CI. Care-plan governance next: versioned references should require qualified human review and explicit identity/version, with no inferred approval or clinical decisions. No production clinical validation.

## Reconciled community context and health reference increment
Verified parent: 160 tests, 396 populated audits. Preserve existing local fictional rehearsal and optional reflection skip. Add optional member-selected outing context, independent preferences and reflection, default boundary phrases and communication history coverage without replacing customized arrays. Extend staff-entered external care-plan reference to existing non-bed-check observation categories. See CARE_PLAN_GOVERNANCE.md for configurable descriptive forms and future versioned plan register safeguards; no verified clinical approval or automation. Three unit and six geometry tests authored (163/402 targets), execution pending.

## Versioned external care-plan register
Verified parent 163 tests / 402 geometry audits. Fictional register implements draft/review/retirement, effective and recorded times, optional review due, exact reviewed revision link and original reference preservation in the existing care engine. Configurable conditional forms remain separate descriptive workflows; explicit plan-to-form linkage and verified clinical governance pending. Three unit and twelve geometry audits authored. No clinical automation or new charges.

## Plan-linked descriptive conditional forms
Verified 168 tests / 414 geometry audits. Add optional source, actual occurrence time, category, original reference and exact reviewed revision to existing conditional form submission snapshots. Historical descriptive listings and backup retain schema and context; no auto clinical decisions or custom totals. Three unit and twelve browser audits authored (171/426), pending CI.

## Persistent descriptive context
Verified parent 171 tests / 426 audits. Existing exact-version draft now retains optional observation context with shared ID/time/revision guards, explicit clear, original occurrence instant and exact reviewed link. Three additional unit tests and extended browser navigation/version/reset assertions authored. Further descriptive scopes and physical accessibility pending.

## Descriptive health scope expansion
Verified parent 174 tests / 426 audits. Six additional plan/context scopes and editable fictional starter copies support factual individualized documentation with distinct unknown/declined/not-observed responses. No clinical automation or new care kind. Three unit and six browser audits authored (177/432). Actual reload retention targeted in persistent sandbox; guided sessions remain intentionally ephemeral.

## Version-specific descriptive categories and historical filters
Verified parent 177 tests / 432 audits including actual sandbox reload. Optional published category configuration constrains submitted context without retroactive migration. Historical descriptive listing supports exact source/category filters and separate submission counts. Three tests and twelve geometry audits authored (180/444). No clinical automation.

## Descriptive residential handoff and print
Verified parent 180 tests / 444 audits. Exact revision and no-link historical filters, expanded filtered print records, and source-separated staff handoff by event day/cutoff preserve original schema answers and plan snapshots. Three unit tests and six geometry audits authored (183/450); CI pending. No clinical automation.

## Descriptive report state hardening
Verified 183 tests / 450 audits, including exact revision filters, expanded print and staff handoff. Preserve screen disclosure state across print, exact filter state across empty cutoff, and explicit day/zone and client session context in staff handoffs. Two unit tests and expanded browser assertions authored (185/450). No clinical automation.

## Residential review usability
Explicit local exact-text handoff review and reviewed-copy download, unfinished draft counts and direct forms navigation. No clinical approval, completion inference or persisted review history. Three additional tests and six geometry audits authored (188/456), prior failed UTC fixture repaired without weakening assertions.

## Persistent historical staff review
Verified parent 188 tests / 456 audits. Explicitly save immutable profile-local handoff review snapshots with separate preparation/save times, exact attribution, date/cutoff history, original downloads and backup/export integrity. Three tests and six geometry audits authored (191/462), CI pending. No clinical automation.

## Historical review chronology and reload continuity
Verified parent 191/462. Align normalization and append chronology, preserve equal-time original order, reject conflicting/cross-profile identities and add actual persistent sandbox reload, exact download Blob comparison and profile isolation regressions. Three unit and six browser audits authored (194/468), CI pending. No clinical automation.

## Retained handoff replacement integrity
Parent 194 tests passed; browser failed truncated filename after reload and exact Blob text assertions. Repair filename construction without weakening assertions. Add exact current-versus-incoming handoff identity/field/order conflict protection, omission counts and explicit local acknowledgement; cloud load refuses omissions. Three tests and six audits authored (197/474), pending CI.

## Extended residential backup replacement protection
Verified parent 197/474. Protect retained plan, form, care review, observation and overnight records across replacement, preserve legacy equivalence and original append history. Add category counts, omission consent, and conflict regressions. Three tests and six audits authored (200/480), CI pending.

## Tracking and documentation integrity
Verified parent 200/480. Extend retained snapshot checks to measurements/corrections, timer lifecycle, counter adjustment chains, communication/support and session-note histories. Editable daily documentation uses distinct replacement counts, not immutable conflicts. Three tests and six browser audits authored (203/486), CI pending.

## Consolidated historical integrity review
Verified parent 203/486. Add accessible category inspection, shared local/cloud consequence calculation and normalized export coverage for saved support and session histories and published form versions. Preserve mutable daily notes, settings and drafts. Three tests and six audits authored (206/492), CI pending.

## Redacted integrity review and keyboard navigation
Parent 206 unit tests and 492 audits passed, final cancellation focus assertion failed. Retain assertion and harden native selector focus. Add downloadable allowlisted count-only review, no sensitive source values, all categories independent of filter. Three tests and six audits authored (209/498), CI pending.

## Member-first usability
Primary audience is people with IDD, with staff supporting setup. Prioritize current task, predictable visual navigation, direct voluntary help, low cognitive load, AAC accuracy and individualized access. Now/Next is derived from existing incomplete activities; shortcuts honor configured routes; board-only and first/then-only remain distinct. No automatic completion or communication. Three new unit tests and six browser audits authored. Real member co-design and assistive-device testing pending.


## Member-first single-step view and backup focus follow-up
Parent d03d42a CI 49350216756 job 151869129770: 212/212 unit tests, zero failures/skips; 498 populated geometry audits, zero overflow; cancellation focus assertion failed. Last fully green baseline 203/486 remains. Explicitly scope native chooser geometry/focusability to counter generic input sizing; retain pointer and keyboard cancellation assertions and log DOM focus diagnostics (root cause not yet reproduced). Optional one-step view preserves saved sequence, completion, prompt values, timers and voluntary recovery; navigation does not record completion. Three new unit tests and six populated audits authored, target 215/510; execution pending. No actual IDD participant validation, paid services or Render changes. Preserve catalog, nine IDD areas, profile isolation and historical integrity.


## Member step preferences and navigation regression follow-up
Parent c5fa65a CI 49352566690 job 151877563754: 215/215 tests, zero failures/skips, 48 populated audits with zero overflow including six single-step audits, then next-step timeout. Staff focus diagnostics not reached. Fully green baseline remains 203/486. Browser regression now checks first unfinished initial visible index, exact adjacent position and unchanged completion/prompt values rather than assuming step 1 is unfinished. Add profile-configured single-step default and opt-in explicit speech/repeat/stop with cleanup on step/activity change; no autoplay. Three tests and six populated panel audits authored (218/516 target), CI pending; speech runtime and persistence round-trip not yet verified. No actual IDD participant validation, paid services or Render changes.


## Optional everyday practice expansion
Parent 0d04fcf CI 49353443298 job 151880694604: 218/218 tests, zero failures/skips; 510 populated audits, zero overflow; focus diagnostic shows BODY active despite connected visible enabled native input; cancellation remains failed. Last green 203/486. Flush cancellation state before focusing live chooser, bounded body-only fallback; retain assertions. Add optional Play disclosure with eight fictional practice scenarios (money, shopping, transport, work, boundaries, home, communication, social), reduced-choice access, optional hints and retry/stop, no scoring or persistence. Twelve unit tests and 24 geometry audits authored (230/540), pending CI. No real participant validation, paid resources or Render actions. Existing catalog unchanged.


## Member experience visual and navigation refresh
Parent 5b237465 CI 49360877962 job 151907336538: 230/230 tests, zero failures/skips, 534 populated audits, zero overflow, persistent category cancellation focus timeout despite visible connected native input and synchronous cancellation. Fully green 203/486 retained. Member navigation now separates configured essential routes and extra activities, optional per-profile compact disclosure, no hidden active route, native buttons, focus return from Now/Next shortcuts. Simplify headings, strengthen active state and current activity card, use existing theme/access tokens. Four unit tests and 12 populated audits authored (234/552); pending CI and actual member usability testing. Staff focus regression remains open. No new paid services or Render actions; catalog and data persistence unchanged.


## Member interface cohesion: Talk, Help, Calm and Play
Parent 94a990d CI 49363310591 job 151916062548: 234/234 tests, zero failures/skips, 546 populated audits, zero overflow; persistent staff cancellation focus failure. Last green 203/486. Refresh member surfaces, AAC composer hierarchy and cross-category configured favorites, direct calm screen, clear support names and visual preference, game picker and consistent responsive touch targets. No vocabulary mutation or new automatic reports. Cancellation explicitly reopens ancestor disclosures before focusing the live native chooser, with body-only retry; diagnostic now includes disclosure/inert/document focus state. Existing focus assertions unchanged. Four unit tests and 18 geometry audits authored (238/570). Pending CI, screenshot inspection and actual IDD usability validation. No paid services or Render actions.


## Screenshot-led member-first shell refresh
Parent 442dde8 CI 49364184624 job 151919184809 verified 238/238 tests and 570/570 populated audits, zero failures/skips/overflow; pointer cancel focus passed (INPUT file, disclosure open, no inert, document focused), keyboard cancellation failed. Last fully green 203/486. Open ancestor disclosures when preview first appears; retain pointer and keyboard cancellation assertions, add pre-focus assertion and before/after diagnostics. Independently inspected six actual captures from artifact 16795549262: guided setup occupied first mobile viewport and competed with member navigation; desktop also devoted substantial top space to demo configuration. Move demo configuration after member workspace while retaining safety warning and staff placement. Simplify activity completion wording/surface, add independent profile opt-ins for larger text and spacing. Three tests and six geometry audits authored (241/576); pending CI. No paid resources, Render actions or actual IDD participant validation. Catalog and historical data unchanged.


## Member mobile priority and personalized reading validation
Parent b7e4b80 CI 49366730505 job 151928349034 verified 241/241 tests and 576/576 populated audits, zero failures/skips/overflow; pointer cancellation passed, Enter focused cancellation button but preview remained. Last green 203/486. Independently reviewed 12 screenshots from artifact 16798332906 (390x844, 768x1024, 1440x900; navigation, daily focus, AAC, single-step). Demo setup no longer precedes Member Mode; mobile header/navigation still consume first viewport and step/composer captures often show above-target content. Compact only standard-size mobile navigation, preserve large/spacious settings, shorten demo warning without dropping protections, refine About Me and expose active existing goal titles without staff notes or assessment claims. Add actual profile preference toggles and 12 populated audits; three new tests (244/588 authored). Enter explicit nonrepeating cancellation with default prevented; correct CDP Enter text and add native Space test; retain prior assertions. Pending CI and participant validation. No paid services or Render changes; existing catalog and history untouched.


## Approved illustrated Member Mode implementation
Parent e79cf7d CI 49368402644 job 151934265656 fully green: 244/244 tests, 588/588 populated geometry audits, zero failures/skips/overflow; pointer, Enter and Space cancellation passed. New verified green baseline 244/588. User approved picture-first mockups: implement reusable original local vector artwork (not screenshot backgrounds), illustrated native navigation and quick actions, Now/Next before navigation, AAC picture message parts and action icons, larger single-step visuals, calm/support illustrations, picture-led personal preference disclosures, pastel route cards and responsive theme-aware styling. Preserve saved uploaded photos/Font Awesome choices, text-only preferences, safety notices, callbacks and history. Three unit tests plus 12 populated geometry audits authored (247/600); new CI and rendered comparison pending. No paid resources, Render deployment or participant validation.


## Approved mockup fidelity overhaul
Parent ffe771e fully green, run 49370915309 job 151943156909: 247 tests and 600 geometry audits, all passed. Render existing static service had auto-deployed ffe771e (dep-dcg421h7lnhs739mh1c0). Actual prior mobile screenshots showed the staff/display toolbar and warning consuming the first viewport and AAC below full navigation. Implement scenic masthead, compact safety notice with full safety footer retained, real cropped library/choose-book art from approved concepts, substantial picture tiles, Now and quick support before Next and navigation, direct compact return bar on subpages, full navigation after subpage content, picture words ahead of Say/Undo/Clear, and all vocabulary accessible via categories. Preserve uploaded images and individual access modes. 250 tests/612 populated audits authored; CI and Render visual verification pending. Existing automatic Render deployment on main means push may go live before CI finishes; no service creation, plan change or redundant deployment requested.


## Site-wide illustrated experience
Parent e83fe47 CI 49378420694 job 151970083227 fully green: 250 tests / 612 geometry audits, zero failures/skips/overflow; keyboard restore passed. Member update 5d41343 and this follow-up extend the illustrated identity to schedule cards, First/Then, task detail, Add and guided builder, check-ins, goals, reward controls, Play, practice, advanced member disclosures, staff navigation and dashboard. Add 17 original SVG concepts; preserve selected photos/symbols, labels-only preferences, large controls, staff form semantics and all existing callbacks. Four tests and 12 populated geometry audits authored (254/624); CI and render verification pending. Existing automatic main deployment; no redundant deploy or plan changes. No actual participant validation.


## Voluntary interactive play worlds
Parent b69a3ce CI 49380530923 job 151977648496 fully green: 254 tests, 624 geometry audits, zero failures/skips/overflow. Add three local-only interactive play worlds: pretend $10 shop with basket, removal and change; three-pot garden with plant/water/clear growth; nine-cell free-form mosaic with shape selection, erasing and reset. Native tap/keyboard controls, no timers, no saved records, no scores or rewards required, no real purchases; individualized visual/reduced-choice settings and staff opt-out. Existing games and practice preserved. Twelve tests and 24 populated geometry audits authored (266/648). New CI and live visual confirmation pending. No paid resources or participant validation.


## Nine more optional play worlds
Parent 4759553, CI 49382320901 unit/build passed, browser still running at authoring. Preserve last fully green 254/624 until completed. Expand existing play hub with original note maker (sound off by default, user-triggered quiet tones, cleanup), pizza toppings/bake, virtual pet with no decay, bus stops, room placement, untimed picture pairs, coloring tiles, café tray/serve and town exploration. Local temporary state only; no saved records, real purchases or clinical claims. Additional worlds grouped under More play worlds, reduced-choice pagination where appropriate, large native controls, meaningful text and optional local illustrations. Eleven tests and 60 populated audits authored (277/708), pending CI and Render. No new resources or participant validation.


## Immersive play scenes
Parent a10f8a4 CI 49383033704 job 151986540298 fully green 277 tests / 708 audits, zero failures/skips/overflow. Independently inspected 14 actual 390x844 screenshots from artifact 16805468075: dark-theme captures showed play areas dominated by button grids, with many scenes below first viewport. Add actual SVG pizza with selected toppings, reactive customizable cat, distinct community scenes for bus/town, room backdrop with color choice and placed furnishings, real coloring picture filled by six named native controls, scene-like shelf/garden/tray styling and bounded original music note concurrency. Visuals remain optional, native controls and text names retained, no timing/penalties/saved records. Six tests and 18 audits authored (283/726); add scene-state assertions and focused capture. CI and live rendered inspection pending; no paid resources or real participant claims.
