# Acceptance criteria

Criteria are copied from section 19 of `MASTER_BRIEF.md`. Ones marked "added" are new in Phase 0. Phase 13 had no IDs in the brief, so they were assigned here.

Status is one of Passed, Failed, Partial or Not Tested. Nothing is marked Passed without evidence.

## Phase 0: Product discovery and architecture

| ID      | Acceptance criterion                                       | Status | Verification evidence                                                                                  |
| ------- | ---------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------ |
| P0-AC01 | Product scope is clearly documented.                       | Passed | Scope, journeys and ten resolved contradictions in `PRODUCT_REQUIREMENTS.md`                           |
| P0-AC02 | Architecture supports data-driven CSS lessons.             | Passed | Lesson and fact contracts in `ARCHITECTURE.md`; design only, no code yet                               |
| P0-AC03 | All major screens have defined responsibilities.           | Passed | Every screen in section 10.5 has a route, responsibility and phase in `PRODUCT_REQUIREMENTS.md`        |
| P0-AC04 | Preview isolation strategy is documented.                  | Passed | Documented in `ARCHITECTURE.md` and attacked in a prototype in Chromium and Firefox; WebKit not tested |
| P0-AC05 | Curriculum coverage strategy is defined.                   | Passed | Tiers in `CSS_CURRICULUM.md`, counted registry size in `CSS_COVERAGE_TRACKER.md`                       |
| P0-AC06 | Implementation phases have measurable acceptance criteria. | Passed | This file                                                                                              |
| P0-AC07 | User approval is obtained before coding.                   | Passed | Approved by the owner on 2026-12-26                                                                    |

## Phase 1: Project foundation and design system

| ID      | Acceptance criterion                                | Status | Verification evidence                                                                                                 |
| ------- | --------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------- |
| P1-AC01 | Application starts successfully.                    | Passed | `npm run dev` and the production build both serve the page with no console errors                                     |
| P1-AC02 | Dark and light themes work.                         | Passed | Browser tests in Chromium, Firefox and WebKit: choice survives reload, applied before first paint, follows the system |
| P1-AC03 | Core UI controls are reusable.                      | Passed | Thirteen controls in `src/components/ui`; the theme switch and dialog already reuse others                            |
| P1-AC04 | Keyboard navigation works for implemented controls. | Passed | Keyboard unit tests for the controls; browser tests for panels and visible focus                                      |
| P1-AC05 | Build, lint and type checks pass.                   | Passed | `format:check`, `lint`, `typecheck`, `build` and `budget` pass                                                        |
| P1-AC06 | Initial component tests pass.                       | Passed | 63 unit and component tests pass                                                                                      |

## Phase 2: Application shell and navigation

| ID      | Acceptance criterion                                           | Status | Verification evidence                                                                                                               |
| ------- | -------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| P2-AC01 | Users can navigate implemented screens.                        | Passed | Browser tests follow the main navigation, open every link on every screen (all return 200) and check the page for unknown addresses |
| P2-AC02 | Sidebar and panels can be collapsed.                           | Passed | Browser tests hide and show the curriculum, inspector and code, resize by drag and button, reload, and reset the layout             |
| P2-AC03 | Theme preferences persist.                                     | Passed | Browser test: the chosen theme survives a reload and applies before the first paint                                                 |
| P2-AC04 | Learning mode switching works.                                 | Passed | Browser tests: each mode shows its own content and is remembered; unit tests cover mode changes and damaged saved data              |
| P2-AC05 | Mobile and tablet layouts remain usable.                       | Passed | Browser tests at 320, 375, 768, 1024 and 1440 px on every screen: no sideways scrolling, lesson panels reachable                    |
| P2-AC06 | Unimplemented features are clearly identified.                 | Passed | Planned modules and tools are plain text labelled "Planned"; the lesson says that its live preview is not built yet                 |
| P2-AC07 | Search opens, filters and navigates by keyboard alone. (added) | Passed | Browser test: opens with Ctrl K, filters, shows no results, opens a result, closes with Escape and returns focus                    |

## Phase 3: CSS Registry and Curriculum Engine

| ID      | Acceptance criterion                                                                   | Status | Verification evidence                                                                                                                               |
| ------- | -------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| P3-AC01 | Registry entries are schema validated.                                                 | Passed | All 936 facts pass a strict schema while the pages are built; a unit test shows that broken facts are refused                                       |
| P3-AC02 | Lessons are generated from structured metadata.                                        | Passed | `justify-content` is rendered from its lesson file and the registry. Broken lessons, scenes and references are refused in `curriculum.test.ts`      |
| P3-AC03 | Curriculum navigation works.                                                           | Passed | Browser tests in Chromium, Firefox and WebKit (CI): filters, shared address, reload, back, keyboard, module to module, and every link on 14 screens |
| P3-AC04 | Search returns relevant implemented content.                                           | Passed | Unit tests for ranking, typing mistakes and problem phrases; browser tests for keyboard use and a failed load                                       |
| P3-AC05 | Coverage tracker distinguishes completed and incomplete features.                      | Passed | Tracker is generated: 0 of 608 stable features complete, 1 started. A test fails if the file is out of date                                         |
| P3-AC06 | Every feature belongs to exactly one module. (added)                                   | Passed | The generator stops on a feature without a module, and each fact holds one module                                                                   |
| P3-AC07 | Regenerating the registry from the pinned packages changes nothing. (added)            | Passed | `npm run registry:check` passes, and failed when a value was changed on purpose. It also passes in CI                                               |
| P3-AC08 | A feature without a lesson says so on its page, in the explorer and in search. (added) | Passed | Browser tests check the label on the facts page, in the explorer and in search                                                                      |

## Phase 4: CSS Experiment and Preview Engine

| ID      | Acceptance criterion                                                                      | Status | Verification evidence                                                                                                                                                                                           |
| ------- | ----------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P4-AC01 | Property controls update actual browser rendering.                                        | Passed | Browser tests in Chromium, Firefox and WebKit (CI): each of the eight controls changes the computed style inside the preview                                                                                    |
| P4-AC02 | Preview CSS cannot modify the application shell.                                          | Passed | `isolation.spec.ts` and the hostile-code test in the workspace: the header, title and address of the app stay the same                                                                                          |
| P4-AC03 | Generated CSS reflects the current experiment.                                            | Passed | After every change by control, code, undo or typed value, the CSS panel contains exactly the value the browser uses                                                                                             |
| P4-AC04 | Invalid values are handled gracefully.                                                    | Passed | A refused value stays in its field with a reason and a suggestion, and changes nothing. An unclosed bracket turns the controls off until it is closed                                                           |
| P4-AC05 | Reset restores initial state.                                                             | Passed | Reset restores HTML and CSS, and can itself be undone (browser test)                                                                                                                                            |
| P4-AC06 | Undo and redo work correctly.                                                             | Passed | Unit tests for the history; browser tests with buttons and keys. A slider drag and a run of typing are one step each                                                                                            |
| P4-AC07 | Preview isolation tests pass.                                                             | Passed | 17 tests, among them eight ways to click out of the preview. A real server counted the requests that got out: none                                                                                              |
| P4-AC08 | An experiment can be saved and is restored after a refresh. (added)                       | Passed | Kept without being asked, also when the page is reloaded right after a change. Named copies can be saved, reopened, renamed and deleted                                                                         |
| P4-AC09 | The isolation tests pass in Chromium, Firefox and WebKit, using real user clicks. (added) | Passed | All pass in the three engines, WebKit in CI, with real clicks on links and forms                                                                                                                                |
| P4-AC10 | When justify-content has no visible effect, the app says why. (added)                     | Passed | Six cases tested in the browser: not a container, no free space, misspelt value, overridden by another rule, unknown property, hidden element. A fix is offered where there is one, and never applied by itself |
| P4-AC11 | Controls, code and preview always agree, whichever one was changed. (added)               | Passed | A test compares control, code and computed style after a change made in each of the three places                                                                                                                |

## Phase 5: Box Model Learning Module

| ID      | Acceptance criterion                                                                            | Status | Verification evidence                                                                                                                                                                                      |
| ------- | ----------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P5-AC01 | All planned box model lessons are interactive.                                                  | Passed | All 13 lessons (11 Full, 2 Compact) open with a live preview, controls and measured explanations. For each Full lesson a browser test runs the question, the task and the comparison                       |
| P5-AC02 | X-Ray dimensions match measured DOM dimensions.                                                 | Passed | A test measures the box again without the app's code and compares every number of the X-Ray. Fixtures for scrollbars, negative margins, fractions, right-to-left text and split boxes                      |
| P5-AC03 | Content-box and border-box differences are accurately explained.                                | Passed | The `box-sizing` lesson, approved by the owner as the pattern. Tests check its sums, its mistakes and that both values give the sizes in the text                                                          |
| P5-AC04 | Real-world examples are available.                                                              | Passed | Ten experiments use components from real pages, among them a button, a notice, a text column, a navigation, a portrait and a notice in Arabic and English. The build fails if a Full lesson has no example |
| P5-AC05 | Related properties are navigable.                                                               | Passed | Each lesson links to related features and to the next lesson. The build fails on a link to nothing, and a browser test requests every link on 23 screens                                                   |
| P5-AC06 | Representative edge cases are tested.                                                           | Passed | Percentage heights with and without a height on the parent, auto and negative margins, minimum against maximum, overflow, long words, right-to-left and vertical text, margins that leave their parent     |
| P5-AC07 | Explanations of visible behaviour agree with values measured in the browser. (added)            | Passed | Every mistake, comparison, advanced point and answer in the lessons is checked by measuring (`box-model.spec.ts`). Six more tests compare the explanation on screen with the page                          |
| P5-AC08 | The X-Ray has a text equivalent and does not rely on colour. (added)                            | Passed | Every layer has its own pattern and label, and the inspector repeats all of it as a table. Checked with axe and by test. Not checked with a screen reader                                                  |
| P5-AC09 | Both previews of a comparison run under equal conditions and can be changed separately. (added) | Passed | Both previews have the same size and the same HTML. A test changes A and B in turn and checks that the other one stays as it is                                                                            |
| P5-AC10 | Every feature of the module has a lesson or a reference note. (added)                           | Passed | 38 features have a complete lesson and 9 have a short note. The build fails if one has both, and a browser test finds no "No lesson yet" in the module                                                     |

## Phase 6: Flexbox Learning Module

| ID      | Acceptance criterion                                                          | Status | Verification evidence                                                                                                                                                                                                |
| ------- | ----------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P6-AC01 | All registered stable Flexbox properties have lessons.                        | Passed | All 16 stable properties belong to a complete Full lesson, and `flex-line-count` to a Compact one. A unit test fails when a feature of the module has neither a complete lesson nor a note                           |
| P6-AC02 | Main and cross axes update correctly.                                         | Passed | `flex-xray.spec.ts` compares both arrows with where the items really go, in twelve combinations of direction, wrapping and writing mode                                                                              |
| P6-AC03 | Flex direction changes affect explanations and overlays.                      | Passed | Changing `flex-direction` changes the explanation, the arrows and the headings of the tables. Tests cover row, column, both reverse values and right-to-left text                                                    |
| P6-AC04 | Growth and shrinkage examples use native browser behavior.                    | Passed | Every example is laid out by the browser. The lesson tests read the sizes from the page itself, at three widths and in three engines                                                                                 |
| P6-AC05 | Wrapping and alignment examples work.                                         | Passed | Tests for `flex-wrap`, `align-items`, `align-self`, `align-content`, `place-content` and `gap` measure where items and lines are, before and after each change                                                       |
| P6-AC06 | Real-world Flexbox examples are functional.                                   | Passed | Twelve examples, among them a navigation, a toolbar, a row of cards, a form row, a customer review with a portrait, buttons under a question and an empty bag. Tests check the problem and the solution of each      |
| P6-AC07 | The X-Ray has a text equivalent and does not rely on colour. (added)          | Passed | Everything the X-Ray draws is also in the inspector as text and tables. Free space, gaps and margins have their own patterns, and lines have a label. Checked with axe and by test. Not checked with a screen reader |
| P6-AC08 | Growth and shrinkage amounts are measured, never calculated by us. (added)    | Passed | The preview turns growing and shrinking off for a moment and measures the difference. Fifteen layouts, worked out by hand from the rules of CSS, give the same numbers in three engines                              |
| P6-AC09 | Every Flexbox feature has a lesson or a note. (added)                         | Passed | 17 features have a complete lesson and 8 have a short note. The build fails if one has both, and a browser test finds no "No lesson yet" in the module                                                               |
| P6-AC10 | 95% of changes appear within 100 ms on a processor slowed four times. (added) | Failed | 109 to 118 ms in four runs on mains power. Phase 5 took 134 to 170 ms in turn with them, so it is about a quarter faster but not at the target (K-17)                                                                |

## Phase 7: CSS Grid Learning Module

| ID      | Acceptance criterion                                                | Status | Verification evidence                                                                                                                                                                                                                         |
| ------- | ------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P7-AC01 | Registered stable Grid properties have interactive lessons.         | Passed | All 20 stable features belong to one of 15 complete Full lessons, each with a live preview, controls, a question, a task and a comparison. A unit test fails when a feature of the module has neither a complete lesson nor a note            |
| P7-AC02 | Grid overlays reflect actual browser geometry.                      | Passed | `grid-xray.spec.ts` compares tracks, lines, gaps, free space and the cells of every item with positions worked out by hand from the rules of CSS, among them implicit tracks, right-to-left and vertical text and `subgrid`. In three engines |
| P7-AC03 | Track sizing changes update previews.                               | Passed | Browser tests change, move, add and remove columns and compare the code, the page and the explanation after each step                                                                                                                         |
| P7-AC04 | Named areas are editable.                                           | Passed | A browser test edits a map with the keyboard alone: cells, rows, columns, an empty cell, undo, and a map the browser refuses, with the reason                                                                                                 |
| P7-AC05 | Auto-fit and auto-fill differences are demonstrated accurately.     | Passed | At three preview widths: `auto-fill` keeps empty columns, `auto-fit` gives their space away, and both are the same when no column is empty                                                                                                    |
| P7-AC06 | Real-world Grid examples work responsively.                         | Passed | 14 examples, among them a dashboard, products, galleries, a page with a menu, forms, a calendar and a timetable. Each is solved and measured at 320, 360, 600 and 1200px, and none sticks out of the page                                     |
| P7-AC07 | The X-Ray has a text version and does not rely on colour. (added)   | Passed | The inspector repeats lines, sizes, areas, items, gaps and free space as text and tables, and each has its own pattern or label. Checked with axe and by test. Not checked with a screen reader                                               |
| P7-AC08 | Both editors can be used fully without dragging. (added)            | Passed | Both editors work with buttons, radio buttons and number fields. Tests use the keyboard only and check that the focus never gets lost, also at the largest and smallest size                                                                  |
| P7-AC09 | Every Grid feature has a lesson or a note. (added)                  | Passed | 20 features have a complete lesson and `fit-tolerance` has a short note. The build fails if a feature has both                                                                                                                                |
| P7-AC10 | Changes appear no slower than in Phase 6, measured in turn. (added) | Passed | The same change, four times slower, in turn: median 72 to 82 ms, and 75 to 82 ms in Phase 6. New in this phase and much slower: a Grid layout chosen while the track editor is open, 208 to 212 ms (K-19)                                     |
| P7-AC11 | The MVP path works from start to finish in three engines. (added)   | Passed | `mvp.spec.ts` goes from the welcome page through all three modules with X-Ray, a task, a comparison, search and a saved copy, in Explorer mode. In three engines                                                                              |

## Phase 8: Real-World Studio

| ID      | Acceptance criterion                                                            | Status | Verification evidence                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | ------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P8-AC01 | Components are functional and visually polished.                                | Passed | A browser test uses the tabs, gallery, accordion, sign-up form, search field, settings, dialog and dropdown menu, and each does what it promises. Nothing sticks out of any component at 320, 390, 768, 1024 and 1440px, and axe finds no violation inside one. Every component was looked at on screenshots at 320 and 1280px. What needs JavaScript in real life is said on the page |
| P8-AC02 | Learners can select elements.                                                   | Passed | By a click in the preview, in the list of elements and in the list below the preview. The pointer outlines an element first. A switch lets clicks use the component instead, and a part that appears that way can be selected too                                                                                                                                                      |
| P8-AC03 | Selected elements expose relevant CSS properties.                               | Passed | The list follows what the browser reports: container, item, text, picture, border, size. Unit tests cover each kind, and a browser test opens all 22 components. Each group says why it is there, and each property links to its lesson or facts                                                                                                                                       |
| P8-AC04 | Property changes update components.                                             | Passed | A change goes into the rule of the selected element, and the code, the page, the measured value and the explanation agree. The number of elements that share the rule is measured. With several rules the learner chooses one                                                                                                                                                          |
| P8-AC05 | Property Lab navigation preserves relevant context.                             | Passed | A browser test goes from the Studio to the Property Lab and back: the component, the element, the changes, the open property and a named copy are all still there. Lessons and facts pages lead to components that use the property                                                                                                                                                    |
| P8-AC06 | At least 20 components, some in every category. (added)                         | Passed | 22 components in 6 categories, 3 or 4 in each. A unit test counts them                                                                                                                                                                                                                                                                                                                 |
| P8-AC07 | Everything works with the keyboard alone. (added)                               | Passed | A test chooses an element, opens a property, changes it and goes to the Property Lab with the keyboard only. axe finds no violation on the Studio pages in both themes. Not checked with a screen reader                                                                                                                                                                               |
| P8-AC08 | Reset brings back the exact original, and saved work survives a reload. (added) | Passed | Tests compare the CSS with the original character by character, check that resetting one rule leaves the others alone, and reload a changed component and a named copy                                                                                                                                                                                                                 |
| P8-AC09 | K-19 is improved, and changes appear no slower than in Phase 7. (added)         | Passed | Four times slower and in turn with Phase 7: a simple change 56 to 58 ms (58 to 61 before), a Grid layout with the track editor open 102 to 113 ms (147 to 198 before). The Grid layout is still a little over the target of 100 ms (K-19)                                                                                                                                              |

## Phase 9: Comparison Arena

| ID      | Acceptance criterion                                                                     | Status | Verification evidence                                                                                                                                                                                                                                                                                         |
| ------- | ---------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P9-AC01 | Preview configurations remain isolated.                                                  | Passed | The attacks of the isolation tests run again with hostile saved work on both sides. All four frames (two previews, two for measuring widths) have only `allow-scripts` and no origin, nothing reached a counting server, and no script ran                                                                    |
| P9-AC02 | Synchronized controls behave predictably.                                                | Passed | One change writes the same step to both sides, and one undo takes it back from both. A drag is one step. A sentence before the change says when it fits only one side, and then only that side changes. Scrolling one page scrolls the other, and "Play again" starts both within half a second of each other |
| P9-AC03 | Comparisons use equivalent conditions.                                                   | Passed | Both sides have one HTML and one set of shared styles by construction, and both previews are measured to have the same size. A page that cannot scroll as far, another size or other HTML gives a warning. Tested for all 14                                                                                  |
| P9-AC04 | Generated code matches each preview.                                                     | Passed | For all 14 comparisons a browser test compares the code in the panel with the styles in the preview, letter for letter, on both sides                                                                                                                                                                         |
| P9-AC05 | Explanations identify meaningful differences.                                            | Passed | 15 tests measure what the explanations say, with the numbers in them, in three engines. Sizes in the list are compared with the measured ones. After a change the text says that it describes the start                                                                                                       |
| P9-AC06 | All 11 comparisons of the brief are there, and every kind has at least one. (added)      | Passed | 14 comparisons in six kinds. A unit test names the 11, and the build fails for a kind without a comparison                                                                                                                                                                                                    |
| P9-AC07 | Every comparison says when each side suits and names no general winner. (added)          | Passed | Shown for all 14 with "Neither is better in general". A unit test looks for words such as "better", "best" and "always use" in the texts                                                                                                                                                                      |
| P9-AC08 | Everything works with the keyboard alone, and differences do not rely on colour. (added) | Passed | A test turns on "Change both", changes a gap and undoes it with the keyboard only. A box has a number and a dotted outline, a line of code has the sign ≠ and hidden words. axe finds no violation in the 14 comparisons, nor on the list in both themes. Not checked with a screen reader                    |
| P9-AC09 | Both sides survive a reload, and older saved work still opens. (added)                   | Passed | Tests reload changed sides, open a named copy with both, and open a record saved before there was a second side                                                                                                                                                                                               |
| P9-AC10 | Changes outside the Arena are no slower than in Phase 8. (added)                         | Passed | Four times slower and in turn with Phase 8: a simple change 53 to 58 ms (62 to 66 before), a Grid layout with the track editor open 94 to 145 ms (104 to 161 before), a change in the Studio 122 to 134 ms (119 to 127 before; equal when the order was swapped)                                              |

## Phase 10: CSS X-Ray Advanced

| ID       | Acceptance criterion                                                                                                   | Status | Verification evidence                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | ---------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P10-AC01 | Overlays remain aligned during resize and scroll.                                                                      | Passed | For the views Position, Stacking, Overflow and Responsive a test compares a drawn edge with the edge of the element, within one pixel: after the page scrolls, after a box inside it scrolls, after the preview gets another size, and at a browser zoom of 125% and 200%. The box, flex and grid drawings are checked by their pixels since Phase 5                                                                                              |
| P10-AC02 | Stacking context explanations are technically accurate.                                                                | Passed | The browser is asked for 46 declarations, each with something at `z-index: -1` inside, and the view must say the same. Animations, flex and grid items, `order` and the top layer have tests of their own. For every element of all 22 components, the reason leads to what the browser paints. Where Safari paints in another order (`order`), the view says that the rules lead to something else                                               |
| P10-AC03 | Cascade explanations identify supported winning rules.                                                                 | Passed | Tests for importance, the style attribute, layers, specificity, `@scope`, order, nesting, shorthands and inheritance, each compared with the value that the browser uses. For `color`, `display`, `padding` and `font-size` of every element of all 22 components the view can say where the value comes from. When its winner does not give the browser's value, it names none                                                                   |
| P10-AC04 | Derived information is distinguished from measured information.                                                        | Passed | Every fact in the five views stands under "Measured by the browser" or "Worked out from the CSS", in the lesson, the Lab, the Studio and the Arena. In a drawing, solid lines are measured and dashed ones worked out                                                                                                                                                                                                                             |
| P10-AC05 | Visualizations have accessible alternatives.                                                                           | Passed | Everything in a drawing is also in the inspector as text, lists and tables. The 3D picture has a text and the same numbers as the list above it. axe finds no violation in the ten examples and the gallery, in both themes, in Explorer and Engineer. Not checked with a screen reader                                                                                                                                                           |
| P10-AC06 | `z-index` is never shown as one global depth, not even in 3D. (added)                                                  | Passed | The list is a tree, and a sentence says that a `z-index` only counts among its neighbours. In 3D the distance between two layers is always the same, tested, also after a `z-index` changes without changing the order                                                                                                                                                                                                                            |
| P10-AC07 | Every view has at least one example in the gallery and works in lessons, the Lab, the Studio and the Arena. (added)    | Passed | Ten examples for eight views; the build fails for a view without one. A test does what the answer and the steps of each example say, in Explorer mode. All views open and show measured results in a lesson, the Lab, the Studio and the Arena                                                                                                                                                                                                    |
| P10-AC08 | Everything works with the keyboard alone and does not rely on colour, and the 3D view respects reduced motion. (added) | Passed | A test changes the view, selects the element, opens and turns the 3D picture and solves the `z-index` example with the keyboard only. Parts differ by pattern, line and label, not only by colour. With reduced motion the 3D picture turns without a movement                                                                                                                                                                                    |
| P10-AC09 | Learner code cannot use the second script, and all isolation tests still pass. (added)                                 | Passed | Four changed versions of the script, among them the same text with one space more, do not run. The attacks with scripts, addresses, links and forms run while the second script is there and looks at them: nothing ran and nothing reached a counting server. Names from learner code never become elements of a drawing                                                                                                                         |
| P10-AC10 | With the new views closed, changes are no slower than in Phase 9. (added)                                              | Passed | Single clicks took turns between both builds, 40 each, with a processor four times slower. Middle of the differences: 1 ms for a list and 1 ms for columns in a lesson, 29 ms faster in the Studio. Phase 9 against itself gives 0 ms, with half of the single differences within 15 ms. A first version was 4 to 10 ms slower; the cause was found and removed. The Arena, measured the same way as in Phase 9: 192 to 222 ms against 203 to 213 |

## Phase R: Redesign

Three stages, before Phase 11. A criterion is passed only when all of it is built and checked; the evidence follows in the last stage.

| ID      | Acceptance criterion                                                                                                                                         | Status     | Verification evidence |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | --------------------- |
| RD-AC01 | Every token pair passes the contrast test in both themes, and axe finds no violation on any type of page in either                                           | Not Tested |                       |
| RD-AC02 | Every feature listed in this document's tables works, checked one by one against Phase 10                                                                    | Not Tested |                       |
| RD-AC03 | In all 43 lessons each section of today appears in exactly one step, and no step is empty                                                                    | Not Tested |                       |
| RD-AC04 | On a 1440 by 900 screen the preview, the readout and the main control of every lesson with a choice, length or number are visible together without scrolling | Not Tested |                       |
| RD-AC05 | Changing the main value takes no more actions than in Phase 10                                                                                               | Not Tested |                       |
| RD-AC06 | Each picture in a tile is laid out by the property and value it stands for                                                                                   | Not Tested |                       |
| RD-AC07 | A lesson can be completed with the keyboard alone, in the order given above                                                                                  | Not Tested |                       |
| RD-AC08 | No page scrolls sideways at 320, 390, 768, 1024, 1100 and 1440px, nor at 200% zoom                                                                           | Not Tested |                       |
| RD-AC09 | A measured value never appears in the style of an explanation, nor the reverse                                                                               | Not Tested |                       |
| RD-AC10 | All script limits hold unchanged                                                                                                                             | Not Tested |                       |
| RD-AC11 | Changes are no slower than in Phase 10, measured in turns on both builds with X-Ray on                                                                       | Not Tested |                       |
| RD-AC12 | All isolation tests of the preview pass unchanged                                                                                                            | Not Tested |                       |
| RD-AC13 | Saved work, preferences and panel sizes from Phase 10 still open correctly                                                                                   | Not Tested |                       |
| RD-AC14 | The owner confirms that it no longer looks like a generated site                                                                                             | Not Tested |                       |

## Phase 11: Responsive Universe

| ID       | Acceptance criterion                                      | Status     | Verification evidence |
| -------- | --------------------------------------------------------- | ---------- | --------------------- |
| P11-AC01 | Native media queries respond to preview viewport changes. | Not Tested |                       |
| P11-AC02 | Container queries respond to container changes.           | Not Tested |                       |
| P11-AC03 | Active query indicators are accurate.                     | Not Tested |                       |
| P11-AC04 | Long content and dynamic content can be simulated.        | Not Tested |                       |
| P11-AC05 | Responsive experiments remain isolated.                   | Not Tested |                       |

## Phase 12: Motion Studio

| ID       | Acceptance criterion                                  | Status     | Verification evidence |
| -------- | ----------------------------------------------------- | ---------- | --------------------- |
| P12-AC01 | Timeline controls manipulate supported animations.    | Not Tested |                       |
| P12-AC02 | Keyframe editing updates generated CSS.               | Not Tested |                       |
| P12-AC03 | Easing controls produce valid CSS.                    | Not Tested |                       |
| P12-AC04 | Transform controls produce accurate native rendering. | Not Tested |                       |
| P12-AC05 | Reduced-motion preferences are respected.             | Not Tested |                       |

## Phase 13: Foundational Curriculum Expansion

| ID       | Acceptance criterion                                                  | Status     | Verification evidence |
| -------- | --------------------------------------------------------------------- | ---------- | --------------------- |
| P13-AC01 | Registered features have accurate educational content. (every module) | Not Tested |                       |
| P13-AC02 | Appropriate interactive controls are available. (every module)        | Not Tested |                       |
| P13-AC03 | Real-world examples are included. (every module)                      | Not Tested |                       |
| P13-AC04 | Common mistakes are explained. (every module)                         | Not Tested |                       |
| P13-AC05 | Relevant visualizations are available. (every module)                 | Not Tested |                       |
| P13-AC06 | Compatibility information is provided. (every module)                 | Not Tested |                       |
| P13-AC07 | Tests pass. (every module)                                            | Not Tested |                       |
| P13-AC08 | Coverage tracker is updated. (every module)                           | Not Tested |                       |

## Phase 14: Intermediate and Advanced Curriculum Expansion

| ID       | Acceptance criterion                                              | Status     | Verification evidence |
| -------- | ----------------------------------------------------------------- | ---------- | --------------------- |
| P14-AC01 | Every planned module is implemented or has documented exclusions. | Not Tested |                       |
| P14-AC02 | Experimental features are identified.                             | Not Tested |                       |
| P14-AC03 | Unsupported features have appropriate explanations.               | Not Tested |                       |
| P14-AC04 | Coverage tracker accurately reflects actual implementation.       | Not Tested |                       |
| P14-AC05 | Curriculum gaps are documented.                                   | Not Tested |                       |

## Phase 15: Diagnostics and CSS Detective

| ID       | Acceptance criterion                                       | Status     | Verification evidence |
| -------- | ---------------------------------------------------------- | ---------- | --------------------- |
| P15-AC01 | Supported diagnostic rules identify known scenarios.       | Not Tested |                       |
| P15-AC02 | Diagnostic messages explain underlying causes.             | Not Tested |                       |
| P15-AC03 | Challenges can be completed through valid solutions.       | Not Tested |                       |
| P15-AC04 | Alternative valid solutions are accepted where applicable. | Not Tested |                       |
| P15-AC05 | False-positive risks and limitations are documented.       | Not Tested |                       |

## Phase 16: Build Studio and Recipe Library

| ID       | Acceptance criterion                          | Status     | Verification evidence |
| -------- | --------------------------------------------- | ---------- | --------------------- |
| P16-AC01 | Learners can complete practical projects.     | Not Tested |                       |
| P16-AC02 | Projects combine multiple CSS concepts.       | Not Tested |                       |
| P16-AC03 | Exported code reflects the project.           | Not Tested |                       |
| P16-AC04 | Recipes include explanations and limitations. | Not Tested |                       |
| P16-AC05 | Saved projects can be restored.               | Not Tested |                       |

## Phase 17: Learning Intelligence and Personalization

| ID       | Acceptance criterion                             | Status     | Verification evidence |
| -------- | ------------------------------------------------ | ---------- | --------------------- |
| P17-AC01 | Progress persists after refresh.                 | Not Tested |                       |
| P17-AC02 | Saved experiments can be restored.               | Not Tested |                       |
| P17-AC03 | Relationship nodes navigate to relevant lessons. | Not Tested |                       |
| P17-AC04 | History replay reflects recorded changes.        | Not Tested |                       |
| P17-AC05 | Local data export and import are validated.      | Not Tested |                       |

## Phase 18: Accessibility, Performance and Quality Hardening

| ID       | Acceptance criterion                                        | Status     | Verification evidence |
| -------- | ----------------------------------------------------------- | ---------- | --------------------- |
| P18-AC01 | Agreed performance targets are measured.                    | Not Tested |                       |
| P18-AC02 | Critical accessibility issues are resolved.                 | Not Tested |                       |
| P18-AC03 | Supported browser tests pass or limitations are documented. | Not Tested |                       |
| P18-AC04 | Security isolation tests pass.                              | Not Tested |                       |
| P18-AC05 | Critical user journeys pass end-to-end tests.               | Not Tested |                       |

## Phase 19: Complete CSS Coverage Audit

| ID       | Acceptance criterion                                             | Status     | Verification evidence |
| -------- | ---------------------------------------------------------------- | ---------- | --------------------- |
| P19-AC01 | Every feature in the defined registry has a recorded status.     | Not Tested |                       |
| P19-AC02 | All in-scope stable features have verified learning experiences. | Not Tested |                       |
| P19-AC03 | Experimental and deprecated features are clearly categorized.    | Not Tested |                       |
| P19-AC04 | Exclusions are explicitly documented.                            | Not Tested |                       |
| P19-AC05 | Coverage claims are supported by registry evidence.              | Not Tested |                       |

## Phase 20: Production Release

| ID       | Acceptance criterion                         | Status     | Verification evidence |
| -------- | -------------------------------------------- | ---------- | --------------------- |
| P20-AC01 | Production build succeeds.                   | Not Tested |                       |
| P20-AC02 | Critical learning journeys are verified.     | Not Tested |                       |
| P20-AC03 | No unresolved critical defects remain.       | Not Tested |                       |
| P20-AC04 | Deployment instructions are complete.        | Not Tested |                       |
| P20-AC05 | Documentation matches actual implementation. | Not Tested |                       |
| P20-AC06 | Final user approval is obtained.             | Not Tested |                       |
