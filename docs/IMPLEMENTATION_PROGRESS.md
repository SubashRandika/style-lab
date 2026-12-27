# Implementation progress

Read this first when starting a new session.

**Now:** Phase 7 (Grid) is approved and in progress on the branch `phase-7-grid`. The plan is at the end of `IMPLEMENTATION_ROADMAP.md`.

**Waiting for:** the owner's review of the lesson "Columns and rows" (`/learn/grid/columns-and-rows`), the pattern for the other fourteen. Steps 1 to 3 of the plan are done: the Grid X-Ray, the track editor with the preview width, and this lesson. Steps 4 and 5 start after the owner's approval.

| Phase                                  | Status              | Date       |
| -------------------------------------- | ------------------- | ---------- |
| 0 Product discovery and architecture   | Approved            | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main` | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main` | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main` | 2026-12-27 |
| 4 CSS experiment and preview engine    | Approved, on `main` | 2026-12-27 |
| 5 Box model learning module            | Approved, on `main` | 2026-12-27 |
| 6 Flexbox learning module              | Approved, on `main` | 2026-12-27 |
| 7 Grid learning module                 | In progress         | 2026-12-27 |
| 8 to 20                                | Not started         |            |

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists what is not solved. K-17 is the one that misses a target: 5% of changes take longer than 100 ms on a slow processor.

## Good to know

- Ports 3000, 3001 and 3100 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- WebKit runs only in CI, so push the phase branch to test it. Its test profile has two image pixels for each CSS pixel.
- Never merge into `main`. Push the finished branch and give the owner the pull request link (D-42).
- Every claim in a lesson has a test in `tests/box-model.spec.ts`, `tests/flexbox.spec.ts` or `tests/grid.spec.ts`. The box sizing and `flex-grow` lessons are the patterns for new ones; `tests/lesson.ts` has the helpers.
- To compare the speed of two versions, build both and measure them in turn. The numbers of one run alone say little on this computer.
