# Implementation progress

Read this first when starting a new session.

**Now:** the redesign, a phase of its own before Phase 11. Phases 0 to 10 are approved and on `main`. Stage 1 (look, header, home and reading pages) is approved, on the branch `redesign-1-look`. Stage 2 (lessons and Lab) is finished on `redesign-2-lessons`, which starts from stage 1, and waits for the owner's review. Neither is merged yet.

**Next:** when the owner approves stage 2, start stage 3 (Studio, X-Ray examples and Arena, Tasks 14 to 16) on a new branch `redesign-3-studios`. Phase 11 waits until the redesign is finished, and has no plan yet.

- Design: `docs/superpowers/specs/2026-12-30-redesign-design.md`. Plan with every task: `docs/superpowers/plans/2026-12-30-redesign.md`. The draft to compare with: `docs/wireframes/redesign/mat-with-steps.html?look=green`.
- Phase 10 is built in the folder `../style-lab-phase10` beside this one, to compare speed. Task 16 removes it with `git worktree remove`.
- The Arena keeps its old arrangement until Task 15, on phones with a bar that scrolls sideways. The Studio already has the new workspace, and its tree of elements is still the old one until Task 14.

| Phase                                  | Status               | Date       |
| -------------------------------------- | -------------------- | ---------- |
| 0 Product discovery and architecture   | Approved             | 2026-12-26 |
| 1 Project foundation and design system | Approved, on `main`  | 2026-12-26 |
| 2 Application shell and navigation     | Approved, on `main`  | 2026-12-26 |
| 3 CSS registry and curriculum engine   | Approved, on `main`  | 2026-12-27 |
| 4 CSS experiment and preview engine    | Approved, on `main`  | 2026-12-27 |
| 5 Box model learning module            | Approved, on `main`  | 2026-12-27 |
| 6 Flexbox learning module              | Approved, on `main`  | 2026-12-27 |
| 7 Grid learning module                 | Approved, on `main`  | 2026-12-28 |
| 8 Real-World Studio                    | Approved, on `main`  | 2026-12-28 |
| 9 Comparison Arena                     | Approved, on `main`  | 2026-12-28 |
| 10 CSS X-Ray Advanced                  | Approved, on `main`  | 2026-12-28 |
| R Redesign, stage 1 of 3               | Approved, not merged | 2026-12-30 |
| R Redesign, stage 2 of 3               | Waiting for review   | 2026-12-30 |
| 11 to 20                               | Not started          |            |

## Before the plan for Phase 11

- Read sections 6.5 and "PHASE 11" of `MASTER_BRIEF.md`, and P11-AC01 to P11-AC05 in `ACCEPTANCE_CRITERIA.md`. The page is planned at `/responsive`.
- Already there: a slider and an exact number for the width of the preview (D-55), and the Responsive view of the X-Ray, which shows the conditions that apply and the containers. Device presets were left for this phase.
- K-04: `color-scheme` on the frame cannot simulate dark mode in Chromium. The idea so far is to rewrite the media queries in the preview.
- K-23: container queries have no control yet.
- Room that is left, in KB gzip: a component or example page 255.1 of 260, the first preview script 13.8 of 20, the second 9.9 of 12. New tools have to load separately. A limit is not raised without asking the owner.

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists what is not solved. K-17 and K-19 miss a target: on a slow processor 5% of changes take longer than 100 ms, and so does about half of the Grid layouts chosen while the track editor is open. K-25 is the same for the Studio and the Arena. All three are planned for Phase 18.
- Nothing has been checked with a real screen reader in Phase 10 or in the redesign.

## Good to know

- Ports 3000, 3001, 3100 and 3101 belong to the owner's own programs. Browser tests use 3217. Use 3218 for manual runs.
- Run browser tests on their own. On a busy computer some of them run out of time. Repeat what failed, also with `--repeat-each` under load, before calling it load: in Phase 10 one of 19 such failures was a real fault.
- `npx playwright test workspace` runs everything, because the folder "My Workspace" matches. Use `workspace.spec`.
- The X-Ray is on for a new visitor, and off for a browser that has saved settings without it (D-95). A test that needs it on or off sets `xray` itself.
- Below 68.75rem, and while the code is open, the preview stays in view. A control in `main` gets its distance to what stays in view from `scroll-margin` in `globals.css`, never from padding of the page.
- WebKit runs only in CI, so push the phase branch to test it. Its test profile has two image pixels for each CSS pixel.
- Never merge into `main`. Push the finished branch and give the owner the pull request link (D-42).
- Every claim in a lesson has a test in `tests/box-model.spec.ts`, `tests/flexbox.spec.ts` or `tests/grid.spec.ts`. The box sizing and `flex-grow` lessons are the patterns for new ones; `tests/lesson.ts` has the helpers.
- A new component goes into a file in `src/content/components`. The build checks its data, and `tests/studio.spec.ts` checks every component at five widths, with axe, and in the Studio.
- A new comparison goes into a file in `src/content/comparisons`: one HTML and two pieces of CSS. The build checks its data. Its text makes claims, so give it a test in `tests/arena-claims.spec.ts`.
- A new example for the X-Ray gallery goes into a file in `src/content/examples`. The build checks its data. Its answer and its steps make claims, so give it a test in `tests/xray-views.spec.ts`; a test fails until it has one.
- The scripts for the preview are built into the app. After a change in `bridge.js` or `lens.js`, build again before running a browser test.
- Fonts differ between computers, and CI has wider ones. Check a lesson about the size of text with a wide font such as Verdana as well.
- To compare the speed of two versions, build both, open both, and let single clicks take turns. Also measure one version against itself, to see how much is noise. The numbers of one run alone say little on this computer.
