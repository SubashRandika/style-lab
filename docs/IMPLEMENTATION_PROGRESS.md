# Implementation progress

Read this first when starting a new session.

**Now:** Phase 5 (box model) is approved and in progress on the branch `phase-5-box-model`. The plan is at the end of `IMPLEMENTATION_ROADMAP.md`.

**Next:** the owner reviews the box sizing lesson at `/learn/box-model/box-sizing`. After that: prediction, then the other lessons, scenes, primer and reference notes (steps 4 and 5).

**Done so far:** the X-Ray, named experiments, comparison, practice tasks, and the box sizing lesson with all ten sections.

**Waiting on the owner:** the review of the box sizing lesson. Do not write the other lessons before it.

| Phase                                  | Status              | Date       |
| -------------------------------------- | ------------------- | ---------- |
| 0 Product discovery and architecture   | Approved            | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main` | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main` | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main` | 2026-12-27 |
| 4 CSS experiment and preview engine    | Approved, on `main` | 2026-12-27 |
| 5 Box model learning module            | In progress         | 2026-12-27 |
| 6 to 20                                | Not started         |            |

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists four new issues found in Phase 4 (K-13 to K-16).

## Good to know

- Ports 3000, 3001 and 3100 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- WebKit runs only in CI, so push the phase branch to test it. Its test profile has two image pixels for each CSS pixel.
- Never merge into `main`. Push the finished branch and give the owner the pull request link (D-42).
