# v57 foundation checkpoint
Parent: 50268b030b0f77330653dd33957748fed24e5a5b (v56.1).
- Explicit public demo build flag; independent browser storage namespace; cloud configuration disabled in demo; normal workspace continues to require session.
- Restrict service worker to same-origin static shell/assets, remove old AccessFlow caches; do not cache private or no-store responses.
- Add dependency-free Node test suite and GitHub Actions workspace/demo builds.
- No live database, Render service, migration or paid service created.
- Dependency pins/lockfile remain pending verified public-registry install (container DNS unavailable). Existing dependency choices preserved for now.
- Browser regression tests, full build verification, accessibility checks, direct storage audit, organization membership and normalized data migration remain pending. Legacy snapshot policy is not appropriate for the new deployment.
- Next: resolve dependency lock, verify CI, then add measurement/timing engine.

Source-harness verification: 13 assertions passed in JavaScript using the exact new pure module and service worker with mocked browser APIs. Node test suite and full CI build not yet executed at commit creation.

Catalog follow-up: 350 ordered concepts persisted; related-concept references and existing-source foundations tagged. Catalog structure checked in JavaScript; dedicated Node test added. Expansion roadmap includes all shared engines and fresh deployment plan.
