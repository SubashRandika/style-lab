# Implementation progress

Read this first when starting a new session.

**Now:** Phase 6 (Flexbox) is approved and in progress on the branch `phase-6-flexbox`. The plan is at the end of `IMPLEMENTATION_ROADMAP.md`.

**Done so far:** steps 1 to 3 of the plan: less repeated drawing, the Flexbox X-Ray, and the `flex-grow` lesson as the pattern, with two examples.

**Waiting on the owner:** a review of the `flex-grow` lesson and the X-Ray.

**Next, after that review:** step 4, the other lessons, examples and notes with a test for every claim. Then step 5: the choice on the welcome page, documents, all checks and the completion report.

| Phase                                  | Status              | Date       |
| -------------------------------------- | ------------------- | ---------- |
| 0 Product discovery and architecture   | Approved            | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main` | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main` | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main` | 2026-12-27 |
| 4 CSS experiment and preview engine    | Approved, on `main` | 2026-12-27 |
| 5 Box model learning module            | Approved, on `main` | 2026-12-27 |
| 6 Flexbox learning module              | In progress         | 2026-12-27 |
| 7 to 20                                | Not started         |            |

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists two new issues found in Phase 5 (K-17 and K-18).

## Good to know

- Ports 3000, 3001 and 3100 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- WebKit runs only in CI, so push the phase branch to test it. Its test profile has two image pixels for each CSS pixel.
- Never merge into `main`. Push the finished branch and give the owner the pull request link (D-42).
- Every claim in a lesson has a test in `tests/box-model.spec.ts` or `tests/flexbox.spec.ts`. The box sizing and `flex-grow` lessons are the patterns for new ones; `tests/lesson.ts` has the helpers.
- To compare the speed of two versions, build both and measure them in turn. The numbers of one run alone say little on this computer.
