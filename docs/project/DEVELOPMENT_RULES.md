# Standing development rules
- Update documentation with every change: roadmap, feature status, architecture, user guidance, version history, test evidence and known limitations as applicable.
- Preserve v56.1 functionality and backward-compatible backups; avoid unnecessary rewrites.
- Keep code modular, readable, optimized against measured workloads, and comment non-obvious behavior, invariants and security boundaries. Avoid redundant comments or speculative optimization.
- Test new logic and regressions; distinguish local tests, CI builds, source review and pending browser validation.
- Never publish real member or staff data. No compliance claims.
- Use fresh Render and Supabase infrastructure. Do not reuse the old database or provision paid services without approval.
- Maintain a documented checkpoint, changes, remaining issues and next pass priorities.

- All repository work stays on `main`; no development branches, pull-request branches or force pushes. Test before committing where possible, use fast-forward commits, and verify the remote head and CI for Render live testing.

- Keep exact direct dependency versions and the npm-generated public-registry lockfile committed; use npm ci in CI and Render. Review dependency upgrades deliberately and verify both builds.
