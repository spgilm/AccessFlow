# AccessFlow Roadmap

## Current maintenance reference — December 2026

Current priorities: preserve the verified 283/726 baseline until superseded; improve comments, module boundaries, current guides and audit tooling; review remaining large components, base CSS, import/validation and historical engines; measure performance before speed claims; continue screenshot-led member improvements and eventual consent-based participant testing. Preserve all 397 concepts and nine IDD areas.

---


## Current phase

AccessFlow is in prototype/product-discovery phase.

## Next recommended phase: architecture

1. Normalize Supabase data model.
2. Implement real role-based permissions.
3. Add audit trails.
4. Add conflict-safe sync.
5. Add remote image storage.
6. Add team/workspace model.
7. Add formal report templates.
8. Add test suite.
9. Run mobile accessibility QA.
10. Conduct user testing with staff and supported users using mock data.

## Product priorities

1. Student autonomy.
2. Low cognitive load.
3. Staff setup clarity.
4. Data safety.
5. Documentation usefulness.
6. Real-world mobile reliability.


## v23 backend readiness

v23 adds data-health analysis and normalized-export tooling.

Next architecture release should:

1. Add workspace/team tables.
2. Make normalized tables active behind a repository layer.
3. Migrate existing snapshot payloads into normalized rows.
4. Add audit logs.
5. Add remote storage for uploaded images.
6. Add integration tests for migration and sync.


## v24 GUI stabilization note

v24 adds a cleaner Student Mode panel layout system. Next recommended work is still backend architecture,
but any future feature should first define where it appears in the Student panel layout model.


## v25 preset note

Future student-facing features should be added to the preset model before being shown by default.
This keeps Student Mode intentional instead of feature-heavy.


## v26 documentation and compliance-readiness note

v26 documents the current codebase and formalizes the HIPAA/FERPA readiness gap.
Next recommended work is architectural refactoring and active normalized backend migration.


## v27 refactor note

v27 moves pure helper logic out of `App.jsx`. The next refactor should extract React domain hooks,
beginning with schedule actions and cloud sync.


## v28 hook refactor note

v28 extracts React side effects from `App.jsx`. The next refactor should move action handlers into domain hooks, starting with schedule actions and cloud snapshot actions.


## v29 action hook refactor note

v29 extracts action-heavy handler groups from `App.jsx`. The next refactor should split profile/schedule state derivation and cloud snapshot actions further, then move toward the active normalized backend.


## v30 final refactor note

v30 completes the current refactor/cleanup phase. The next product phase can return to accessibility feature planning. The next engineering phase should be automated tests and normalized backend migration.


## v31 communication support note

v31 resumes disability-support feature development after the v30 cleanup phase.
Future communication supports should remain profile-configurable and hidden behind display settings/presets.


## v32 self-advocacy support note

v32 adds student-facing self-advocacy tools. Future work should connect these events to communication-history summaries and weekly reports.


## v33 communication history and guided builder note

v33 adds staff communication-history review, a student guided schedule builder, and mobile quick navigation.
Future work should add exportable communication summaries and eventually connect pattern review to goal/support-plan recommendations.


## v39 leap forward note

v39 adds goal-aware support planning, community access/safety cards,
vocational task mode, caregiver/family handoff generation, and a normalized
backend readiness start. Snapshot sync remains active. Future work should
focus on build/browser QA, then a controlled normalized backend migration.


## v40 release-candidate note

v40 stabilizes the v31-v39 feature expansion with feature presets and a staff feature map.
The next phase should be build/browser QA and then controlled backend migration planning.


## v41 self-advocacy passport note

v41 adds a student self-advocacy passport and staff support pattern log.
Next work should focus on live build/browser QA and targeted fixes from testing.


## v42 activity readiness note

v42 adds student activity prep, reflection, and try-again-later requests.
Next work should be live browser testing or targeted mobile cleanup based on screenshots.


## v43 alternative access note

v43 adds calm mode, communication repair, switch scanning prototype, and eye-gaze/reduced-choice presets.
Future work should focus on live testing, real switch/keyboard access, row/column scanning, and deeper AAC vocabulary.


## v44 AAC expansion note

v44 adds core words, quick phrases, feelings/intensity, social scripts, and staff editing for AAC expansion.
Future AAC work could add vocabulary categories, message strip integration, bilingual labels, and true AAC export/import.


## v45 icon library note

v45 adds Font Awesome Free icon support, a curated icon picker, and visual-symbol flexibility.
Future work could add per-button visual editing across every communication board, uploaded-photo selection inside AAC buttons, and bilingual label support.


## v46 universal symbol labels note

v46 expands Font Awesome visual support across more student communication panels and lets staff edit existing AAC visuals.
Future work could add per-button visual editing for sensory, life-skills, community, vocational, and self-advocacy settings.


## v47 communication visual customization note

v47 expands Font Awesome icon/emoji editing to more communication and life-skills tools.
Future work could add global visual presets, per-student symbol style defaults, and uploaded-photo selection inside each communication button editor.


## v48 visual library assignment note

v48 lets staff assign saved Visual Library visuals to AAC and communication buttons.
Future work could add global visual-style presets, uploaded-photo capture directly inside button editors, and bulk replace visual style across a whole profile.


## v49 visual coverage audit note

v49 adds a staff visual coverage audit and suggested-icon application.
Future work could add bulk visual-style presets, visual contrast checks, uploaded-photo coverage checks, and per-profile symbol-system recommendations.


## v50 solid release candidate note

v50 stabilizes the visual-symbol architecture and adds student visual preference modes plus a staff release-readiness dashboard.
Future v51+ work should prioritize live browser testing, uploaded-photo workflows, backend schema alignment, and deeper production-readiness planning.


## v51 student navigation cleanup note

v51 makes Student Mode easier to polish visually by separating the student experience into clearer product areas. Future work can add small calm-down games in the Games tab and a persistent favorites dock across Profile/Schedule/Board/Relax.


## v51.3 navigation symmetry note

v51.3 stabilizes the navigation model before visual beautification. The next polish pass should treat the 8-tab grid as the main Student/Staff information architecture.


## v52 simple games note

v52 starts the Games area with simple prototype games. Future versions can add staff controls for hiding specific games, difficulty settings, visual themes, sound toggles, and game-based reinforcement options.


## v53 GUI declutter note

v53 is a deliberate pause on feature expansion. It tests a lower-clutter default Student Mode and introduces navigation presets so future features can stay available without overwhelming the student interface.


## Version feature file note

Version-specific feature summaries are now consolidated into `VERSION_FEATURES.md` to reduce root-directory clutter.


## v53.1 choice wheel note

The Choice Wheel is now a usable configurable choice tool. Future work can move custom wheel labels into staff-managed profiles or let staff create multiple saved wheels.


## v53.2 independence-path note

v53.2 corrects the first declutter pass by making student schedule-building visible again. Future declutter work must preserve the visible path from student choice to schedule independence.


## v53.3 play access note

Play is now visible in the Core Student Mode preset so games are discoverable without switching to Full mode. Future work can add per-game staff visibility toggles.


## v54 file-structure note

v54 makes the codebase easier to grow by organizing components by product surface and workflow. Future features should be added to the relevant feature folder instead of returning to a flat components directory.

## v55 documentation structure note

v55 organizes markdown documentation into the `docs/` folder. Future docs should be added to the relevant subfolder instead of the project root.


## v55.1 visual/play access note

v55.1 corrects two issues from the declutter/file-organization work: student icons became visually too small, and Play was still too hard to discover from Staff Mode.

## v56 staff declutter note

v56 makes Staff Mode easier to read by grouping dense tabs into expandable sections. Future staff tools should be added to the appropriate group instead of being appended directly to the tab as another always-visible panel.


## v56.1 shared staff workspace note

v56.1 improves collaboration by making the prototype snapshot model workspace-scoped for staff. A future production version still needs true organizations, workspace membership, roles, row-level permissions, and audit logs.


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


## Maintenance pass 2

Completed maintenance pass 1 verified 286/726, zero failures. Pass 2 prioritizes pure presentation projections, documented coordinator/action and historical validation contracts, ordered CSS ownership, and measured build comparisons. Remaining legacy comment gaps remain open.


## Maintenance pass 3

Pass 2 fully green 290/726. Extract four coordinator view sections, document 20 existing modules, enforce inventory coverage, and measure synthetic projection workload. Keep actual participant testing, remaining comments and browser profiling open. New target 291/726 pending completed CI.


## Maintenance pass 4

Pass 3 fully green 291/726. Address the 87 header gaps and add a permanent header gate, consolidate optional speech recognition lookup, separate independence fieldset, and record repeated browser route timings. New authored target 293/726. Continue semantic function review, measured memory/rendering investigation and safe refactoring after verification. No participant validation claim.
