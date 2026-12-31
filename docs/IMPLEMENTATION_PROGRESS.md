# Implementation progress

Read this first when starting a new session.

**Now:** the redesign, a phase of its own before Phase 11. Phases 0 to 10 are approved and on `main`, and so are stage 1 (look, header, home and reading pages) and stage 2 (lessons and Lab) of the redesign. Stage 3 (Studio, X-Ray examples and Arena, Tasks 14 to 16) is finished on `redesign-3-studios` and waits for the owner's review.

**Next:**

1. Read the result of CI for the last commit of the branch, WebKit above all, and fix what it finds. For `443e3b8` the checks, Chromium and Firefox passed, but the WebKit job was stopped by its limit of 20 minutes, so it says nothing. Installing the browser had taken 6.5 of them. Each browser now runs in two halves at the same time.
2. Give the owner the completion report for stage 3 (`PHASE R — COMPLETION REPORT`) and the link that opens the pull request: https://github.com/SubashRandika/style-lab/compare/main...redesign-3-studios?expand=1. It has not been presented yet. The owner reviews, merges and answers RD-AC14: does it still look like a generated site?
3. After the approval, present the plan for Phase 11 and wait. Nothing of Phase 11 is built before that.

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
| R Redesign, stage 3 of 3               | Waiting for review  | 2026-12-31 |
| 11 to 20                               | Not started         |            |

## For the report of stage 3

Results: 429 unit tests pass. The last full browser run here, in Chromium and Firefox, had 1,416 passed, 5 skipped and 1 failed. The failure was real: the code panel moved the whole page. That is fixed, and the Studio and Arena tests passed after it (169 passed, 1 skipped). The other browser tests ran on the fixed version only in CI. Evidence for each criterion is in `ACCEPTANCE_CRITERIA.md`, RD-AC01 to RD-AC14. One fresh reviewer read the branch: nothing critical, five important findings, all fixed.

Decisions the owner should hear about, with what each costs:

- An X-Ray example repeats its question at the top of the panel, and the steps come before the answer. One heading more.
- A name chosen inside the X-Ray only selects. The properties do not come into view after it.
- A control with the focus stays in view when properties arrive, even if that hides the first property.
- The Arena's code panel shows both sides, although a table in the design says the chosen side. The panel is longer.
- "Try changing" starts closed, and one control is open at a time. One press more.
- An opened control has the focus on its slider. Its units need Shift+Tab.
- "What happened" in the Arena keeps its place while it has no news: 72px.
- On a phone, only Side and Play stay in the Arena's bar. The rest is behind "More", one press more.
- "Try changing" keeps the chosen element if the control applies to it, instead of going to the first one.
- One review finding was not changed: that the element list scrolls away at 200% zoom. It could not be reproduced, and a test now watches for it.

Assertions that changed in existing tests: in the Arena, a control closes when another element is chosen, the keyboard test expects the focus on the slider, and choosing in the list is checked through the live rule. The accessibility check of the X-Ray views gets 20 seconds for each attempt.

Small things left alone, for the owner to decide:

- K-34 and K-35 in `KNOWN_ISSUES.md`. K-36 there is a fault seen twice in CI before this stage, with a cause that is not proven.
- Studio at 320 by 568 with every tool open: no room is left for the preview.
- "Close the task" in a lesson loses the focus. "Solved" is not announced while another step is open.
- Pointing at a name in the Studio's list shows nothing when that element is scrolled out of the preview.
- Home page: the free space is not announced when it changes, the distances include the gap without saying so, the sentence has no number without JavaScript, and the gap slider has a dark handle where others are yellow.

## Before the plan for Phase 11

- Read sections 6.5 and "PHASE 11" of `MASTER_BRIEF.md`, and P11-AC01 to P11-AC05 in `ACCEPTANCE_CRITERIA.md`. The page is planned at `/responsive`.
- Already there: a slider and an exact number for the width of the preview (D-55), and the Responsive view of the X-Ray, which shows the conditions that apply and the containers. Device presets were left for this phase.
- K-04: `color-scheme` on the frame cannot simulate dark mode in Chromium. The idea so far is to rewrite the media queries in the preview.
- K-23: container queries have no control yet.
- Room that is left, in KB gzip: a comparison 257 of 260, a component or example page 255.5, the first preview script 13.8 of 20, the second 9.9 of 12. New tools have to load separately. A limit is not raised without asking the owner.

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
