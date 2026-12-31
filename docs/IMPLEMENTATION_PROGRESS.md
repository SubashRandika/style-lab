# Implementation progress

Read this first when starting a new session.

**Now:** nothing is being built. Phases 0 to 12 and the redesign are approved and on `main`. The owner merged Phase 12, the Motion Studio, on 2026-12-31 (#12) and will continue later.

**Next:**

1. Read the result of CI for `main` at `d9bb6e8`. It was still running when this was written. The same code had passed on its branch in all three browsers (`6b13d9d`).
2. Present the plan for Phase 13, the foundational curriculum, and wait for the approval. Nothing of it is planned or built yet.
3. After the approval, start a new branch from `main`.

- Design: `docs/superpowers/specs/2026-12-30-redesign-design.md`. Plan with every task: `docs/superpowers/plans/2026-12-30-redesign.md`. The approved draft: `docs/wireframes/redesign/mat-with-steps.html?look=green`.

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
| 9 Comparison Arena                     | Approved, on `main` | 2026-12-28 |
| 10 CSS X-Ray Advanced                  | Approved, on `main` | 2026-12-28 |
| R Redesign, stage 1 of 3               | Approved, on `main` | 2026-12-30 |
| R Redesign, stage 2 of 3               | Approved, on `main` | 2026-12-30 |
| R Redesign, stage 3 of 3               | Approved, on `main` | 2026-12-31 |
| 11 Responsive Universe                 | Approved, on `main` | 2026-12-31 |
| 12 Motion Studio                       | Approved, on `main` | 2026-12-31 |
| 13 to 20                               | Not started         |            |

## Left over from the redesign

Small things left alone, for the owner to decide:

- K-34 and K-35 in `KNOWN_ISSUES.md`. K-36 there is a fault seen twice in CI before this stage, with a cause that is not proven.
- Studio at 320 by 568 with every tool open: no room is left for the preview.
- "Close the task" in a lesson loses the focus. "Solved" is not announced while another step is open.
- Pointing at a name in the Studio's list shows nothing when that element is scrolled out of the preview.
- Home page: the free space is not announced when it changes, the distances include the gap without saying so, the sentence has no number without JavaScript, and the gap slider has a dark handle where others are yellow.

## Before the plan for Phase 13

- Read "PHASE 13" and section 8 of `MASTER_BRIEF.md`, and the criteria of Phase 13 in `ACCEPTANCE_CRITERIA.md`. The order of the modules is in `CSS_CURRICULUM.md`.
- The brief wants modules 01 to 05 and 07 to 11, each as a part of its own that the owner reviews. So the plan has to say which module comes first and what one part contains.
- Room that is left, in KB gzip: a responsive page and a motion page 259.8 of 260, a component or example page 258.5, the first preview script 15.9 of 20, the second 9.9 of 12. The next thing that every workspace loads needs something else to load later first. A limit is not raised without asking the owner.

## Still open

- **K-10:** ten properties were compared with their published specifications on 2026-12-27. 48 of 50 facts are the same. The other two list extra values from newer drafts, which the facts pages do not say yet.
- `KNOWN_ISSUES.md` lists what is not solved. K-17 and K-19 miss a target: on a slow processor 5% of changes take longer than 100 ms, and so does about half of the Grid layouts chosen while the track editor is open. K-25 is the same for the Studio and the Arena. All three are planned for Phase 18.
- Nobody has looked at the Motion Studio in real Safari. The turning card needs it most, because the WebKit of CI cannot judge it (K-43). A file that did not load once in CI has no known cause (K-44).
- Nothing has been checked with a real screen reader since Phase 10, and the speed of Phases 11 and 12 was not compared with the version before them.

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
- A new page for the Responsive Universe goes into `src/content/responsive/pages.ts`. Its answer makes claims about sizes, so test them in `tests/responsive.spec.ts`.
- A new example for the Motion Studio goes into a file in `src/content/motion`. The build checks its data. Its text makes claims, so test them in `tests/motion-claims.spec.ts`.
- When many browser tests stop for the same long time, the computer was asleep. Look at the events of `Kernel-Power` before calling it a fault, and run them again.
- Start tests from `C:` with a capital letter. From `c:` Vitest finds no tests in any file.
- The scripts for the preview are built into the app. After a change in `bridge.js` or `lens.js`, build again before running a browser test.
- Fonts differ between computers, and CI has wider ones. Check a lesson about the size of text with a wide font such as Verdana as well.
- To compare the speed of two versions, build both, open both, and let single clicks take turns. Also measure one version against itself, to see how much is noise. The numbers of one run alone say little on this computer.
