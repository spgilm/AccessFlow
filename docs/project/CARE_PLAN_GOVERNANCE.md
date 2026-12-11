# Individualized care-plan governance — fictional prototype design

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
