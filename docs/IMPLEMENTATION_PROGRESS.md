# Implementation progress

Read this first when starting a new session.

**Now:** Phase 5 (box model) is finished on the branch `phase-5-box-model` and waits for the owner's review. The completion report was given on 2026-12-27.

**Next:** the owner reviews it and merges the pull request. Then present the plan for Phase 6 (Flexbox). Do not start Phase 6 before it is approved, and check first that Phase 5 is on `main`.

**In Phase 5:** 13 box model lessons, 9 short notes, the X-Ray, comparison, practice tasks, questions before a change, and the page "How to read a CSS rule". The owner approved the box sizing lesson as the pattern on 2026-12-27.

**Waiting on the owner:** the review of Phase 5, and the pull request.

| Phase                                  | Status              | Date       |
| -------------------------------------- | ------------------- | ---------- |
| 0 Product discovery and architecture   | Approved            | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main` | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main` | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main` | 2026-12-27 |
| 4 CSS experiment and preview engine    | Approved, on `main` | 2026-12-27 |
| 5 Box model learning module            | Waiting for review  | 2026-12-27 |
| 6 to 20                                | Not started         |            |

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists two new issues found in Phase 5 (K-17 and K-18).

## Good to know

- Ports 3000, 3001 and 3100 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- WebKit runs only in CI, so push the phase branch to test it. Its test profile has two image pixels for each CSS pixel.
- Never merge into `main`. Push the finished branch and give the owner the pull request link (D-42).
- Every claim in a lesson has a test in `tests/box-model.spec.ts`. The box sizing lesson is the pattern for new ones; `tests/lesson.ts` has the helpers.
- To compare the speed of two versions, build both and measure them in turn. The numbers of one run alone say little on this computer.
