# Architecture

Status: approved 2026-12-26. The app shell, the registry and the curriculum are built (Phases 1 to 3); the engines described here are not. Statements marked **tested** were checked with a throwaway prototype on 2026-12-26; the results are at the end of the preview section.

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

A lesson holds the teaching: its tier, the features it is responsible for, explanation, values, prerequisite rules, related features, common mistake and scene. It also lists which of five steps are done, and only a lesson with all five counts as complete. The exact shape is `lessonSchema`. Controls, overlays and the ten lesson sections are added by the phases that build them. Controls will be typed like this:

```typescript
type Control =
  | {
      type: 'choice'
      property: string
      options: { value: string; note: string; recommended?: boolean }[]
    }
  | {
      type: 'length'
      property: string
      min: number
      max: number
      step: number
      units: string[]
      keywords?: string[]
    }
  | { type: 'sides'; property: 'margin' | 'padding' | 'border-width' | 'inset' }
  | { type: 'color'; property: string }
// tracks, shadow, gradient, transform and easing are added in the phase that first needs them
```

This changes the `CSSPropertyDefinition` sketched in section 13.1 of the brief. That version mixed facts with teaching in one hand-written record, which would mean retyping hundreds of facts and letting them go stale. Section 13.1 allows the change ("an initial contract, not a final rigid schema").

A `Rule` is data, so the same definition drives prerequisites, diagnostics and tests:

```typescript
interface Rule {
  id: string
  kind:
    'invalid' | 'unsupported' | 'overridden' | 'context' | 'potential' | 'confirmed' | 'suggestion'
  when: Condition // on computed values or measurements, for example free space <= 0
  explain: string
  fix?: { property: string; value: string } // offered, never applied automatically
  limits?: string // what this rule cannot detect
}
```

## Experiment engine

One experiment is one store, created by a factory and provided through React context. A single global store would be simpler, but the Comparison Arena needs two independent experiments on one page, so this is a present requirement.

- **State:** experiment ID, lesson or scene ID, HTML, CSS, selected element, declarations, viewport size, overlay choices, schema version, dates. Learning mode is a user preference, not part of the experiment.
- **Derived, never stored:** generated CSS, active rules, whether undo is available.
- **Undo and redo:** snapshots of the declarations and source, capped at 200. The state is small, so snapshots are simpler and safer than reversible patches. One slider drag is one history entry.
- **Validation:** `CSS.supports(property, value)`. An invalid value is kept in the input, reported, and not applied. This tells us only whether _this_ browser accepts it, so the message combines the result with support data to separate "invalid" from "not supported here".

## Preview engine

### Isolation

Each preview is an iframe with `sandbox="allow-scripts"` and **without** `allow-same-origin`. Its origin is opaque, so it cannot reach the app's page or storage. Allowing both permissions together would let content remove its own sandbox, so that combination is banned by a lint rule and a test.

Scripts are allowed only so that our own bridge file can run. Learner scripts are stopped by several independent layers:

| Layer                       | What it does                                                                                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sandbox                     | Opaque origin; no popups, forms, top-level navigation or downloads                                                                                                            |
| Frame CSP (response header) | `default-src 'none'`; the only script allowed is the bridge file; styles inline only; images and fonts from `data:` and `blob:` only; `form-action 'none'`; `base-uri 'none'` |
| App CSP                     | `frame-src 'self'` stops the frame from leaving for another site                                                                                                              |
| Sanitiser                   | Content is parsed inertly; `script`, `meta`, `base`, `link`, `iframe`, `frame`, `object` and `embed` are removed                                                              |
| Click guard                 | Link activation is cancelled inside the frame                                                                                                                                 |
| Size limits                 | 200 KB of HTML and 200 KB of CSS per experiment (starting values)                                                                                                             |
| Recovery                    | If the frame stops answering for 2 seconds it is rebuilt from the store, with a message                                                                                       |

The app CSP and the sanitiser are both needed. **Tested:** with the sandbox and frame CSP alone, a plain link or a refresh tag _did_ take the frame to an outside site. The app CSP stops the request, but in Chromium the frame then shows an error page. Only the sanitiser and click guard keep the preview alive.

### Bridge

- The frame announces it is ready. The app checks that the message came from that exact frame with origin `null`, then hands over a private `MessagePort`. All later traffic uses the port, so other windows cannot inject messages.
- Every message in both directions is checked against a Zod schema on the app side and a small hand-written guard in the frame, to keep the frame script tiny.
- Messages: `render`, `declare` (change one property without re-rendering), `select`, `overlay`, `measure`. Replies carry measurements.
- The app always treats measurements as untrusted data and never inserts them as HTML.

### Prototype results (tested 2026-12-26)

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

WebKit could not be launched because Windows Smart App Control blocks Playwright's unsigned WebKit files on this machine. It has to be tested in CI on Linux before Phase 4 can pass. Timings are headless on a development machine and exclude painting, so they show the bridge is not a bottleneck but do not prove the 100 ms target.

### Known limits of the isolation

- CSS can still make a preview slow. Whether that also slows the app depends on whether the browser gives the frame its own process.
- Clicks in the prototype were synthetic. Real user clicks need an end-to-end test in Phase 4.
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

An overlay is a function from measurements to shapes, and each shape is tagged `measured` or `explained`. The tag sets the line style, so an overlay cannot present an inference as a measurement by accident.

3D is limited to an optional stacking view in Phase 10, loaded only on request. We will try CSS 3D transforms before adding Three.js.

## Persistence

- IndexedDB through `idb` for experiments, history and progress. `localStorage` for theme, mode and panel sizes.
- Every record carries a schema version. Migrations are pure functions tested against stored fixtures of each old version.
- Imported files are size-limited, validated, and rejected as a whole with a reason if invalid.
- If storage is full or unavailable (private browsing), the app still works and says that nothing will be saved.

### Saved preferences

`src/stores/preferences.ts` keeps the mode, panel sizes, sidebar state and last lesson in one `localStorage` entry. Every value is checked when it is read, so old or damaged data falls back to the default for that value only.

The server cannot know these values. A small script in `<head>` (`src/stores/keys.ts`) sets the theme and a closed sidebar before the first paint, and hides the lesson panels until React has applied their saved sizes.

## Search

`src/features/search/entries.ts` lists every feature, module, page and planned tool, plus hand-written problem phrases such as "center a div" (`src/content/phrases.ts`). The build writes the list to `/search-index.json` (15 KB gzip). The dialog, MiniSearch and the list load when search first opens. Components and recipes join when they exist.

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
  engines/        css, preview, overlay, diagnostics, history (no React inside)
  registry/       generated facts, schema, loader
  content/        modules, lessons, scenes, recipes, challenges
  stores/         preferences and experiment store factory
  styles/         tokens and global CSS
public/preview/   frame document and bridge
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
| Panels              | react-resizable-panels 4.28                       |                                                                                  |
| State               | Zustand 5.1                                       |                                                                                  |
| Validation          | Zod 4.6                                           | Runs while building and in tests; not sent to the browser yet                    |
| Icons               | lucide-react 1.96                                 |                                                                                  |
| Storage             | idb 8                                             | Phase 4                                                                          |
| Search              | MiniSearch 7                                      | Loaded when search opens                                                         |
| Code editor         | Monaco 0.58, HTML and CSS only                    | Phase 4, loaded on demand; see D-08                                              |
| Lint and format     | ESLint 10.17, Prettier 3.10                       | Needs three `overrides` entries; see D-10                                        |
| Tests               | Vitest 5.1, Testing Library, Playwright 1.66, axe |                                                                                  |
| Animation library   | None yet                                          | CSS and the Web Animations API first; Motion if a guided animation needs it      |
| Storybook           | Not used                                          | The Phase 1 in-app showcase does this job                                        |

## Browser support

Current and previous major version of Chrome, Edge, Firefox and Safari, on desktop and mobile. Chrome and Firefox behaviour is tested on every change; WebKit in CI. Playwright's WebKit is close to Safari but is not Safari, so real Safari needs a manual check before release.

Lessons on features the current browser lacks still open. They explain the feature, show support data, and say that the preview will not change.

## Performance budgets

Reference conditions: Lighthouse mobile preset (simulated slow 4G, 4x CPU slowdown) for loading; Chrome on a mid-range laptop with 4x CPU slowdown for interaction. Your actual reference device can replace this.

| Measure                                 | Budget                      |
| --------------------------------------- | --------------------------- |
| LCP / INP / CLS                         | 2.5 s / 200 ms / 0.1        |
| Control change to painted preview, p95  | 100 ms                      |
| JavaScript on first load, reading pages | 170 KB gzip                 |
| JavaScript on first load, workspace     | 260 KB gzip                 |
| Code editor                             | Loaded only when opened     |
| Preview bridge                          | 15 KB gzip, before overlays |

The JavaScript budgets come from a measured baseline. A throwaway build of the pinned versions produced 133.6 KB gzip for an empty page and 196.9 KB for a page with a slider, select, tabs and dialog. That leaves about 36 KB and 63 KB for our own code. CI fails when a route exceeds its budget. After Phase 1 the design-system page, which uses every control, measures 247.7 KB (see K-05). The other rows are targets until there is something to measure.
