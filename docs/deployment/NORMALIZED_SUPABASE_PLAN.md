# AccessFlow v20 Normalized Supabase Plan

## Current maintenance reference — December 2026

This is a plan, not a deployed normalized records architecture. Preserve stable IDs, append-only revisions, source provenance, exact plan links, authorization and backup fidelity. Validate synthetic records before activation.

---


v20 keeps snapshot sync as the active implementation but adds a normalized schema scaffold.

## Why not migrate fully in one patch?

Snapshot sync is safer for the prototype. A full migration requires:
- conflict handling
- row-level security policies for every table
- import/export migration
- multi-user permissions
- audit history
- partial sync and retry behavior

## Scaffold file

See:

```txt
database/v20-normalized-schema.sql
```

## Intended production entities

```txt
profiles
schedules
activities
steps
support_events
progress_goals
daily_notes
choice_board_items
visual_library_items
```

## Recommended next backend milestone

Build a migration layer that reads the current snapshot payload and writes normalized rows.


## v23 additions

v23 adds:

```txt
src/utils/normalizedExport.js
src/utils/dataHealth.js
src/components/DataHealthPanel.jsx
src/components/BackendArchitecturePanel.jsx
database/v23-normalized-rls-policies.sql
BACKEND_MIGRATION_NOTES.md
```

These help inspect prototype data and prepare for normalized backend migration.

## Next normalized milestone
The fresh organization/membership RLS bridge is the only approved backend foundation. Admission now verifies identity and membership before mounting App; snapshot operations recheck the same scope. Next create record-level member grants with composite organization/member foreign keys and explicit read/write policies for staff and assigned member accounts; store provenance and append-only amendments separately, validate mutation paths against auth.uid() and actual membership, deny direct membership writes, and test cross-organization access and self-report restrictions using synthetic users. No migration applied here. Refer to https://supabase.com/docs/guides/database/postgres/row-level-security and https://supabase.com/changelog.md (reviewed 2026-12-08). No production clinical-data readiness claim.
