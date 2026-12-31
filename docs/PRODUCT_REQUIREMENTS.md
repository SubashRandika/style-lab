# Product requirements

Status: approved 2026-12-26.

`MASTER_BRIEF.md` is the master brief and stays the source of truth for the full feature list. This document does not repeat it. It records scope, the people we build for, how the app is organised, and how we resolve the places where the brief is ambiguous or contradicts itself.

## What StyleLab is

StyleLab teaches CSS by letting people change real CSS and see what the browser actually does. The learner moves a control, the browser renders the result, and an overlay shows the layout mechanics that are normally invisible. The reference point is a laboratory instrument, not a tutorial site.

Three commitments follow from the brief and settle most design arguments:

1. **The browser is the authority.** We never simulate layout. If we show a number, the browser measured it.
2. **Measured and explained are visibly different.** Anything we inferred is marked as our explanation.
3. **We don't claim more than we have.** Unfinished features are hidden or labelled, and coverage numbers come from the registry.

## Scope

| Release               | Phases   | What a learner can do                                                                                 |
| --------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| MVP                   | 1 to 7   | Learn the box model, Flexbox and Grid end to end with X-Ray, comparison, saved experiments and search |
| Studios               | 8 to 12  | Work with real components, compare techniques, test responsiveness, build motion                      |
| Full curriculum       | 13 to 14 | Use every planned module                                                                              |
| Practice and personal | 15 to 17 | Debug, build projects, follow recommendations, replay history                                         |
| Release               | 18 to 20 | Rely on an audited, hardened product                                                                  |

Out of scope: everything in section 24 of the brief (accounts, payments, cloud sync, collaboration, AI features, native apps, browser extensions).

## Who it is for

| Person                 | Situation                                                         | What they need                                               | Default mode |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ | ------------ |
| Maya, new to CSS       | Following a course; copies snippets without knowing why they work | Plain language, one control at a time, no code required      | Explorer     |
| Daniel, two years in   | Ships UI at work; layout is trial and error                       | To see why a value had no effect, on components like his own | Experimenter |
| Priya, senior engineer | Reviews CSS and debugs hard layout bugs                           | Exact computed values, edge cases, free editing              | Engineer     |

These are working assumptions, not research findings. No users have been interviewed.

## Key journeys

1. **First lesson (Maya).** Welcome, pick a starting point, open "Justify content", predict, change the value, see free space move, read what happened, continue to the next lesson. No code is shown unless she opens it.
2. **"Why isn't this working?" (Daniel).** Press Ctrl K, type "justify-content not working", open the lesson, set the container so there is no free space, read the diagnostic with its suggested fix, apply it.
3. **Free experiment (Priya).** Open the Lab on a property, edit HTML and CSS directly, turn on X-Ray, compare two values, save the experiment, reload, find it again.
4. **From component to property.** Open a product card, select its image, see the properties that matter for it, jump to `object-fit` with the same component still loaded.
5. **On a phone.** Read a lesson, change values with the preview pinned above the controls, save, and continue later on a laptop using export and import.

## How the app is organised

Eighteen screens would overload a flat menu, so there are four destinations. On phones they become a bottom bar.

```text
Learn      Home, curriculum, lessons, relationship map, progress, bookmarks
Lab        Free experimentation on any property, saved experiments
Studios    Real-World, Comparison, Responsive, Motion, X-Ray
Practice   Detective, Build, Recipes
Global     Search (Ctrl K), learning mode, theme, settings, help
```

| Screen                     | Route                                                                   | Responsibility                                                       | Phase           |
| -------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------- |
| Welcome                    | `/welcome`                                                              | Pick a mode and starting point; skippable                            | 2               |
| Learning home              | `/`                                                                     | Continue where you left off, then explore                            | 2               |
| Curriculum explorer        | `/learn`                                                                | Browse modules with honest status                                    | 3               |
| Module                     | `/learn/[module]`                                                       | Ordered lessons in one module                                        | 3               |
| Facts                      | `/reference/[kind]/[name]`                                              | Facts and support for one CSS feature                                | 3               |
| Lesson                     | `/learn/[module]/[lesson]`                                              | Guided lesson around the workspace                                   | 3 shell, 4 live |
| Property Lab index         | `/lab`                                                                  | Find an experiment or a saved copy                                   | 4               |
| Property Lab               | `/lab/[experiment]`                                                     | Same workspace without the lesson; one page for each experiment      | 4               |
| Real-World Studio          | `/studios/components`, and `/[component]` below it                      | Inspect and edit real components                                     | 8               |
| Comparison Arena           | `/studios/compare`, and `/[comparison]` or `/before-and-after` below it | Two isolated previews under equal conditions                         | 9               |
| X-Ray gallery              | `/studios/x-ray`, and `/[example]` below it                             | One question for each example, answered by a view of the X-Ray       | 10              |
| Responsive Universe        | `/studios/responsive`, and `/[page]` or `/component-[id]` below it      | Any page size, breakpoints to move, content and preference tests     | 11              |
| Motion Studio              | `/motion`                                                               | Transitions, keyframes, easing                                       | 12              |
| CSS Detective              | `/detective`, `/detective/[case]`                                       | Fix broken interfaces                                                | 15              |
| Build Studio               | `/build`, `/build/[project]`                                            | Guided projects                                                      | 16              |
| Recipes                    | `/recipes`, `/recipes/[recipe]`                                         | Reusable solutions with limits                                       | 16              |
| Relationship map           | `/learn/map`                                                            | See how properties connect                                           | 17              |
| Saved, bookmarks, progress | `/library`                                                              | One screen, three tabs. Until then saved copies are on `/lab` (D-33) | 17              |
| Settings, help             | `/settings`, `/help`                                                    | Preferences, data deletion, shortcuts                                | 2               |

The four destinations are always in the main menu. Until its tools exist, a destination shows an overview that lists them as "Planned", without links (D-18). Every module and every CSS feature has a page from Phase 3 on; where there is no lesson, the page says so.

## Learning modes

One workspace, three levels of disclosure. The experiment lives outside the mode, so switching never changes or loses it.

|             | Explorer                                                               | Experimenter                                             | Engineer                                  |
| ----------- | ---------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------- |
| Controls    | Main property, recommended values, and what the lesson needs beside it | Plus related properties, all values, and any typed value | The same                                  |
| Code        | Closed                                                                 | Open. "Edit" makes HTML and CSS editable (D-35)          | The same                                  |
| Explanation | What happened, and why nothing happened                                | Plus what it works together with                         | Plus specification facts                  |
| Extras      | The step "Guess"; comparison                                           | Comparison                                               | Cascade and diagnostics detail (Phase 15) |

In the Real-World Studio, Explorer lists the few most useful properties of the selected element, Experimenter all that matter for it, and Engineer adds the rules that apply to it and its computed styles.

In the Comparison Arena, Explorer shows both previews, what differs, why, and when each side suits. Experimenter adds the controls below the previews ("Try changing"), both pieces of code and the five widths, and Engineer every computed difference and the rules of both sides.

A value the controls do not offer is never overwritten. The control says "Set to … in the code" and keeps it until the learner chooses something else.

## Contradictions and gaps in the brief, and how we resolve them

| #   | Issue                                                                                             | Resolution                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Saving experiments is required in 6.1 and Phase 8, but persistence is built in Phase 17           | A small versioned store ships in Phase 4. Phase 17 adds export, import, replay and recommendations                                             |
| 2   | Phase 6 must show why a value has no effect, but diagnostics arrive in Phase 15                   | Prerequisite rules are part of the property data from Phase 3 and shown from Phase 4. Phase 15 builds the wider rule engine on the same format |
| 3   | X-Ray is a feature of every preview (6.1) and also a screen (10.5)                                | It is an overlay available on every preview. `/studios/x-ray` is a gallery of scenes that use it                                               |
| 4   | Lessons and the Property Lab both teach a property                                                | One shared workspace. The lesson adds guidance; the Lab removes it. An experiment moves between them                                           |
| 5   | Phases 5 to 7 need overlays and comparison, but those engines have no phase                       | Phase 5 builds the overlay core and a two-preview comparison. Phases 9 and 10 extend them                                                      |
| 6   | "Every property gets an interactive lesson" with no size limit                                    | Three lesson tiers, defined in `CSS_CURRICULUM.md`                                                                                             |
| 7   | Monaco is recommended, but mobile support is required and Monaco does not support mobile browsers | Monaco with only its HTML and CSS parts; phones get a simpler editor. See D-08 in `DECISION_LOG.md`                                            |
| 8   | "Simulate" reduced motion and colour scheme, which a page cannot set for a frame reliably         | We rewrite the learner's media queries inside the preview and label it "Simulated"                                                             |
| 9   | Phase 13 and 14 modules overlap with the Responsive and Motion studios                            | Studios are tools, modules are lessons. Lessons embed the studio's engine rather than duplicating it                                           |
| 10  | `CLAUDE.md` ends with "Begin with Phase 0", which becomes wrong once Phase 0 is approved          | Done: the brief moved to `MASTER_BRIEF.md`; see D-12                                                                                           |

## Success measures

The brief's section 25 lists outcomes but no way to check them. Without analytics (section 18.6), we verify through:

- End-to-end tests for the five journeys above.
- Registry coverage by status, generated rather than typed.
- Accuracy tests that compare what we say with what three browser engines measure.
- Your review at each phase gate.

In the CSS X-Ray, Explorer shows the drawing and a short explanation, Experimenter adds the full tables, and Engineer adds every reason, layer, scope and condition. An example lists the properties that its steps need in every mode.
