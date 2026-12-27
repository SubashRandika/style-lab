# Implementation progress

Read this first when starting a new session.

**Now:** Phase 4 (CSS experiment and preview engine) is built on the branch `phase-4-preview-engine` and waits for the owner's review.

**Next:** after approval, merge it into `main` and present the plan for Phase 5. Do not start Phase 5 before that plan is approved.

**Waiting on the owner:** review of Phase 4, and permission to merge it.

| Phase                                  | Status                     | Date       |
| -------------------------------------- | -------------------------- | ---------- |
| 0 Product discovery and architecture   | Approved                   | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main`        | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main`        | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main`        | 2026-12-27 |
| 4 CSS experiment and preview engine    | Finished, not yet reviewed | 2026-12-27 |
| 5 to 20                                | Not started                |            |

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists four new issues found in Phase 4 (K-13 to K-16).

## Good to know

- Ports 3000, 3001 and 3100 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- WebKit runs only in CI, so push the phase branch to test it.
