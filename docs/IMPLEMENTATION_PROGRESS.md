# Implementation progress

Read this first when starting a new session.

**Now:** Phase 7 (Grid) is approved and in progress on the branch `phase-7-grid`. The plan is at the end of `IMPLEMENTATION_ROADMAP.md`.

**Waiting for:** nothing. The owner approved "Columns and rows" and asked for the remaining Grid lessons. Work stopped on 2026-12-28 in the middle of step 4 of 5.

## Where step 4 stopped

Written: the areas editor, the other 14 lessons, their scenes and examples, the note on `fit-tolerance`, search phrases, "Start with Grid" on the welcome screen, and a first set of browser tests in `tests/grid.spec.ts`. Types, lint, formatting and all 232 unit tests pass.

`tests/grid.spec.ts` ran once, in Chromium only: 42 passed, 5 failed. For each, find out whether the lesson or the test is wrong before changing either:

1. **`subgrid`, prediction:** the test expects "less" for the first row, and the browser says "same" at 360px.
2. **`fr-unit`, "Expecting 1fr to be equal, whatever is inside":** the second column is 54.69px or 56.66px where the test expects the other, so the two columns may not share the rest equally.
3. **`content-sized-tracks`, "Following the content up to a limit":** the first column is 89.88px, not 100px.
4. **`subgrid`, "Using it without a grid around it":** Chromium reports one row, and the test expects three.
5. **`gallery-without-holes`:** `dense` leaves one empty cell, the same as before, so the example does not show what it promises.

Then, still in step 4:

- Replace the `console.log` in the `fr` rows test of `tests/grid.spec.ts` with a real check.
- Run the Grid tests in Firefox. Test every value the controls offer, including map layouts.
- Test the areas editor by keyboard, every Grid lesson in the workspace, and the new welcome choice. Add the new screens to the accessibility and 320px checks.
- Add unit tests for the map reader, empty cells, the "no grid parent" message and the four Grid search problems.
- Check the JavaScript budgets and look at the new lessons in both themes. Run the full browser suite, then push for CI.

Step 5 has not started: documents, the MVP path in three engines, the speed comparison with Phase 6, and the completion report. The lessons already list their tests as done, which is true only when step 4 is finished.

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
