# Implementation progress

Read this first when starting a new session.

**Now:** Phase 9 (Comparison Arena) is finished on the branch `phase-9-comparison-arena`. Everything before it is on `main`.

**Waiting for:** the owner's review of Phase 9, the pull request into `main`, and approval of a plan for Phase 10 (CSS X-Ray Advanced).

| Phase                                  | Status              | Date       |
| -------------------------------------- | ------------------- | ---------- |
| 0 Product discovery and architecture   | Approved            | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main` | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main` | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main` | 2026-12-27 |
| 4 CSS experiment and preview engine    | Approved, on `main` | 2026-12-27 |
| 5 Box model learning module            | Approved, on `main` | 2026-12-27 |
| 6 Flexbox learning module              | Approved, on `main` | 2026-12-27 |
| 7 Grid learning module                 | Approved, on `main` | 2026-12-28 |
| 8 Real-World Studio                    | Approved, on `main` | 2026-12-28 |
| 9 Comparison Arena                     | Waiting for review  | 2026-12-28 |
| 10 to 20                               | Not started         |            |

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists what is not solved. K-17 and K-19 miss a target: on a slow processor 5% of changes take longer than 100 ms, and so does about half of the Grid layouts chosen while the track editor is open.

## Good to know

- Ports 3000, 3001 and 3100 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- WebKit runs only in CI, so push the phase branch to test it. Its test profile has two image pixels for each CSS pixel.
- Never merge into `main`. Push the finished branch and give the owner the pull request link (D-42).
- Every claim in a lesson has a test in `tests/box-model.spec.ts`, `tests/flexbox.spec.ts` or `tests/grid.spec.ts`. The box sizing and `flex-grow` lessons are the patterns for new ones; `tests/lesson.ts` has the helpers.
- A new component goes into a file in `src/content/components`. The build checks its data, and `tests/studio.spec.ts` checks every component at five widths, with axe, and in the Studio.
- A new comparison goes into a file in `src/content/comparisons`: one HTML and two pieces of CSS. The build checks its data. Its text makes claims, so give it a test in `tests/arena-claims.spec.ts`.
- Fonts differ between computers, and CI has wider ones. Check a lesson about the size of text with a wide font such as Verdana as well.
- To compare the speed of two versions, build both and measure them in turn. The numbers of one run alone say little on this computer.
