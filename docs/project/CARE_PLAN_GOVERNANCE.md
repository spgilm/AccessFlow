# Individualized care-plan governance — fictional prototype design

## Current maintenance reference — December 2026

Maintenance does not change care-plan schemas or history. Preserve stable identity, immutable revisions, effective dates, review attribution, exact observation links, retirement and stale guards. Play is not automatically linked to assessment.

---


The current prototype supports staff-entered external plan references in care observations, not verified approvals. No clinical protocols, medication decisions or treatment suggestions are generated. Use existing profile-local conditional forms to configure descriptive observation questions (e.g. time, observed context, reported source, assistance), without interpreting a response as diagnosis. Preserve exact submitted schema versions.

## Proposed next implementation boundary

A reviewed plan register should store stable plan ID, revision, external reference, applicable observation categories, effective date, review due date, recorded time, and explicitly supplied reviewer attribution. Draft, reviewed and retired states require explicit human actions; client attribution is not authenticated clinical approval. Never overwrite a referenced revision. Preserve unlinked historical records and original reference text; never retroactively link by matching names. Select only eligible versions for new records, snapshot the selected identity/revision/reference, and show a warning for missing or retired versions without blocking necessary factual observations. No medication management or automated recommendations.

## Acceptance criteria

- Member reports remain voluntary and distinguish self-report, assisted report and staff observation.
- Actual occurrence and recording times remain separate; historical cutoffs exclude future-recorded revisions.
- Configured forms preserve original questions, units, answers and source. Unknown or declined observations are not converted to negative findings.
- Backup, import preview, normalized export and dated reports retain the original linked revision. A conflicting imported revision must not silently retarget observations.
- Existing overnight explicit Awake/Asleep confirmation and care review append history remain unchanged.
- Use fictional plans only until qualified review, privacy/security validation and real-world accessibility evaluation are complete. No new infrastructure or charges.

This is a design and acceptance specification, not an implemented plan register or clinical authorization system.

## Implemented fictional register increment
Append-only profile-local revisions have stable plan identity and separate revision record ID, state, category scope, effective/recorded times, optional review due date and client-entered reviewer. Review copies a draft snapshot; retirement appends a revision. New staff observations optionally link an exact eligible reviewed revision, separate from original free-text reference. Historical links survive retirement; imported missing references are disclosed, conflicts block restore. Existing forms remain configurable descriptive workflows; plan-to-form version linkage and full clinical governance remain future work. No authenticated approval, clinical instructions, or new infrastructure. CI pending (166 tests / 414 audits target).

A replacement draft does not supersede a reviewed reference or prevent retirement. Retirement appends the original reviewed snapshot and leaves the pending draft in history. Writes refuse noncanonical retained history. Import rejects conflicting stable plan/revision IDs and validates original eligibility when the linked revision is retained; missing links remain disclosed and unretargeted. New target 168 unit tests / 414 audits.

## Conditional observation context implemented
Optional submission-level context stores explicit category, staff information source, occurredAt, original external reference and exact reviewed plan link, separate from immutable schema and answers. Validate against eligible profile revisions at submission, preserve source and timestamp on built-in care projections, and list descriptive forms separately by event period and recorded cutoff. No new clinical interpretation or derived custom-form totals; meal fluid remains other-source. Backup checks retained revision identity and eligibility; missing links are disclosed. Context is not saved with unfinished answers. Three unit and twelve browser regressions authored, pending CI. No authenticated clinical approval.

## Persistent observation context drafts
The existing profile-local exact-version draft stores incomplete context separately from answers, including the original selected occurrence instant and exact reviewed plan snapshot. Shared revision/time guards apply to edits, resets and submission. Explicit clear does not discard answers. Submission revalidates original eligibility and never retargets a stale plan. Backup preserves draft context; conflicts block restore and missing links are disclosed. Prior transient-only limitation superseded. Three unit and expanded browser assertions authored, CI pending. No clinical decisions.

## Expanded descriptive scope
Plan register and optional form context support six additional descriptive scopes: pain/discomfort, seizure event, swallowing/meal support, mobility/positioning, hygiene and skin. Editable fictional starter templates require explicit publication and explicit observation metadata selection. Unknown, declined and not-observed remain distinct; custom forms do not produce clinical totals or instructions. Existing bed-check and built-in forms unchanged. Actual reload regression targets persistent sandbox, not ephemeral guided mode. Three tests and six audits authored; CI pending.

## Explicit published category configuration and descriptive reports
Custom authors may configure an optional category as part of a new immutable published template version. Unconfigured earlier versions remain unchanged; copying a starter does not automatically bind a category. Context remains optional; source, occurrence and exact reviewed plan reference are entered separately. Fixed category constrains supplied context and drafts; backup retains exact published versions. Historical descriptive listing filters exact source/category within the selected occurrence period and recording cutoff. Counts are submissions, not findings or clinical events; quantitative totals unchanged. Three unit and twelve browser audits authored, CI pending.

## Exact revision reporting and staff handoff
Historical descriptive listings support exact snapshot identity and no-link filters, including retired or orphaned revisions. Printed snapshots label active filters and expand original answers without changing records. Staff handoff uses selected event day and explicit recording cutoff; groups exact sources, retains original answer labels/units, reference and exact revision identity, discloses missing links. Counts are descriptive submissions, not confirmed findings. No clinical automation or verified approval. Three tests and six browser audits authored, CI pending.

Print hardening preserves screen disclosure state and active exact filters across empty historical cutoffs. Staff handoff labels the occurrence day/zone separately from UTC recording cutoff and preserves client-recorded session provenance without verification claims. Invalid cutoff timestamps cannot produce descriptive handoff text. Verified parent 183/450; two additional tests and expanded browser assertions authored.

Staff handoff may prepare an explicitly attributed local review copy of the exact report, with actual review time and client-session disclaimer. A changed report, member, date or account invalidates reviewed-copy download. Review is not a persisted sign-off or clinical approval; explicit download retains the text. Unfinished context-only drafts remain separate from submitted observations. 188/456 authored target; CI pending.

## Explicit historical handoff review save
Preparing an attributed local review remains transient. Explicit save retains immutable report text, stable profile-local review identity, original reviewer/session context, preparation instant and separate actual save instant. Date/UTC recording-cutoff history exports the saved snapshot rather than the current report. Backup conflicts block restore; original observations remain unchanged. No authenticated sign-off, clinical approval or completion. 191/462 authored target; CI pending.

Historical handoff import now applies the same nondecreasing save-time rule as append; backwards rows are excluded and backup preview blocks restore rather than sorting into apparent validity. Equal timestamps preserve append order. Review identity is profile-scoped; download uses original exact snapshot. Reload/download/profile isolation regression authored, CI pending (194/468).

Retained handoff history comparison now blocks changed matching member/review identities or reordered shared records. Local full replacement discloses omitted reviews and requires separate preview-scoped acknowledgement; cloud replacement blocks omissions. No merge, clinical approval or automatic deletion. Historical download suffix preserved after prefix sanitization. 197/474 authored target; CI pending.

Retained residential replacement checks plan revision identity and stable tuple, immutable schemas/submissions, observations, review and schedule revisions, and overnight plan/entry histories. Exact current canonical records and shared order are compared; documented false LOA compatibility remains supported. Omission counts are distinct from conflicts and require explicit local consent; cloud replacement refuses omissions. No merge or clinical inference. 200/480 authored target; CI pending.

Tracking and saved documentation replacement now preserves original measurement/correction identity, timer start and completed stop, counter baseline/adjustment history, support/communication events, check-ins and saved session notes. One-way timer stop and valid counter append allowed. Daily notes remain editable with separate replacement consequences and preview-scoped consent; cloud replacement refuses changed notes or omissions. Legacy payloads preserved without invented provenance. 203/486 authored target, CI pending.

Backup review now shares one omission/changed daily note admission calculation and groups category diagnostics while retaining the global blocking count. Filtering cannot enable restore. Additive normalized export includes saved support observations, check-ins, session notes and published custom schemas; unfinished drafts are not promoted. Verified parent 203/486; 206/492 authored, CI pending.

Explicit redacted backup review export contains fixed category labels and aggregate counts only, never source names/IDs/values/free-text diagnostics. All categories included irrespective of filter; stale or blocked reviews remain labelled and cannot authorize restoration. Native selector focus restoration hardened and visible focus indicator added; parent 206/492 executed but final focus assertion failed. 209/498 authored target pending CI.
