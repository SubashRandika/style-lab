# Testing strategy

Status: approved 2026-12-26.

| Level         | Tool                                                            | What it proves                                                          |
| ------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Unit          | Vitest                                                          | Validation, CSS generation, history, rules, migrations, registry schema |
| Component     | Vitest and Testing Library in jsdom                             | Controls work by role, name and keyboard                                |
| Browser       | Playwright                                                      | Anything involving layout, the preview frame or measurements            |
| Accessibility | axe in Playwright, plus manual keyboard checks                  | Automated rules only; this does not prove WCAG compliance               |
| Visual        | Playwright screenshots with fixed content and self-hosted fonts | Themes, overlays and layouts have not changed by accident               |
| Budgets       | Script after the build                                          | JavaScript per route                                                    |

jsdom has no layout engine, so nothing about sizes, overlays or `CSS.supports` is tested there.

## Tests specific to StyleLab

- **Isolation.** Every attack from the Phase 0 prototype is a permanent test in three engines, with real clicks. A real server counts the requests that arrive, because browsers also report the ones they block.
- **Truthfulness.** For each claim about visible behaviour, a test sets the value, measures the result and compares it with the explanation. `box-model.spec.ts`, `flexbox.spec.ts` and `grid.spec.ts` do this for every mistake, comparison and advanced point of their lessons. The question and the task of each lesson run at three preview widths.
- **Components.** `studio.spec.ts` shows every component at five widths from 320 to 1440px and checks that nothing sticks out, runs axe inside each, and opens each in the Studio. Selecting, changing, resetting, saving and the way to the Property Lab and back are tested on one of them, also with the keyboard alone and on a phone.
- **Comparisons.** `arena-claims.spec.ts` tests what each of the 14 comparisons says with measurements in three engines, also at other widths. `arena.spec.ts` covers the dock, changing both sides, undo, the marks, the code, widths, scrolling, starting a movement, saving, phones and the keyboard. The attacks of `isolation.spec.ts` run again with hostile code on both sides.
- **X-Ray views.** `lens-*.spec.ts` compares each view with the browser: what is a stacking context, which box counts, which declaration wins, what sticks out, which condition applies. `lens-everywhere.spec.ts` asks the views about every element of every component, and checks that drawings stay in place after scrolling, resizing and zooming. `xray-views.spec.ts` does what each example of the gallery says, step by step, and covers all places, the keyboard, phones, axe and a file that does not arrive. The attacks of `isolation.spec.ts` run while the second script is there.
- **Responsive Universe.** `responsive.spec.ts` checks both sides of every breakpoint, compares each answer with the layout, tests what the pages say about sizes, changes the content, simulates preferences, and sends hostile HTML through the content tests. Every page and every component is opened.
- **Motion Studio.** `motion-frame.spec.ts` checks the frame alone: holding, seeking, playing, speed, loop and scrolling. `motion.spec.ts` changes times, steps, curves and transforms in the studio and measures the result, also with the keyboard alone, on small screens and with axe. `motion-claims.spec.ts` does what the text of each example says. Most of them ask for less motion, so that nothing plays by itself while a test measures.
- **Steps and small screens.** `steps.test.ts` checks for all 50 lessons that each part of a lesson stands in exactly one step. `lesson-steps.spec.ts` completes a lesson with the keyboard alone. `workspace.spec.ts` checks for every lesson at 1440 by 900 that preview, readout and main control are visible together, and that the picture in each tile is laid out with the value it stands for. `small-screens.spec.ts` covers phones, tablets and 200% zoom: the order, the preview that stays in view, and that nothing covers the focus.
- **The whole path.** `mvp.spec.ts` is one first visit from the welcome page to a saved copy, through all three modules.
- **One answer for one change.** A test counts the measurements. An extra one is invisible, but it makes the page work again.
- **Content.** Every lesson validates, its links resolve, and no feature has two lessons. The generated facts must match the pinned packages (`npm run registry:check`).
- **Speed.** A test fails when the median change takes over 100 ms. Test computers are too busy to prove the real target, so that is measured by hand on a quiet one and recorded in `ARCHITECTURE.md`.
- **Editor size.** A test adds up what is downloaded when "Edit" is pressed.
- **Migrations.** Stored data from each old version still opens.

## When each runs

| Moment            | Checks                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| While working     | Tests for the files being changed                                                                           |
| End of each phase | Format, lint, types, registry, unit, build, budgets, Chromium and Firefox. Results are reported as they are |
| CI on every push  | All of the above, plus WebKit. Each browser runs its tests in three parts at the same time                  |

Independent checks run in parallel to keep feedback quick.

The coverage goal is 85% for `engines` and `registry`. It is a prompt to look for gaps, not a target to reach with shallow tests. A failing or skipped test is always reported.
