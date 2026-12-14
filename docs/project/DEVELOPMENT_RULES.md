# Standing development rules

## Current maintenance reference — December 2026

Use the [maintenance guide](../development/MAINTENANCE_GUIDE.md), [checkpoint](DEVELOPMENT_CHECKPOINT.md) and [documentation index](../README.md). Document responsibilities and invariants; preserve historical evidence; distinguish source organization from measured speed. Run the documentation audit alongside existing regression checks.

---

- Update documentation with every change: roadmap, feature status, architecture, user guidance, version history, test evidence and known limitations as applicable.
- Rebuild AccessFlow from the ground up where it improves the architecture; retain and improve useful existing features rather than preserving legacy structure for its own sake. Keep backup migrations where practicable and explicitly document deliberate replacements or removals.
- Keep code modular, readable, optimized against measured workloads, and comment non-obvious behavior, invariants and security boundaries. Avoid redundant comments or speculative optimization.
- Test new logic and regressions; distinguish local tests, CI builds, source review and pending browser validation.
- Never publish real member or staff data. No compliance claims.
- Use fresh Render and Supabase infrastructure. Do not reuse the old database or provision paid services without approval.
- Maintain a documented checkpoint, changes, remaining issues and next pass priorities.

- All repository work stays on `main`; no development branches, pull-request branches or force pushes. Test before committing where possible, use fast-forward commits, and verify the remote head and CI for Render live testing.

- Keep exact direct dependency versions and the npm-generated public-registry lockfile committed; use npm ci in CI and Render. Review dependency upgrades deliberately and verify both builds.

- Build substantive platform functionality before fresh Render/Supabase provisioning; wait for user direction to deploy.
- End each development response with a Continue AccessFlow Development prompt button. Surface promising new staff/member ideas as they emerge; record them as proposed and link overlaps, rather than automatically expanding implementation scope.

- Modernization is repository-wide and iterative: inventory features, consolidate duplicated engines, remove demonstrably obsolete code, replace generic comments with useful contracts, and use measured evidence for performance claims. Continue main-only development; CI remains a feedback mechanism, not a ban on architectural change.
- Member self-reporting is optional and privacy-conscious. Preserve original source and uncertainty; staff review must not be represented as direct observation. No real member data in the prototype.

- User has authorized fresh free infrastructure: manage only the dedicated AccessFlow Render workspace and AccessFlow-v2 Supabase project; leave old project and unrelated services untouched. Public demo remains independent of database. Verify actual deployment and security evidence, never approve charges.

- Treat landscape desktop, narrow portrait monitors/tablets and phones as first-class layouts. Use available container width and orientation, preserve accessibility preferences, and test real browser geometry and interactions. Distinguish viewport simulation, touch emulation and physical device/assistive technology verification.

- Permanent Kibu demonstration-readiness requirement: independently branded AccessFlow must present cohesive, professional workflows, interconnected fictional examples, accessible navigation, reliable reset and polished responsive layouts. Never imply Kibu affiliation, use proprietary assets, or present prototype records as real or certified. Prefer meaningful end-to-end scenarios over feature count. Verify presentation paths in Chromium and distinguish browser checks from live visual inspection.

- Visual regression tests must cover actual reported components, including open dialogs and internal icon/label geometry, not substitute unrelated card checks. Test orientation changes while a dialog is open, minimum hit areas, image/emoji/SVG rendering, and keyboard dismissal.
