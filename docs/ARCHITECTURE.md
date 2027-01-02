# Architecture

Status: approved 2026-12-26. Built so far: the app shell, registry and curriculum (Phases 1 to 3), the preview, experiments, explanations and saving (Phase 4), and the box X-Ray, comparison, practice, questions and the box model lessons (Phase 5), the Flexbox X-Ray and lessons (Phase 6), the Grid X-Ray, editors and lessons (Phase 7), the Real-World Studio (Phase 8) and the Comparison Arena (Phase 9).

## Overview

StyleLab is a statically rendered Next.js app with no backend. Everything a learner creates stays in their browser.

```text
 build time                         app page                          preview frame (opaque origin)
 ----------                         --------                          -----------------------------
 web data packages                  lesson content                    learner HTML and CSS
   | generate                          |                                 ^          |
   v                                   v                                 | render   | layout
 registry facts  --------------->  workspace  --> experiment store  ---> bridge     v
 (JSON, never edited by hand)       controls        (one per            |        browser engine
                                    panels           experiment)        |          |
 lesson files (TypeScript) ----->   diagnostics <--- measurements <-----+----------+
                                                                      overlay (shadow root, SVG)
```

The important boundary is the vertical one on the right. Learner content never runs in the app page.

## Data-driven lessons

Facts and teaching are stored separately because they change for different reasons.

- **Facts** (syntax, initial value, inheritance, browser support, Baseline status) are generated from `@webref/css`, `@mdn/browser-compat-data` and `web-features`. Nobody edits them by hand, so updating the packages updates the app.
- **Lessons** (explanations, controls, examples, mistakes) are original writing in typed files that refer to a fact by ID. A missing or misspelled ID fails the build.

### How the pieces fit

| Step                                                       | Where                          | What stops a mistake                                               |
| ---------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------ |
| Merge the data packages, assign each feature to one module | `scripts/registry`             | A feature without a module stops the generator                     |
| Keep the result                                            | `src/registry/data`, committed | CI regenerates it and fails on any difference                      |
| Check every fact                                           | `src/registry/schema.ts`       | The build fails                                                    |
| Join facts, lessons, scenes and phrases                    | `src/content/curriculum.ts`    | A wrong reference, or two lessons for one feature, fails the build |
| Count coverage                                             | `src/content/coverage.ts`      | A test fails if `CSS_COVERAGE_TRACKER.md` is out of date           |

The registry is 648 KB, so only server code and tests load it. Browser code may import its types and `src/registry/labels.ts`. The explorer receives names, modules and statuses only.

After updating a data package, run `npm run registry` and `npm run coverage:update`, then review the difference.

A fact holds what the sources say and nothing else: syntax, initial value, inheritance, what it applies to, first supporting version per browser, Baseline status, and links. A missing value stays missing and is shown as "Not listed in our sources". The exact shape is `factSchema`.

A lesson holds the teaching: its tier, the features it is responsible for, explanation, values, related features and common mistake. It names the experiment it uses. It also lists which of five steps are done, and only a lesson with all five counts as complete. The exact shape is `lessonSchema`. A Full lesson with all five steps must also have every section, or the build fails. CSS in a lesson is checked like an experiment's, and "Show it in the preview" applies it as a step that can be undone.

A question (`predict`) holds a sentence, the CSS to apply and what to compare, such as the height. The app measures before and after, and the difference is the answer. A task (`practice`) holds goals in the same words, and any CSS that reaches them is right. Both use `src/engines/diagnostics/goals.ts`.

A note (`src/content/notes.ts`) is for a feature that has no lesson because there is something better to use. The build fails if a feature has both.

An experiment (`src/content/experiments`) has an id that never changes, because saved work uses it. The id is a property name, or a name of its own together with a title. It names a scene, starting CSS, and the properties that can be changed. Each property has a control, explanations of its values and its prerequisite rules, so a lesson and the Property Lab share them. The exact shapes are in `schema.ts` there. A control is one of:

| Type     | For                            | Phase 4 example                    |
| -------- | ------------------------------ | ---------------------------------- |
| `choice` | A fixed list, each with a note | `justify-content`, `display`       |
| `length` | Slider, number, unit, keywords | `width`, `height`, `border-radius` |
| `sides`  | Four numbers, or one for all   | `padding`, `margin`                |
| `color`  | The browser's colour picker    | `background-color`                 |

A component (`src/content/components`) is HTML and CSS with a category, words to find it by, and the element that is selected first. It becomes experiment data like any other, with every property that has a control. Its work is saved under `component:` and its id, so the Studio and the Property Lab open the same work. The build fails for a component without a rule for its first element or with an open bracket.

An example of the X-Ray (`src/content/examples`) is HTML and CSS with a question, the view that answers it, the answer, and steps to try. It becomes experiment data like a component, and its work is saved under `xray:` and its id. The build fails when a step names an element or a property without a control that does not exist, or when a view has no example.

A comparison (`src/content/comparisons`) is one HTML, CSS that both sides share, and CSS for each side, so the conditions are equal by construction. It also has why the sides differ, when each one suits, what to try, and sometimes how to start a movement. It becomes experiment data too. The build fails when it names a class, a property or a feature that does not exist, or when a kind has no comparison.

Tracks, gradient, transform and easing are added in the phase that first needs them.

This changes the `CSSPropertyDefinition` sketched in section 13.1 of the brief. That version mixed facts with teaching in one hand-written record, which would mean retyping hundreds of facts and letting them go stale. Section 13.1 allows the change ("an initial contract, not a final rigid schema").

A prerequisite rule is data too: a condition on a computed value or on measured space, a sentence, and sometimes a fix. The same rule is shown under "What it depends on" and checked by the diagnostics.

## Experiment engine

One experiment is one store, created by a factory and provided through React context. A single global store would be simpler, but comparing needs two independent experiments on one page. While comparing, the workspace holds two stores, and `store` in the context is the one being changed.

- **Arrangement** (`src/features/workspace/frame.tsx`): title, preview, readout, panel, dock and code, in this order for the keyboard and on small screens. The panel is moved to the left with CSS on wide ones. The Studio renders its "What happened" into the readout with a portal, because it belongs to the property that is open in the panel. The Arena does the same with the control in its dock (`src/features/arena/dock.tsx`). Both show a property with `Changing`, and one control is open at a time, because two for the same value would disagree while somebody types.
- **Steps of a lesson** (`src/features/workspace/lesson`): `parts.ts` collects everything that belongs to a lesson on the server, `steps.ts` decides which steps there are and what is in each, and `lesson-steps.tsx` shows them. A test checks for all 43 lessons that no section is lost or shown twice.
- **State** (`src/stores/experiment.ts`): HTML, CSS, history, the selected element and the last measurement. Learning mode is a preference, not part of the experiment.
- **The CSS text is the only record of the styles** (`src/engines/css/source.ts`). A control finds its declaration in the text and changes only that, so comments and formatting survive and nothing can disagree. While a bracket or quote is open, controls are off, because there is no safe place to write.
- **What the browser kept** (`src/engines/css/kept.ts`, `lesson/kept.tsx`): in a lesson with `language: 'kept'` the frame reports the values that each rule has in the browser's style sheet, and the app puts them beside the lines as written. When the two cannot be matched one to one, nothing is claimed.
- **Stages of a value** (`lesson/stages.tsx`): in a lesson with `language: 'stages'` the frame also reports the computed values from `computedStyleMap`. `getComputedStyle` gives the used width. A browser without the first leaves it out, and the table says so (D-118).
- **What a selector picks** (`src/engines/css/picking.ts`, `picked.tsx`, `picks.tsx`, `selector-dock.tsx`): an experiment with `selectors` is about the selector of its last rule. The app sends that selector, with those it is nested in. The frame adds a rule with a registered custom property under it, reads which elements have the property, and takes the rule away again (D-119). It reports their addresses, or null for a selector that the browser does not understand. `strength.ts` works out how strong it is, which the panel says.
- **Explained code** (`lesson/explained.tsx`): `explained` in a lesson is code that the preview does not run, always under its own heading (D-117).
- **Which rule changes** (`src/engines/css/choose.ts`): in a lesson it is always the same one. In a component it follows the selected element: the rule for its first class, or the last one that applies, or a new one. The browser says which rules apply and to how many elements. Rules under a condition, such as `@media` or `:hover`, are listed but not changed. One rule can be given its original text again without touching the others (`restoreRules`).
- **Which properties matter** (`src/features/studio/relevant.ts`): decided from the measurement: what kind of box it is, what it is an item of, whether it has text or a border. Not from the code, because the browser is the authority.
- **Two sides at once:** the context has a list of stores to write to. The controls write to all of them, and each change carries the same step, so one undo takes it back everywhere (`undoable`, `redoable`). Only the Comparison Arena puts more than one store into the list.
- **What differs** (`src/engines/compare`): boxes with another place or size, from the measurements of both frames, and lines of code that only one side has. A difference of less than half a pixel does not count, and an element whose whole surroundings moved is not listed again.
- **Undo and redo** (`src/engines/history`): snapshots of HTML and CSS, capped at 200. One slider drag, or typing without a pause of a second, is one entry. Reset is an entry too.
- **Validation:** `CSS.supports(property, value)`. An invalid value stays in its field with a reason and is not applied.
- **Why nothing happened** (`src/engines/diagnostics`): unclosed bracket, no matching rule, hidden element, unknown property, refused value, a rule that wins over the learner's, and the prerequisite rules.
- **What happened** (`src/features/workspace/explain.ts`): sentences built from the measurement. Measured numbers are marked in the data, so they always look different from our words.

## Preview engine

### Isolation

Each preview is an iframe with `sandbox="allow-scripts"` and **without** `allow-same-origin`. Its origin is opaque, so it cannot reach the app's page or storage. Allowing both permissions together would let content remove its own sandbox, so a test checks that the two are never combined.

Scripts are allowed only so that our own bridge file can run. Learner scripts are stopped by several independent layers:

| Layer                       | What it does                                                                                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sandbox                     | Opaque origin; no popups, forms, top-level navigation or downloads                                                                                                            |
| Frame CSP (response header) | `default-src 'none'`; the only script allowed is the bridge file; styles inline only; images and fonts from `data:` and `blob:` only; `form-action 'none'`; `base-uri 'none'` |
| App CSP                     | `frame-src 'self'` stops the frame from leaving for another site                                                                                                              |
| Sanitiser                   | Content is parsed inertly; `script`, `meta`, `base`, `link`, `iframe`, `frame`, `object` and `embed` are removed                                                              |
| Click guard                 | Link activation is cancelled inside the frame                                                                                                                                 |
| Size limits                 | 200,000 characters of HTML and of CSS per experiment                                                                                                                          |
| Recovery                    | If the frame does not answer for 2 seconds it is loaded again, twice. Then a message offers to restart it                                                                     |

The app CSP and the sanitiser are both needed. **Tested:** with the sandbox and frame CSP alone, a plain link or a refresh tag _did_ take the frame to an outside site. The app CSP stops the request, but in Chromium the frame then shows an error page. Only the sanitiser and click guard keep the preview alive.

### Bridge

- The frame announces it is ready. The app checks that the message came from that exact frame with origin `null`, then hands over a private `MessagePort`. All later traffic uses the port, so other windows cannot inject messages.
- `src/engines/preview/bridge.js` is the script inside the frame (16.1 KB gzip). `src/app/preview/route.ts` puts it into the page and allows it by its hash.
- The app sends everything at once: page styles, HTML, CSS and what to measure. The frame works out what changed and answers with one measurement. Each request has a number, and answers to older ones are ignored. The frame measures again when it is resized or scrolled, when a transition ends, when a picture arrives, and in a component when someone uses it, for example by opening a menu.
- Some questions have no property to read: does another rule win, does a percentage count from nothing? Then the frame forces a value for a moment, measures, and puts everything back (`whileForced`). No transition may start from this.
- Messages from the frame are checked by hand-written guards in `messages.ts`, which cost far less than Zod. Measurements are never inserted as HTML.

- Only the Arena asks for the box of every element. It can also ask the frame to scroll to a place, to mark the elements that differ, and to start a movement: the frame ticks the control inside the page, or starts its animations again. A frame reports scrolling only when a person did it, or two frames would answer each other forever.
- For the five widths the Arena puts each side into one more frame that nobody sees, and changes its width. Only Experimenter and Engineer have this section, and it waits for half a second without a change. The numbers come from the browser, never from a calculation.

### Pictures in the library

The library shows every component as an iframe with an empty `sandbox`: no scripts, not even ours, and nothing to measure. The content is our own, never a learner's. A picture loads when it is about to be seen, and is `inert`, so nobody ends up inside it.

### Prototype results (2026-12-26)

The attacks are now permanent tests in `tests/isolation.spec.ts`. They pass in Chromium, Firefox and WebKit. This table is the prototype that led to the design.

| Attack or check                                                   | Chromium 160               | Firefox 162                | WebKit     |
| ----------------------------------------------------------------- | -------------------------- | -------------------------- | ---------- |
| Inline script, event handlers, `javascript:` link                 | Blocked                    | Blocked                    | Not tested |
| External image, stylesheet, font, video, frame, object            | No requests                | No requests                | Not tested |
| Form post, `target=_top`, `target=_blank`                         | Blocked                    | Blocked                    | Not tested |
| Access to app page, storage, cookies                              | `SecurityError`            | `SecurityError`            | Not tested |
| Link or refresh tag, **without** app CSP                          | **Reached outside site**   | **Reached outside site**   | Not tested |
| Same, with app CSP only                                           | No request, frame lost     | No request, frame survives | Not tested |
| Same, with sanitiser and click guard                              | No request, frame survives | No request, frame survives | Not tested |
| Overlay survives hostile learner CSS                              | Yes                        | Yes                        | Not tested |
| Frame media queries follow frame width; zoom does not affect them | Yes                        | Yes                        | Not tested |
| Frame's `color-scheme` changes `prefers-color-scheme` inside      | No                         | Yes                        | Not tested |
| Change one property and measure, 300 items (median / p95)         | 0.4 / 1.1 ms               | 5 / 10 ms                  | Not tested |

### Known limits of the isolation

- CSS can still make a preview slow. Whether that also slows the app depends on whether the browser gives the frame its own process.
- Anything the learner types is visible to the learner only. If experiments ever become shareable, this model needs a fresh review.

## Overlays (X-Ray)

Overlays are drawn **inside** the preview frame, in a closed shadow root in the top layer, not over it from the app page.

|                      | Inside the frame (chosen)             | Over the frame from the app        |
| -------------------- | ------------------------------------- | ---------------------------------- |
| Scroll and animation | Measured and drawn in the same frame  | Always at least one message behind |
| Zoom                 | Scales with the preview               | Needs coordinate conversion        |
| Learner CSS          | Must be defended against (**tested**) | Unaffected                         |
| Theme                | Colours passed through the bridge     | Direct                             |

The brief requires overlays to stay aligned during resize and scroll (P10-AC01), which decides it. The same measurements are sent to the app, which renders the legend and a text description for screen readers.

The box X-Ray (`xray` in `bridge.js`) turns measurements into shapes. Everything it draws is measured, so all its lines are solid.
The Flexbox X-Ray (`flexOf` and `flexRay`) draws the container that the selected element is, or is an item of: lines, items, gaps, free space and both axes. Measured edges are solid. The axes are dashed, because their direction follows from the CSS and is not something we measured. Several things have no property to read, so the frame forces values for a moment (`whileForced`):

| Question                                    | Forced on the items                                    |
| ------------------------------------------- | ------------------------------------------------------ |
| How large was an item before it grew?       | No growing or shrinking, no limits                     |
| Is it held by its smallest or largest size? | A starting size of 0, then a huge one, with its limits |
| How much did auto margins take?             | A huge starting size, which leaves nothing for them    |
| Where does a wrapped line start and end?    | `align-self: flex-start`, then `flex-end`              |

This costs two to six extra layouts. A question is left out when nothing in the CSS makes it matter: the largest size without a `max-width`, auto margins when no item has a margin, and lines without wrapping. It happens only while the X-Ray shows it, or in an experiment whose explanation needs it. Loose text and `::before` are items without an element, so the free space is then left out. So are the edges of lines that can wrap and are aligned on a baseline.

The Grid X-Ray (`gridOf` and `gridRay`) does the same for a grid. The browser reports the sizes of the tracks, but not where they are or which cells an item is in. So the script puts invisible children between the lines, reads their positions and removes them again. They are absolutely positioned, so they cannot change a track. For a `subgrid` without a grid around it Chromium reports no tracks, so the script asks again with `none`, which is how the browser treats it. Tracks that the browser added after or before a template are hatched, and up to 100 tracks per axis are measured. `src/engines/diagnostics/grid.ts` turns the result into line numbers and free space.

Each layer has a pattern of its own, a solid edge, and numbers where there is room. The inspector repeats all of it as a table (`layers.tsx` and `flex-layers.tsx`). A box that is turned, scaled, split over lines or part of a table is not drawn as layers, and the inspector says why.

### Five more views (Phase 10)

Position, Stacking, Cascade, Overflow and Responsive are in a second script, `lens.js`, because the first one had 1.4 KB left. The app fetches it once, when a view first needs it, and hands it to the frame as text. The policy of the frame lists the hash of exactly that file, so another text does not run, not even the same one with a space more. If the file does not arrive, the view says so and offers to try again.

A place, a size, a value or what lies in front is measured. Which element is responsible, and why, no browser says. That follows from the rules of CSS, and is compared with a measurement:

| Question                       | How it is answered                                                                                       | What it is compared with                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| What is it positioned against? | The closest element around it with a position, a transform or something like it                          | A box that is stretched over the containing block for a moment                                         |
| Is this a stacking context?    | The list of conditions in CSS. Where browsers differ, the one in use is asked with a small invisible box | A test asks the browser for 46 declarations, each with something at `z-index: -1`                      |
| Why does this lie over that?   | The two layers in the stacking context that both are in                                                  | `elementsFromPoint`. If the rules lead to the opposite, the view says so                               |
| Which declaration wins?        | `judge` in `src/engines/css/cascade.ts`: importance, style attribute, layer, specificity, scope, order   | The value that the declaration gives when it is forced. If it is another one, the view names no winner |
| What sticks out?               | Measured                                                                                                 |                                                                                                        |
| Does this condition apply?     | `matchMedia`, and for a container query a probe inside the container                                     |                                                                                                        |

The browser's own styles cannot be read by a page. When no rule sets a value, the view says that it is the starting value or comes from the browser. At most 200 elements are looked at.

Both scripts are served without comments and indentation, which `npm run budget` measures as well.

**Parts of a drawing** have names (`data-part`). The app sends the names that are turned off, and a style in the shadow root hides them.

**The stacking view in 3D** (`stacking-3d.tsx`) is an illustration in the app, not a drawing in the preview. It uses CSS transforms, so there is no need for Three.js. The distance between two layers is always the same, because it shows the order of painting. A `z-index` has no depth.

## Responsive Universe (Phase 11)

The Studio with a `Stage` around the preview (`features/workspace/context.ts`). The stage does three things:

- **Size.** `Around` gives the frame the chosen width and height and scales it with a transform. A transform does not change the layout inside, so every query, viewport unit and measurement is about the real size.
- **Content.** `change` turns the learner's HTML and CSS into the copy that the preview gets. `engines/preview/stress.ts` changes the HTML in a document made by `DOMParser`, which runs no scripts. The frame then cleans it as always. Undo, saving and the code panel only know the original.
- **Names.** `read` puts the original query back where the preview reports the one that stands in for it.

`engines/css/queries.ts` finds sizes in media and container queries and changes one without touching the rest. It never says whether a query applies. The bridge asks the browser: `matchMedia` for a media query, and for a container query a harmless style on each element that its rules are for. The answers come in the order of the code. If the browser left out a query that it cannot read, the numbers differ, and then no answer is shown.

A preference is simulated by replacing its condition with a height that is always or never true, such as `(min-height: 0.0101px)`. The last digits say which condition it was.

The controls for size, breakpoints and content load after the page.

## Motion Studio (Phase 12)

The Studio with a `Stage` that has a `motion`: what sets the page off. The frame does the rest with the Web Animations API (`bridge.js`), and nothing is calculated outside the browser.

- **Start.** The content is taken out and put back, so that every element is new and has nothing to move from. Then the frame ticks a box, opens an element or marks it as hovered, and `document.getAnimations()` lists what started.
- **Hold and seek.** Everything is paused, and `currentTime` puts it at a moment. To play, all get the same `startTime`, so they stay together. A frame loop only reports where they are.
- **Report.** For each movement: its element, its times, its progress, the values now, the rules that are true for it and the lists it has an entry in. The app checks the message like every other.
- **Scrolling.** What follows scrolling has no time. It is left to the scroll position, and reported one frame after it, because browsers move it after the scroll event.

`engines/css` reads and writes the CSS: `keyframes.ts` for steps, `easing.ts` for curves, `transform.ts` for functions, `lists.ts` for comma lists, `moves.ts` for one movement in them, `hover.ts` for the mark. The curve in the app is drawn from what `KeyframeEffect` answers for 201 moments.

Less motion is simulated with `queries.ts`, as in the Responsive Universe. The timeline and the panel load after the page. So does the inspector of every studio since part 13.2, and a page needs 238 of 260 KB.

## Persistence

- IndexedDB through `idb` for experiments, history and progress. `localStorage` for theme, mode and panel sizes.
- Work in progress is kept 300 ms after each change, one record per property, shared by the lesson and the lab. A named copy is a record of its own (`src/stores/saved.ts`). A comparison keeps its second side in the same record (`other`). The field may be missing, so older records open without a new version.
- A closing page cannot wait for IndexedDB. So each change is first written to `localStorage`, and removed when IndexedDB has it. What is left over is saved on the next visit.
- Every record carries a schema version and is checked when it is read. Damaged records are ignored. There is one version so far; later migrations are pure functions tested against stored records of each old version.
- Imported files (Phase 17) are size-limited, validated, and rejected as a whole with a reason if invalid.
- If storage is full or unavailable (private browsing), the app still works and says that nothing will be saved.

### Saved preferences

`src/stores/preferences.ts` keeps the mode, panel sizes and last lesson in one `localStorage` entry. Every value is checked when it is read, so old or damaged data falls back to the default for that value only.

The server cannot know these values. A small script in `<head>` (`src/stores/keys.ts`) sets the theme before the first paint, and hides the lesson panels and the main button of the home page until React has applied what was saved.

## Search

`src/features/search/entries.ts` lists every feature, module, page and planned tool, plus hand-written problem phrases such as "center a div" (`src/content/phrases.ts`). The build writes the list to `/search-index.json` (15 KB gzip). The dialog, MiniSearch and the list load when search first opens. Components are in it; recipes join when they exist.

An exact name comes first, then lessons; deprecated and vendor-specific features come last. Small typing mistakes are tolerated.

## Page frame

`src/features/shell` holds the header, navigation and curriculum. The `(learn)` routes include the curriculum; the `(pages)` routes do not. Welcome and the design-system page stand alone. Next bundles `error.tsx` and `not-found.tsx` with every page, so they use only plain elements.

## Folder structure

The brief's structure, minus the generic folders. `services`, `utils`, `types`, `schemas` and `hooks` tend to become drawers for everything, so those files live beside the code that uses them. Folders are created when first needed.

```text
src/
  app/            routes only
  components/     shared UI: ui, controls, layout, navigation
  features/       one folder per screen area, for example curriculum or property-lab
  engines/        css, code, preview, overlay, diagnostics, history (no React inside)
  registry/       generated facts, schema, loader
  content/        modules, lessons, scenes, recipes, challenges
  stores/         preferences and experiment store factory
  styles/         tokens and global CSS
scripts/          registry generator, coverage report
tests/            end-to-end, accessibility, visual
docs/
```

Dependency direction, enforced by lint: `app` → `features` → `components`, `engines`, `content` → `registry`. Engines never import React or features.

## Stack

The version set below is pinned exactly in Phase 1. See `DECISION_LOG.md` for reasons and `KNOWN_ISSUES.md` for the version traps.

| Need                | Choice                                            | Notes                                                                            |
| ------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------- |
| Framework           | Next.js 16.5, React 19.3                          | Static rendering                                                                 |
| Language            | TypeScript **6.0.3**                              | 7.x is out, but the lint tools require below 6.1                                 |
| Styling             | Tailwind CSS 4.3 with CSS-variable tokens         |                                                                                  |
| Accessible controls | React Aria Components 1.23                        | Covers sliders, number fields, colour controls, trees and keyboard drag and drop |
| State               | Zustand 5.1                                       |                                                                                  |
| Validation          | Zod 4.6                                           | Runs while building and in tests; not sent to the browser yet                    |
| Icons               | lucide-react 1.96                                 |                                                                                  |
| Storage             | idb 8                                             | Experiments and saved copies                                                     |
| Search              | MiniSearch 7                                      | Loaded when search opens                                                         |
| Code editor         | Monaco 0.58, HTML and CSS only                    | Loaded when a learner chooses to edit; see D-08                                  |
| Lint and format     | ESLint 10.17, Prettier 3.10                       | Needs three `overrides` entries; see D-10                                        |
| Tests               | Vitest 5.1, Testing Library, Playwright 1.66, axe |                                                                                  |
| Animation library   | None yet                                          | CSS and the Web Animations API first; Motion if a guided animation needs it      |
| Storybook           | Not used                                          | The Phase 1 in-app showcase does this job                                        |

## Browser support

Current and previous major version of Chrome, Edge, Firefox and Safari, on desktop and mobile. Chrome and Firefox behaviour is tested on every change; WebKit in CI. Playwright's WebKit is close to Safari but is not Safari, so real Safari needs a manual check before release.

Lessons on features the current browser lacks still open. They explain the feature, show support data, and say that the preview will not change.

## Performance budgets

Reference conditions: Lighthouse mobile preset (simulated slow 4G, 4x CPU slowdown) for loading; Chrome on a mid-range laptop with 4x CPU slowdown for interaction. Your actual reference device can replace this.

| Measure                                 | Budget                                  |
| --------------------------------------- | --------------------------------------- |
| LCP / INP / CLS                         | 2.5 s / 200 ms / 0.1                    |
| Control change to painted preview, p95  | 100 ms                                  |
| JavaScript on first load, reading pages | 170 KB gzip                             |
| JavaScript on first load, workspace     | 260 KB gzip                             |
| Code editor                             | Loaded only when opened, 1,200 KB gzip  |
| Preview bridge                          | 20 KB gzip, checked by `npm run budget` |
| Second script, for five X-Ray views     | 12 KB gzip, checked by `npm run budget` |

The JavaScript budgets come from a measured baseline. A throwaway build of the pinned versions produced 133.6 KB gzip for an empty page and 196.9 KB for a page with a slider, select, tabs and dialog. That leaves about 36 KB and 63 KB for our own code. CI fails when a route exceeds its budget. The other rows are targets until there is something to measure.

After Phase 5, a workspace page needs 244 KB, a reading page 134 to 153 KB, the editor 1,070 KB and the bridge 7.2 KB with the X-Ray. After Phase 6 a workspace page is as large as before and the bridge is 12.5 KB. After Phase 7 the bridge is 16.8 KB, and both Grid editors load only when they are used. After Phase 8 a component page needs 248 KB, a lesson with the most code 245 KB, the library 149 KB and the bridge 17.7 KB. After Phase 9 a comparison needs 249 KB, a component page 251 KB, the list of comparisons 149 KB and the bridge 18.6 KB. After Phase 10 a component page and an example of the X-Ray need 252.5 KB, the gallery 149 KB, the bridge 13.6 KB and the second script 9.9 KB. Both scripts are now served without comments, which is why the first became smaller. After stage 2 of the redesign a lesson and an experiment need 251 KB, a component page and an example of the X-Ray 255 KB and the bridge 13.8 KB. After stage 3 a comparison needs 257 KB, because its dock belongs to the first paint, and a component page 255.5 KB.

**Control change to painted preview,** measured after Phase 4 on 2026-12-27 in headless Chromium on a quiet laptop (AMD Ryzen AI 7 350), 80 changes of `justify-content`:

| Processor      | Median | p95   |
| -------------- | ------ | ----- |
| Normal         | 15 ms  | 25 ms |
| 4 times slower | 71 ms  | 90 ms |

After Phase 5 the same change was measured again, four times slower and with a normal amount of other programs open. Phase 4 and Phase 5 took turns, 240 changes each:

| Version | Median | p95    |
| ------- | ------ | ------ |
| Phase 4 | 74 ms  | 102 ms |
| Phase 5 | 79 ms  | 106 ms |

So the lessons cost about 5 ms, and the target of 100 ms is just missed (K-17).

After Phase 6, again four times slower, on mains power and with a normal amount of other programs open. The versions took turns, with 50 changes in each run. The table gives the lowest and highest result of a run:

| Version              | Runs | Median       | p95           |
| -------------------- | ---- | ------------ | ------------- |
| Phase 5              | 4    | 91 to 104 ms | 134 to 170 ms |
| Phase 6              | 4    | 68 to 71 ms  | 109 to 118 ms |
| Phase 6, X-Ray shown | 3    | 90 to 97 ms  | 116 to 142 ms |

The computer was busier than when Phase 5 was first measured, so compare rows of one table only. Phase 6 is about a quarter faster, because each part of the workspace is drawn once for a change. It still misses the target.

After Phase 7, four times slower but **on battery**, so compare rows of this table only. The versions took turns, with 50 changes in each run:

| Version                                     | Runs | Median        | p95           |
| ------------------------------------------- | ---- | ------------- | ------------- |
| Phase 6                                     | 4    | 75 to 82 ms   | 100 to 114 ms |
| Phase 7                                     | 4    | 72 to 82 ms   | 101 to 150 ms |
| Phase 6, X-Ray shown                        | 3    | 97 to 100 ms  | 120 to 132 ms |
| Phase 7, X-Ray shown                        | 3    | 95 to 103 ms  | 120 to 128 ms |
| Phase 7, a Grid layout with the editor open | 2    | 208 to 212 ms | 245 to 250 ms |
| The same, X-Ray shown                       | 2    | 227 to 264 ms | 267 to 320 ms |

The 150 ms is the first run. The other three stayed at or below 109 ms. So the same change is as fast as before. A Grid layout with the track editor open is much slower: the preview needs about 19 ms of it, and most of the rest is the editor, which draws every column again. With the editor closed the median was 85 to 123 ms, from one run of 25 changes for each mode (K-19).

After Phase 9, four times slower, on mains power and on a quiet computer. The versions took turns, with 20 changes in each run:

| Version                                     | Runs | Median        | p95           |
| ------------------------------------------- | ---- | ------------- | ------------- |
| Phase 8                                     | 3    | 62 to 66 ms   | 76 to 88 ms   |
| Phase 9                                     | 3    | 53 to 58 ms   | 64 to 73 ms   |
| Phase 8, a Grid layout with the editor open | 3    | 104 to 161 ms | 113 to 267 ms |
| Phase 9, a Grid layout with the editor open | 3    | 94 to 145 ms  | 101 to 198 ms |
| Phase 8, in the Studio                      | 6    | 119 to 127 ms | 131 to 148 ms |
| Phase 9, in the Studio                      | 6    | 122 to 134 ms | 132 to 160 ms |
| Phase 9, on both sides of a comparison      | 3    | 116 to 122 ms | 140 to 157 ms |

Nothing was made faster on purpose, so read the small differences as noise. The Studio had not been measured before, and misses the target (K-25).

Speed after Phase 10, with a processor four times slower: single clicks took turns between the builds of Phase 9 and Phase 10, 40 each. The middle of the differences is 1 ms for a list and 1 ms for columns in a lesson, 3 ms for columns with the X-Ray open, and 29 ms less than before in the Studio (203 to 171 ms), because all controls now share one reading of the CSS. Phase 9 against itself gives 0 ms, and half of the single differences lie within 15 ms of that. In the Studio with a view open, a change takes 201 ms with Box, 184 with Position, 231 with Stacking, 204 with Cascade, 178 with Overflow and 182 with Responsive.

Speed after stage 2 of the redesign, measured the same way with the X-Ray on, 40 changes each:

| Lesson            | Phase 10, median | Stage 2, median | Middle of the differences | Phase 10 against itself |
| ----------------- | ---------------- | --------------- | ------------------------- | ----------------------- |
| `justify-content` | 55 ms            | 54 ms           | -2.5 ms                   | 2.7 ms                  |
| Columns and rows  | 103 ms           | 101 ms          | 0.5 ms                    | -2.7 ms                 |
| `align-items`     | 58 ms            | 57 ms           | -1.3 ms                   | 2.5 ms                  |

The same on the final build of the stage: 0.5, 2.8 and 0.4 ms, with 0.7, 0.9 and 0.4 ms for Phase 10 against itself.

Speed after stage 3, measured the same way by typing a value. Another program was using the computer now and then, so compare the columns and do not read them as absolute times:

| Place                      | Phase 10, median | Stage 3, median | Middle of the differences | Phase 10 against itself |
| -------------------------- | ---------------- | --------------- | ------------------------- | ----------------------- |
| Studio, `font-size`        | 238 ms           | 179 ms          | -48 ms                    | -6 ms                   |
| Arena, `gap` on one side   | 253 ms           | 209 ms          | -33 ms                    | 2 ms                    |
| Arena, `gap` on both sides | 325 ms           | 297 ms          | -34 ms                    | 9 ms                    |

Layout shift on a first visit, with a processor four times slower and 1.6 Mbps, three visits each. At 1440px a lesson went from 0.16 to 0.003 (`justify-content`) and from 0.29 to 0.40 down to 0.001 (columns and rows). At 390px every page measured stays below 0.05.

The margin is small. It was reached by letting each control listen to its own value only; a control that listens to the whole CSS text draws again on every change.
