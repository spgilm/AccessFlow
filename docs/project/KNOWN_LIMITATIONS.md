# AccessFlow Known Limitations

## Current maintenance reference — December 2026

Demo is fictional only. Authenticated active storage is memory-only; admission and isolated backend foundation do not establish production authorization or compliance. Play worlds are local simulations, not clinical interventions. CI cannot prove WCAG conformance or IDD comprehension. Main auto-deploy may precede CI. Legacy comments and oversized components remain maintenance work. No benchmark establishes a runtime speedup.

---


## Compliance

AccessFlow is not production-compliant for HIPAA, FERPA, agency records, or clinical documentation. Use mock data only.

## Data model

The active cloud sync model is still snapshot-based. The normalized Supabase schema in `database/v20-normalized-schema.sql` is a scaffold, not the active data layer.

## Authentication and roles

Staff PIN is local prototype protection. Role permissions are planning-level only and are not enforced across a production backend.

## Offline/PWA

PWA support is app-shell scaffolding. It is not a full offline-first sync system.

## Reports

Reports are generated from prototype data structures and should not be treated as official records.

## Goal tracking

Goal matching is currently text-based by activity name. A production version should link goals to stable goal/activity IDs.

## Visual library

Visuals are stored in the snapshot. Uploaded images may increase local/cloud payload size.

## Accessibility

AccessFlow includes many accessibility-oriented features, but it has not gone through formal user testing, WCAG audit, assistive technology testing, or clinical validation.


## v23 data-health note

Data-health warnings are prototype diagnostics only. They do not verify compliance,
privacy readiness, data retention, auditability, or production security.


## Maintenance pass 2

Completed CI 49386781223 supersedes the earlier 283/726 baseline with 286/726. Pass 2 has no real participant testing, no production clinical validation, no measured runtime latency result, and does not finish the legacy semantic comment backlog.
