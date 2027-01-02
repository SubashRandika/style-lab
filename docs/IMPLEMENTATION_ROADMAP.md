# Implementation roadmap

Status: approved 2026-12-26. Section 19 of `MASTER_BRIEF.md` defines the 21 phases and stays in force. This document records only what changes, then plans the next phase. Criteria are tracked in `ACCEPTANCE_CRITERIA.md`.

## Changes to the phases

| Phase  | Change                                                                                                       | Reason                                               |
| ------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| 1      | Adds CI, exact versions and the JavaScript budget check                                                      | Cheapest to add at the start                         |
| 3      | Adds the registry generator and prerequisite rules                                                           | Later phases read them                               |
| 4      | Adds saving and restoring experiments, "why nothing happened" messages, and isolation tests in three engines | Needed by later phases                               |
| 5      | Adds the overlay core, a two-preview comparison and a "How to read a CSS rule" primer                        | Phases 6 and 7 reuse them; beginners need the primer |
| R      | A redesign in three stages, between 10 and 11. Its plan is `docs/superpowers/plans/2026-12-30-redesign.md`   | The owner found the look generic                     |
| 9, 10  | Extend the Phase 5 comparison and overlays rather than starting new ones                                     | Avoids building twice                                |
| 13, 14 | Each module is its own review gate, delivered by tier                                                        | The largest block of work                            |
| 15     | Extends the Phase 3 rules                                                                                    | Avoids two rule systems                              |
| 17     | Keeps export, import, replay, map and recommendations; basic saving has moved to 4                           | See D-13                                             |

## Order

```text
1 Foundation > 2 Shell > 3 Registry > 4 Preview engine > 5 Box model > 6 Flexbox > 7 Grid   MVP
                                                             |
             8 Components, 9 Compare, 10 X-Ray, 11 Responsive, 12 Motion      Studios
                                                             |
                 13, 14 Curriculum > 15 Detective, 16 Build, 17 Personal > 18 to 20 Release
```

Phase 4 carries the most technical risk. If the preview engine cannot meet its isolation and alignment criteria in all three engines, later phases should wait.

---

# PHASE 1: IMPLEMENTATION PLAN

Delivered and pushed 2026-12-26. Kept as the record of what was agreed.

**Phase objective:** A working project with the design system in place, so every later screen is assembled from finished, accessible parts.

**Current application state:** Documentation and one design mockup. No application code. The folder is not a Git repository.

**Planned functionality:**

- Next.js, TypeScript strict, Tailwind, ESLint and Prettier with exact versions.
- Colour, type, space and motion tokens; dark, light and system themes, with no flash of the wrong theme on load.
- Controls: button, icon button, text field, number field, select, slider, segmented control, switch, tabs, tooltip, dialog, accordion, resizable panels.
- Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:coverage`, `test:e2e`.
- CI workflow file and JavaScript budget check.

**Planned UI/UX changes:** One screen, `/design-system`, showing every token and every control in each state (default, hover, focus, disabled, invalid), with a theme switch and short usage notes. `/` redirects there until Phase 2.

**Technical approach:** React Aria Components styled with token classes. Pages render on the server and only interactive parts ship JavaScript. Fonts are hosted by the app. Controls are thin: styling and defaults, no second API on top of the library.

**Existing components reused:** None yet. Tokens and layout come from the approved mockup.

**Expected files:** Project configuration, `src/app`, `src/components`, `src/styles`, `tests`, `scripts`, `.github/workflows`. The mockup stays in `docs`.

**Dependencies:** Versions listed in `ARCHITECTURE.md`. In Phase 0 they were installed, built, type-checked, linted and tested together in a throwaway project on this computer (that run used ESLint 9; ESLint 10 was then checked separately). Prettier and Playwright were not part of that run.

**Risks:** The ESLint overrides (K-03). WebKit is unavailable locally (K-01). Control styling could drift from the mockup, so it is reviewed side by side.

**Testing plan:** Keyboard and naming tests for each control. Theme test including reload. axe on the showcase in both themes. Overflow check at 320, 768 and 1440 px. A test that recalculates token contrast.

**Acceptance criteria:** P1-AC01 to P1-AC06.

**Expected final outcome:** `npm run dev` opens a showcase that looks like the mockup and works by keyboard in both themes.

**UI review instructions:** Run `npm install` and `npm run dev`, then open `http://localhost:3000`. Switch themes and reload. Put the mouse aside and use every control with Tab, arrow keys, Enter and Escape. Narrow the window to phone width.

---

# PHASE 2: IMPLEMENTATION PLAN

Approved and delivered 2026-12-26. Differences from the plan:

- The welcome screen asks for a learning mode only. Choosing a starting topic needs more than one lesson, so it waits for Phase 6.
- Search is a plain scan of about 40 entries. MiniSearch is not needed until the registry joins in Phase 3.
- The segmented control, button and dialog now use native elements instead of React Aria (D-19).

**Phase objective:** A shell that every later screen lives in, usable on desktop, tablet and phone.

**Current application state:** One screen, `/design-system`, with 13 shared controls and themes. No navigation, no lessons.

**Planned functionality:**

- Top bar with Learn, Lab, Studios and Practice, plus search, learning mode, theme and settings. A bottom bar on phones.
- `/welcome`: choose a mode and a starting topic, or skip. Shown once and reachable again from Settings.
- `/`: continue the last visited lesson, then topics to explore. New visitors are pointed to the welcome screen.
- Curriculum sidebar with all 24 modules. It collapses on desktop and becomes a drawer on smaller screens.
- `/lab`, `/studios` and `/practice`: one overview each, saying what is coming. Items that do not exist yet are text labelled "Planned", never links.
- `/learn/flexbox/justify-content`: the workspace layout with real lesson text. Where the live preview will be, it says that the preview arrives in Phase 4.
- Search (Ctrl or Cmd K) over screens, modules and the sample lesson. CSS properties join in Phase 3.
- `/settings` for theme, mode, resetting the layout and deleting local data. `/help` for keyboard shortcuts.
- Not found, error and no-results states.

**Planned UI/UX changes:** The start page becomes the learning home. The design-system page stays, linked from Settings. The workspace follows the approved mockup.

**Technical approach:** Next.js layouts; the shell is rendered on the server and only interactive parts ship JavaScript. One Zustand store holds mode, panel sizes, last lesson and whether welcome was seen, saved in `localStorage` with a version number. Theme keeps its existing storage. Learning mode decides which panels show; switching never discards state. The module list is one typed file that the Phase 3 registry will extend. Search is a plain filter for now; MiniSearch comes with the registry.

**Existing components reused:** All shared controls; `SplitPanels` gains a second side and a bottom panel, and remembers its sizes.

**Expected files:** Routes in `src/app`, shell in `src/components/layout`, `src/features/{welcome,home,curriculum,workspace,search,settings}`, `src/stores/preferences.ts`, `src/content/modules.ts`.

**Dependencies:** Zustand 5.1.1. Nothing else.

**Risks:** Saved preferences are unknown while the page is rendered on the server, so panels could jump on load. The JavaScript budget is tight (K-05); search and dialogs will load on demand. A shell without lessons can feel empty, so labels must say plainly what works.

**Testing plan:** Unit tests for the store, including damaged and outdated saved data, and for search matching. Browser tests for navigation, collapsing, reload, mode switching, search by keyboard, 320 to 1440 px, and a check that every link leads to a real page. axe on every screen in both themes.

**Acceptance criteria:** P2-AC01 to P2-AC06, plus P2-AC07: search opens, filters and navigates by keyboard alone.

**Expected final outcome:** You can move through the whole app shell on any screen size and always tell what works today.

**UI review instructions:** Run `npm run dev` and open `http://localhost:3000`. Go through the welcome screen, open the sample lesson, switch modes, collapse and resize panels, then reload. Press Ctrl K and search for "flex". Repeat at phone width.

---

# PHASE 3: IMPLEMENTATION PLAN

Approved and delivered 2026-12-26, with facts pages for all 936 features. Differences from the plan:

- **Not done in this phase:** comparing ten properties with their published specifications. Done at the end of Phase 4.
- The count of stable features stays at 608, not the 612 measured while planning: deprecated and vendor-specific features are left out (D-22).
- The generator writes one file, one feature per line, instead of one file per kind.
- 31 stable features have no syntax in the sources, not 39.
- Filters use the browser's own select, to keep `/learn` within its JavaScript budget (D-25).

**Objective:** Give StyleLab accurate CSS facts, and a curriculum anyone can search that shows honestly what exists and what does not.

**Current state:** 24 modules are listed by title. One sample lesson exists, with hand-typed facts. Search covers about 40 entries. The coverage tracker is written by hand.

**Measured before planning** (scratch build with the pinned packages):

- The registry has 936 features: 675 properties, 159 selectors, 25 at-rules, 77 types and functions. 612 are stable in all major browsers; the tracker says 608, so the counting rule must be settled.
- Syntax is known for 439 of the 440 stable properties, and the initial value for 435. Among stable selectors, at-rules and types, 39 have no syntax in the source.
- All facts together are 36 KB compressed. Names for search are about 7 KB.

**Planned functionality:**

- A generator script that merges the three data packages into one checked file per kind. The result is committed, so a package update shows up as a reviewable change.
- Schemas (Zod) for facts, lessons, example components and prerequisite rules. A wrong or missing reference fails the build.
- Every feature assigned to exactly one module, by rules for each specification plus a short list of exceptions.
- A curriculum explorer at `/learn`, with filters for module, kind, progress and browser support.
- A page for each module, and a facts page for each feature: syntax, initial value, inheritance, browser support, link to the specification, and "No lesson yet" where that is true.
- The `justify-content` lesson rebuilt from the registry, with its prerequisites ("needs a flex, grid or multi-column container") and links to related features.
- Search over all features, modules and screens, tolerant of small typing mistakes, plus problem phrases such as "center a div".
- `CSS_COVERAGE_TRACKER.md` generated from the registry and lessons.

**UI/UX changes:** `/learn` becomes the explorer; home keeps "continue" and the module list, whose modules now open. Filters are kept in the address, so a view can be shared. Progress and browser support are separate labels, always with text.

**Technical approach:** The data packages are development dependencies and never reach the browser. Pages are built ahead of time from the generated files. The explorer sends only names, modules and statuses. The search index loads when search first opens.

**Dependencies to add:** `@webref/css` 8.8.4, `@mdn/browser-compat-data` 8.1.14, `web-features` 3.51.0 and `zod` 4.6.7 (development only), `minisearch` 7.3.0. Licences: MIT, CC0, Apache-2.0.

**Risks:**

| Risk                                            | Response                                                                                      |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Rules put a feature in the wrong module         | Review the list of assignments per module; an unassigned feature fails the build              |
| The sources disagree or lack a fact             | Show "Not listed in our sources"; never fill a gap by hand. Report the gaps in the tracker    |
| 936 plain pages make the app look more finished | Every page without a lesson says so at the top; coverage counts lessons, not pages            |
| About 960 more pages slow the build             | Measure it. If the build passes two minutes, build facts pages for stable features only first |
| Long lists are slow or hard to use on a phone   | Group by module, show one module at a time on small screens, measure with all 936             |

**Not in this phase:** live preview, controls that change CSS, checking prerequisites against a real page (Phase 4), and new lessons.

**Testing plan:** Unit tests for the merge, the schemas (including deliberately broken records), module assignment and search ranking. A CI check that regenerating changes nothing. Facts for ten well-known properties compared with their specifications by hand. In Chromium, Firefox and WebKit: filters, keyboard use, shared addresses, a sample of facts pages, accessibility in both themes, and five widths.

**Acceptance criteria:** P3-AC01 to P3-AC05, plus three additions: P3-AC06 every feature belongs to exactly one module; P3-AC07 regenerating the registry from the pinned packages changes nothing; P3-AC08 a feature without a lesson says so on its page, in the explorer and in search.

**Expected outcome:** Search for any CSS property and see correct facts, where it belongs in the curriculum, and whether a lesson exists yet.

**UI review instructions:** Open `/learn`; filter to Flexbox; open `flex-wrap` and read its facts; search "justfy" and "center a div"; filter to features with a lesson and see exactly one.

---

# PHASE 4: IMPLEMENTATION PLAN

Approved 2026-12-27.

**Objective:** The first working Property Lab: change a real style, watch the browser respond, and find out why.

**Current state:** The workspace shows lesson text, facts and read-only code. Where the preview belongs, it says that it is not built yet. The isolation method was prototyped in Phase 0 in Chromium and Firefox, never in WebKit.

**Planned functionality:**

- A live preview of real HTML and CSS, isolated from the app.
- Eight experiments: background colour, width, height, padding, margin, border radius, display and justify content. The `justify-content` lesson becomes live.
- Controls suited to each value: choices, slider with exact number and unit, colour, and four sides. Every property also takes a typed value.
- "What happened": a sentence about the change, using numbers measured in the preview.
- "Why nothing happened": invalid value, not supported in this browser, missing container, no free space, or overridden by another rule. A fix is offered, never applied by itself.
- Undo, redo, reset, and copying the code.
- Code editing in CSS and HTML, plus a Computed tab for the selected element. Elements can be selected by clicking or from a list.
- Work is kept automatically on this device. A named copy can be saved, reopened, renamed and deleted.

**UI/UX changes:** The preview takes the centre of the workspace, controls sit in the inspector, and code sits below. On a phone the preview stays in view while the controls scroll. `/lab` lists the eight experiments and saved work; everything else there stays labelled "Planned". `/lab/[property]` opens an experiment without the lesson text.

**Technical approach, in this order:**

1. **Isolation first.** Build the frame, its security headers, the sanitiser and the click guard, then run every attack from Phase 0 as a permanent test in Chromium, Firefox and WebKit. If one cannot be stopped, work ends there and the owner decides.
2. **Experiment engine.** The CSS text is the only record of the styles. A control changes one declaration inside it and leaves the rest untouched, so controls and code cannot disagree. No React in the engine.
3. **Workspace.** Controls, measured explanations, code and saving, built on the Phase 3 lesson files and rules.
4. **Code editor.** Monaco with its HTML and CSS parts only, loaded when the learner chooses to edit. A plain text area on phones (D-08).

**Existing parts reused:** Workspace panels, tabs, slider, number field, select, dialog, lesson and rule formats, facts, preferences.

**Expected files:** `public/preview`, `src/engines/{css,preview,history}`, `src/stores/experiment.ts`, `src/features/{workspace,property-lab}`, `src/app/(pages)/lab/[property]`, scenes for the new experiments, headers in `next.config.ts`.

**Dependencies to add:** `monaco-editor` 0.58.0 (MIT) and `idb` 8.0.4 (ISC).

**Risks:**

| Risk                                                        | Response                                                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| WebKit behaves differently, and it runs only in CI          | Test it in step 1, before anything depends on it. This needs pushes during the phase               |
| The lesson page uses 223 KB of its 260 KB JavaScript budget | Measure removing React Aria's unused languages first (K-05). The editor and saving load separately |
| Changing one declaration damages code the learner wrote     | Unit tests with comments, nested rules, repeated properties and broken CSS; undo always works      |
| An explanation disagrees with what is on screen             | Sentences are built from the measurement, and browser tests compare the two                        |
| Monaco needs exceptions in the app's security rules         | The preview has its own, stricter rules. Any exception is written down                             |

**Not in this phase:** X-Ray overlays and comparison (Phase 5), complete Flexbox lessons (Phase 6), device sizes (Phase 11), a visible history list, export and import (Phase 17), and the other properties.

**Testing plan:** Unit tests for declaration editing, validation, undo and saved-data checks. Browser tests in all three engines for isolation with real clicks, each control, each "why nothing happened" case, keyboard use, saving across a reload, phone layout and accessibility. Measure the time from a control change to the updated preview against the 100 ms target. Trigger the error screen (K-08). Compare ten properties with their published specifications (K-10).

**Acceptance criteria:** P4-AC01 to P4-AC10, plus one addition: P4-AC11, controls, code and preview always agree, whichever one was changed.

**Expected outcome:** Open `justify-content`, change it by control or by code, see the real result with measured numbers, break it, and be told why. Come back tomorrow and it is still there.

**UI review instructions:** Open the `justify-content` lesson. Change the value, then edit the CSS by hand. Set `display` to `block` and read the explanation. Type a wrong value. Undo, reload, save a copy and reopen it from `/lab`. Repeat at phone width.

**Delivered 2026-12-27.** What differs from the plan:

- The bridge and frame are in `src/engines/preview` and `src/app/preview`, not `public/preview`, so that types and lint cover them.
- `react-resizable-panels` was replaced by our own splitter to stay within the JavaScript budget (D-31).
- Editing works in every mode after choosing "Edit" (D-35).
- "Not supported in this browser" is not separate from "not a valid value". The message says that this browser does not accept it.
- Ten properties were compared with their published specifications: syntax, initial value, inheritance, what they apply to and computed value. 48 of 50 facts are the same; `display` and `position` list extra values from newer drafts (K-10). The data package is itself made from these specifications, so this shows that nothing was lost on the way, not that the specifications are right.

---

# PHASE 5: IMPLEMENTATION PLAN

Approved and delivered 2026-12-27. Kept as the record of what was agreed.

**Objective:** The first complete learning module. A learner can see every layer of a box, change it, and explain its size.

**Current state:** The lab has experiments for width, height, padding and margin, with measured explanations. The preview draws only a dashed outline. There is one lesson (`justify-content`), and no overlay, comparison, prediction or practice task.

**Planned functionality:**

- **Lessons, Full (11):** the box and its layers; width and height; padding; margin; box sizing; minimum and maximum sizes; aspect ratio; intrinsic sizing (`min-content`, `max-content`, `fit-content`); percentage sizing; margin collapsing; logical sizes and spacing.
- **Lessons, Compact (2):** `margin-trim` and `interpolate-size`, labelled as limited support.
- **Reference notes (9):** six `-webkit-` properties, `size`, `min-size` and `max-size`: what to use instead. Together this covers all 47 features of the module.
- **X-Ray:** content, padding, border and margin drawn on the real page, with sizes; declared against rendered size.
- **Size calculation:** the sum behind the rendered size, for `content-box` and `border-box`.
- **Comparison:** two previews, same page and width, different CSS, with a measured list of what differs.
- **Predict before reveal:** optional, on by default in Explorer mode only.
- **Practice:** one task in each Full lesson, checked by measuring the result.
- **Primer:** "How to read a CSS rule", one short page.
- **Scenes:** product card, form field, button row, article, image card.

**Technical approach, in this order:**

1. Overlay core in the preview frame (D-03), then the box X-Ray, tested in three engines before anything depends on it.
2. Experiments and lessons get their own names, because several lessons are not about one property. Work saved in Phase 4 must still open.
3. **Box sizing as the pattern lesson**, with all ten sections. The owner reviews it before the others are written.
4. Comparison, prediction and practice, loaded only when used.
5. The remaining lessons, scenes, primer and reference notes.

**Acceptance criteria:** P5-AC01 to P5-AC07, plus three additions: P5-AC08 the X-Ray has a text equivalent and does not rely on colour; P5-AC09 both previews of a comparison run under equal conditions and can be changed separately; P5-AC10 every feature of the module has a lesson or a reference note.

**Not in this phase:** full border lessons (Phase 13), the Comparison Arena (Phase 9), positioning, stacking and other X-Rays (Phases 6, 7 and 10), export and import (Phase 17).

---

# PHASE 6: IMPLEMENTATION PLAN

Approved 2026-12-27.

**Objective:** A complete Flexbox laboratory. A learner can see both axes and the free space, and find out why each item has the size it has.

**Current state:** 25 features: 16 stable, 8 old `box-*` ones, and `flex-line-count`, which only Chrome and Edge have. One unfinished lesson, `justify-content`. The X-Ray draws boxes only.

**Planned functionality:**

- **Lessons, Full (14), in this order:** flex containers and items (nested ones too); `flex-direction`; `justify-content`; aligning across the line (`align-items`, `align-self`); `gap`; wrapping (`flex-wrap`, `flex-flow`); aligning the lines (`align-content`, `place-content`); `flex-grow`; `flex-shrink`; `flex-basis`; the `flex` shorthand; items that refuse to shrink; auto margins; `order`.
- **Lesson, Compact (1):** `flex-line-count`, labelled as limited support.
- **Short notes (8):** the old `box-*` properties.
- **Flexbox X-Ray:** both axes with their direction, lines, gaps, free space, alignment edges, and how much each item grew or shrank. A table repeats it.
- **Real examples:** navigation bar, toolbar, card row, form row, media object.
- **Common problems,** also findable through search: centring, an item that won't shrink, a stretched last row, buttons at different heights.
- **Welcome** also asks where to start: box model or Flexbox.

**Technical approach, in this order:**

1. Speed: less work in the inspector for each change, because the overlay adds more (K-17).
2. The Flexbox X-Ray, tested in three engines. Browsers do not report how much an item grew, so the preview turns growing and shrinking off for a moment and measures the difference. Measured edges are solid; axis arrows explain, and have a line style of their own.
3. **`flex-grow` as the pattern lesson**, with the new X-Ray. The owner reviews it before the others are written.
4. The remaining lessons, examples and notes, with a test for each claim.
5. The choice on the welcome screen, documents, all checks and the completion report.

**Acceptance criteria:** P6-AC01 to P6-AC06, plus four additions: P6-AC07 the X-Ray has a text equivalent and does not rely on colour; P6-AC08 growth and shrinkage amounts are measured, never calculated by us; P6-AC09 every Flexbox feature has a lesson or a note; P6-AC10 95% of changes appear within 100 ms on a processor slowed four times.

**Not in this phase:** Grid (Phase 7), a full comparison of Flexbox and Grid (Phase 9), the relationship map, export and import (Phase 17).

---

# PHASE 7: IMPLEMENTATION PLAN

Approved 2026-12-27.

**Objective:** A visual CSS Grid laboratory. A learner can see lines, tracks, areas and automatic placement, and find out why an item landed where it did. It also completes the first usable MVP.

**Current state:** 21 features: 20 stable, and `fit-tolerance`, which is experimental. No lessons. Controls cannot edit a list of tracks or a map of areas.

**Planned functionality:**

- **Lessons, Full (15), in this order:** grid containers and items (nested ones too); columns and rows; the `fr` unit; `repeat()` and `minmax()`; `auto-fit` and `auto-fill`; tracks sized by their content (`fit-content()`, and why `1fr` can overflow); placing items by line; named lines; named areas; implicit rows and columns; automatic placement; aligning items in their cells; gaps and aligning the whole grid; the shorthands; subgrid.
- **Short note (1):** `fit-tolerance`, because only Safari has released the layout it belongs to.
- **Grid X-Ray:** numbered and named lines, tracks and their sizes, cells, areas, gaps, explicit and implicit parts, automatically placed items, and a subgrid's link to its parent. A table repeats it.
- **Track editor** and **areas editor,** both complete without dragging.
- **Preview width control,** for responsive examples.
- **Real examples:** dashboard, product grid, responsive gallery, page layout, form with aligned labels.
- **Common problems,** also findable through search: a grid that overflows, equal columns that are not equal, `auto-fit` that seems to do nothing, unexpected extra rows.
- **Welcome** also offers Grid.

**Technical approach, in this order:**

1. The Grid X-Ray, tested in three engines before lessons depend on it.
2. The track editor and the preview width control.
3. **"Columns and rows" as the pattern lesson.** The owner reviews it before the others are written.
4. The areas editor, then the other lessons and examples, with a test for each claim.
5. The welcome screen, documents, a full check of the MVP, CI and the completion report.

**Limits:** no new packages. The preview script may grow to 20 KB, checked in CI; its first limit of 15 KB did not count overlays. Both editors load only when used.

**Acceptance criteria:** P7-AC01 to P7-AC06, plus five additions: P7-AC07 the X-Ray has a text version and does not rely on colour; P7-AC08 both editors can be used fully without dragging; P7-AC09 every Grid feature has a lesson or a note; P7-AC10 changes appear no slower than in Phase 6, measured in turn; P7-AC11 the MVP path works from start to finish in three engines.

**Not in this phase:** a full comparison of Flexbox and Grid (Phase 9), device presets (Phase 11), export and import (Phase 17), putting the app online.

---

# PHASE 8: IMPLEMENTATION PLAN

Approved 2026-12-28, together with what the three modes do in the Studio.

**Objective:** A library of real interface parts. A learner opens one, selects any element, sees the CSS that matters for it, changes it, and goes on to the Property Lab without losing anything.

**Current state:** Saving, comparing, the X-Ray, undo and 60 property controls exist. Every experiment has one fixed element that changes.

**Planned functionality:**

- **22 components in 6 categories.** Navigation: navigation bar, sidebar, breadcrumbs, tabs. E-commerce: product card, product gallery, shopping cart. SaaS: KPI cards, data table, filter panel, settings page. Forms: login, sign-up with validation, search field. Marketing: hero, pricing table, testimonials, footer. Application: dialog, accordion, chat, Kanban board.
- **Finding them:** categories, a search field, and the main search.
- **Selecting:** a click in the preview or a choice in the list of elements. A switch lets a click use the component instead.
- **Relevant properties** for the selected element, from what the browser reports, each group with its reason, each property with a link to its lesson or facts.
- **Changes** go into the element's own rule, and the Studio says how many elements that rule applies to.
- **Reset** of one rule or of the whole component. **Saving** as in the lab.
- **Property Lab in both directions,** keeping the component, the element and the work.
- **Modes:** Explorer shows the few most useful properties, Experimenter all relevant ones, Engineer also the rules that apply and the computed styles.
- **Six new controls:** `font-size`, `font-weight`, `line-height`, `text-align`, `border-color`, `box-shadow`.

**Technical approach:** K-19 first. Then the choice of the rule and the element, the components, the Studio, and the links. Components use HTML and CSS only, because a preview runs no scripts, and say what the real one would need. No new packages.

**Acceptance criteria:** P8-AC01 to P8-AC05, plus four additions: P8-AC06 at least 20 components and some in every category; P8-AC07 everything works with the keyboard alone; P8-AC08 a reset brings back the exact original and saved work survives a reload; P8-AC09 K-19 is improved and changes appear no slower than in Phase 7.

**Not in this phase:** components of your own, export and import (Phase 17), device presets (Phase 11).

---

# PHASE 9: IMPLEMENTATION PLAN

Approved 2026-12-28, together with three comparisons that the brief does not name.

**Objective:** Two approaches side by side under equal conditions. A learner sees what the browser does differently and when each one suits. No approach wins in general.

**Current state:** The workspace can show two versions of one experiment. Only one of them can be changed at a time, and only the first is kept.

**Planned functionality:**

- **14 comparisons with the same HTML on both sides:** `auto-fit` or `auto-fill`, `contain` or `cover`, `content-box` or `border-box`, relative or absolute, fixed or sticky, `margin` or `gap`, transition or animation, physical or logical, Flexbox or Grid, `em` or `rem`, media or container query. Added: `fr` or %, breakpoints or `clamp()`, and a product card with Flexbox or with Grid.
- **"Change both":** one change on both sides, one undo for both, and a sentence before the change when it fits only one side.
- **What differs:** marked in both previews and listed with measured numbers.
- **Code side by side,** with the differing lines marked, and copy and reset for each side.
- **Why they differ,** and when to choose A or B.
- **Five widths:** at which of them the two sides differ.
- **Together:** both scroll together, and "Play again" starts both at once. Nothing starts again by itself, and less motion is respected.
- **Own comparisons:** work from the Property Lab or the Studio beside its original. Both sides are saved, also as a named copy.
- **Modes:** Explorer shows the previews, what differs and when to choose. Experimenter adds controls, code and widths. Engineer adds every computed difference and the rules.

**Technical approach:** the workspace and its stores stay the only ones; the Arena adds a second place to write to. The browser measures every element, and an engine without React compares the two results. No new packages. The preview script stays below 20 KB and workspace pages below 260 KB.

**Acceptance criteria:** P9-AC01 to P9-AC05, plus five additions: P9-AC06 all 11 comparisons of the brief are there, and every kind has at least one; P9-AC07 every comparison says when each side suits and names no general winner; P9-AC08 everything works with the keyboard alone, and differences do not rely on colour; P9-AC09 both sides survive a reload, and older saved work still opens; P9-AC10 changes outside the Arena are no slower than in Phase 8.

**Not in this phase:** more than two sides, device presets (Phase 11), an animation timeline (Phase 12), sharing or exporting a comparison (Phase 17).

---

# PHASE 10: IMPLEMENTATION PLAN

Approved 2026-12-28, together with a second preview script of at most 12 KB and four controls that the brief does not name.

**Objective:** Show what a page hides: what an element is positioned against, why one covers another, which CSS rule wins, what is cut off, and which responsive conditions apply.

**Current state:** The X-Ray draws boxes, flex containers and grids. The preview script uses 18.6 of its 20 KB.

**Planned functionality:**

- **Position:** the box an element is positioned against, the distances, and where it would be without its position.
- **Stacking:** every stacking context as a tree, why it exists, the order of painting, the top layer, and why one thing lies over another.
- **Cascade:** every declaration of a property for an element, which one wins and why. Also for inherited values.
- **Overflow:** what sticks out, what is cut off, and what scrolls.
- **Responsive:** which conditions apply now, containers and their sizes, and the next width at which something changes.
- **Stacking in 3D (optional):** an illustration, loaded only when it is opened, with CSS only.
- **Gallery** at `/studios/x-ray` with at least one example for each of the eight views.
- **Parts of a drawing** can be turned off, and stay off on this device.
- **Measured or worked out:** a label on every fact.
- **Controls** for `z-index`, `isolation`, `overflow` and `opacity`.
- **Modes:** Explorer shows the drawing and a short explanation, Experimenter adds full tables, Engineer every rule and condition.

**Technical approach:** the new views are a second script for the preview, handed over by the app when a view needs it. The policy of the frame allows exactly that file by its hash. Which rule wins and what is a stacking context follow from the CSS, and are compared with what the browser does. No new packages. The first script stays below 20 KB, the second below 12 KB and workspace pages below 260 KB.

**Acceptance criteria:** P10-AC01 to P10-AC05, plus five additions: P10-AC06 `z-index` is never shown as one global depth, not even in 3D; P10-AC07 every view has at least one gallery example and works in lessons, the Lab, the Studio and the Arena; P10-AC08 everything works with the keyboard alone, does not rely on colour, and the 3D view respects reduced motion; P10-AC09 learner code cannot use the second script, and all isolation tests still pass; P10-AC10 with the new views closed, changes are no slower than in Phase 9.

**Not in this phase:** device presets (Phase 11), lessons about positioning, stacking and the cascade (Phase 13), automatic fault finding (Phase 15), a view for transforms.

---

# PHASE 11: IMPLEMENTATION PLAN

Approved 2026-12-31.

**Objective:** Learners change the space, the content and the preferences of a page and see which conditions apply.

**Planned functionality:**

- **Page size:** width and height, five presets, upright or turned.
- **Queries:** the size in a media or container query can be changed, and each says whether it applies.
- **Nine pages** about media and container queries, wrapping, fluid type and space, viewport and container units, images and preferences. Every component of the Studio opens here too.
- **Content tests:** length of text, language, number of entries, images, direction, writing mode and text size.
- **Preferences:** dark or light colours and less movement, always marked as simulated.

**Technical approach:** the Studio's workspace and the isolated preview. The browser answers every query about size. No new packages, and no limit raised.

**Acceptance criteria:** P11-AC01 to P11-AC05.

**Not in this phase:** lessons about responsive design (Phase 14), animation controls (Phase 12), more than one page beside another.

---

# PHASE 12: IMPLEMENTATION PLAN

Approved 2026-12-31.

**Objective:** Learners build and change movement, and understand its times, its steps and its curve.

**Planned functionality:**

- **Timeline:** play, pause, any moment, five speeds, loop, and every movement of the page on one line of time.
- **Settings:** every part of a transition and of an animation, and adding or removing one.
- **Steps:** move, add, change and remove the steps of `@keyframes`.
- **Curve:** a drawing with handles, numbers for each, `steps()` and points of your own.
- **Transforms:** `translate`, `rotate`, `scale` and the functions of `transform`, with their origin and perspective.
- **Ten examples:** button, card, dropdown, dialog, toast, sidebar, page change, loading, skeleton and scrolling.

**Technical approach:** the Studio's workspace and the isolated preview. The browser runs, holds and reports every movement. No new packages, and no limit raised.

**Acceptance criteria:** P12-AC01 to P12-AC05, plus two additions: P12-AC06 everything works with the keyboard alone; P12-AC07 the isolation tests still pass and no size limit is raised.

**Not in this phase:** a 3D view of transforms (optional in the brief), lessons about motion (Phase 14), saving to a file (Phase 17).

---

# PHASE 13: IMPLEMENTATION PLAN

Approved 2027-01-02, as ten parts in the order of the curriculum: 01 Fundamentals, 02 Selectors, 03 Cascade, 04 Colours, 05 Units, 07 Typography, 08 Backgrounds, 09 Borders, 10 Display and flow, 11 Positioning. Each part has its own short plan, branch, pull request and review.

## Part 13.1: Fundamentals

**Objective:** A beginner understands how a rule is written and read, and why a line of CSS can do nothing.

**Planned functionality:** seven lessons, all Full except the last, which is Compact.

1. Rules and declarations, with comments
2. When the browser does not understand you. The pattern: the owner reviews it before the others are written
3. Where CSS lives: external, internal and inline, with `@import` and `@charset`
4. Styles the browser brings along
5. Resets and normalising
6. From the code to the screen: specified, computed, used and actual values
7. The browser's own copy of your CSS

`@namespace` is taught in part 13.2, next to the selector that needs it. "Start with the first lesson" will open "Rules and declarations". The page "How to read a CSS rule" stays.

**Technical approach:** the lesson format, workspace and isolated preview that exist. The preview reports each rule as the browser keeps it. No new packages, and no limit raised. The preview loads nothing, so `@import` and external files are explained and not shown live.

**Acceptance criteria:** P13-AC01 to P13-AC08 for this module, plus three additions: P13-AC09 the list of what the browser kept works with the keyboard and does not rely on colour; P13-AC10 what the browser cannot show is labelled as explained; P13-AC11 no size limit is raised, and the isolation tests pass unchanged.

**Not in this part:** selectors, specificity and layers (13.2 and 13.3), automatic fault finding (Phase 15).

**Built as planned,** with two additions: a table that follows a width through its four stages, and a section for code that the preview does not run.

## Part 13.2: Selectors

Approved 2027-01-02.

**Objective:** A learner understands how a rule picks its elements, and sees which ones the browser picked.

**Planned functionality:** nineteen lessons, all Full except the last four, which are Compact.

1. Type, class, ID and everything
2. Lists and combined selectors
3. Attributes
4. Inside, and directly inside. The pattern: the owner reviews it before the others are written
5. Siblings
6. First, last and only
7. Counting, with the four `:nth-` selectors
8. Leaving elements out: `:not()` and `:empty`
9. Grouping: `:is()` and `:where()`
10. Looking inside: `:has()`
11. Nesting
12. Added boxes: `::before` and `::after`
13. First letter and first line
14. List markers
15. Which selector is stronger
16. Root and scope
17. Behind a popover: `::backdrop`
18. Marked text: `::selection`, `::highlight()`, `::target-text`, `::spelling-error`, `::grammar-error`
19. Namespaces, with `@namespace`

Notes, and no lessons, for `:heading`, `:heading()`, `::search-text` and the five `-moz-` selectors.

**Technical approach:** first make room on the fullest pages. Then a panel with every element and which ones are picked, a control for the selector, and lesson 4. The browser says what is picked. No new packages, and no limit raised. `::highlight()` needs a script and `::target-text` a special link, so they are explained and not shown live.

**Acceptance criteria:** P13-AC01 to P13-AC08 for this module, plus P13-AC12 to P13-AC15.

**Not in this part:** `@scope`, layers and the rest of the cascade (13.3), and states such as `:hover` (Phase 14).
