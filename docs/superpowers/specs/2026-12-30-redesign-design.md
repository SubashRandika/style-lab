# StyleLab redesign: green mat, yellow blade

Status: approved by the owner on 2026-12-30. The plan is in `docs/superpowers/plans/2026-12-30-redesign.md`.

See it working: `docs/wireframes/redesign/mat-with-steps.html?look=green&theme=light#home` (also `theme=dark` and `#lesson`). The draft shows the home page and one lesson. This document covers everything else. Where the two differ, this document is right; the differences are listed under "Where this differs from the draft".

## Why

The owner finds that the app looks as if an AI made it, and wants it modern and much easier to use. Looking at the current app gave these causes:

| What is wrong now                                                                    | What it does to a learner                          |
| ------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Navy, indigo and cyan with Geist and JetBrains Mono, as on countless generated sites | Nothing says "this is about CSS"                   |
| The home page shows no CSS                                                           | You cannot tell what the app does                  |
| 21 of 24 topics on it say "No lessons yet"                                           | It looks empty, although 43 lessons work           |
| The values are in a side panel, far from the preview                                 | You look back and forth to see what a change did   |
| Everything about a lesson is in one long scrolling panel                             | It is unclear what to do first and what comes next |
| The measurements, our best feature, start switched off                               | Many people will never see them                    |

## Goals

1. Recognisable: a cutting mat with a real grid, white paper on it, and a yellow blade for what you can change.
2. A lesson always shows one next thing to do.
3. The values sit directly below what they change.
4. The home page is itself an experiment.
5. Every feature of today still works. What changes shape is listed under "Decisions for you".

**Not part of this:** new lessons, new CSS coverage, anything from Phase 11, progress tracking, accounts, new packages.

**It has failed if** colours stop meaning something, changing the main value takes more steps than now, a change shows up later than now, or a screen could belong to any other product.

## Limits that stay

- JavaScript: 170 KB for a reading page and 260 KB for a workspace. The largest workspace page is at 252.5 KB, so there are about 7 KB to spare. The preview scripts keep their limits of 20 and 12 KB.
- WCAG 2.2 AA. Every drag has an alternative.
- Measured values look different from our explanations.
- The browser does the layout. Nothing is simulated and nothing in the preview moves on its own.
- No raw colours outside `tokens.css`. The preview frames stay isolated exactly as they are.

## Approaches considered

| Approach        | For                                                                          | Against                            | Result                            |
| --------------- | ---------------------------------------------------------------------------- | ---------------------------------- | --------------------------------- |
| A. Cutting mat  | Strongest identity; the grid is a real measure; values are under the preview | The lesson text had no clear order | **Chosen**, with the panel of B   |
| B. Step by step | A beginner always knows what is next                                         | Looks plainer                      | **Its lesson panel was chosen**   |
| C. Live rule    | The CSS rule is the control                                                  | Hard for complete beginners        | Its live rule line is in the dock |

Six colour variations of A with B were shown: green, blue, graphite, pale blue, pink and burgundy. The owner chose green with yellow.

# The look

## What each colour means

| Mark                                                    | Meaning                                    |
| ------------------------------------------------------- | ------------------------------------------ |
| Yellow fill with dark text                              | You can change this, or you have chosen it |
| Blue, in the code font, with a solid line and end ticks | The browser measured this                  |
| Dashed line, normal text colour                         | Our explanation, not a measurement         |
| Green mat with a grid                                   | The workbench. Never a meaning of its own  |

**Yellow is only ever a fill.** Yellow lines and yellow text cannot be read on white. A chosen value therefore also gets a 2px dark border, links are dark and underlined, and the focus ring is dark (white on the mat). Today `accent` is used for text in 33 places, mostly links; all of them move to `fg`.

## Colour tokens

These are proposed values. **Their contrast has not been measured yet.** `tokens.test.ts` recalculates every pair and decides; a value that fails is changed until it passes, and changes you could notice are reported.

| Token                             | Light                 | Dark         | Use                                            |
| --------------------------------- | --------------------- | ------------ | ---------------------------------------------- |
| `mat` (replaces `bench`)          | `#17604d`             | `#0b2f26`    | Header, page title, behind the preview         |
| `on-mat` (new)                    | `#ffffff`             | `#ffffff`    | Text and controls on the mat                   |
| `mat-line` (new)                  | white at 13%          | white at 13% | The grid; decoration only                      |
| `bg`                              | `#ffffff`             | `#13201b`    | Pages and panels                               |
| `surface-1`                       | `#ffffff`             | `#1a2a24`    | Menus and dialogs                              |
| `surface-2`                       | `#e9f0ed`             | `#253830`    | Hovered rows, quiet areas                      |
| `fg`                              | `#10201a`             | `#eef6f2`    | Text, links, borders of chosen things          |
| `fg-2`                            | `#44564e`             | `#b3c6bd`    | Secondary text                                 |
| `accent`                          | `#ffd21f`             | `#ffd21f`    | Fill only: can be changed, chosen, main button |
| `accent-hover` / `accent-pressed` | `#ffdf5c` / `#f2c200` | same         | Main button                                    |
| `on-accent`                       | `#191500`             | `#191500`    | Text on yellow                                 |
| `measure`                         | `#0a56ad`             | `#8cc4ff`    | Measurements only                              |
| `success`                         | `#036b4b`             | `#34d399`    | Status, always with an icon or a word          |
| `warning`                         | `#92520a`             | `#ffab70`    | Status. The dark one moves away from yellow    |
| `error`                           | `#b42318`             | `#ff9a90`    | Status                                         |
| `control`                         | `#6d8278`             | `#86a195`    | Borders of fields and controls                 |
| `line`                            | `#cfdbd5`             | `#2c4037`    | Dividers; decoration only                      |

The seven X-Ray colours stay. Three code colours stay; `code-property` moves from blue to teal (`#0b6b66` / `#6fd0c8`), so that blue in text means "measured". The content layer of the box model stays blue, because browser developer tools show it like that. It is a filled area with its name on it, so it is not mistaken for a measured number.

The test changes with it: `accent` leaves the list of text colours, `bench` leaves the surfaces, and `on-mat` on `mat` (4.5:1) and `accent` on `mat` (3:1) are added.

## Type

| Role                     | Typeface                  | Size                                                                        |
| ------------------------ | ------------------------- | --------------------------------------------------------------------------- |
| Page title               | Barlow Semi Condensed 700 | 46px, 34px on phones                                                        |
| Heading in a panel       | Barlow Semi Condensed 700 | 23px to 38px                                                                |
| Lesson text              | Barlow 400                | 19px, at most 75 characters a line                                          |
| Interface                | Barlow 400, 500, 600      | 16px                                                                        |
| Small text               | Barlow 500                | 14px; only ruler numbers and labels inside the preview are smaller, at 12px |
| Code and measured values | Red Hat Mono              | 14px to 16px                                                                |

Today the interface is 14px, with labels of 11px. The app serves the fonts itself, as now. Sizes stay in `rem`, so a larger browser font works.

## Shape, depth and movement

- The mat grid is true to scale: a square is 20px and a stronger line comes every 100px. It starts at the corner of the preview, so you can measure with it. At any other scale than 100% it is hidden, because it would lie.
- Corners: 3px for paper, 6px for controls, 10px for panels. Only the paper and floating things have a shadow.
- Things move only in answer to an action, for at most 150 ms. With reduced motion they do not move.
- No capital-letter labels, no gradients, no decorative icons.

# The frame around every page

**Header**, 60px, on the mat: StyleLab, Learn, Lab, Studios, Practice, then Search (Ctrl K), the learning mode from 1024px, theme, help and settings. The current area is yellow. These are the controls of today with the same names.

**Curriculum.** A Curriculum button opens the panel that small screens have today, at every width, scrolled to the current topic. In a lesson, "Flexbox, lesson 3 of 15" opens the same panel.

**Phones.** The four areas stay in the bar at the bottom.

**Reading pages** (Learn, reference, help, settings and so on) have their title on a strip of mat, then a white page with one column of text.

# Home

1. **On the mat:** the headline "See what CSS really does" is a real flexbox. Below it are its rule, a row of value pictures and a gap slider. Changing them moves the words, and the free space is measured and shown in blue.
2. **One main button.** First visit: "Start with the first lesson". Later: "Continue: [lesson]", from the last lesson that is already stored. Its space is reserved, so that nothing jumps (K-07).
3. **Ready to learn:** Box model (13 lessons), Flexbox (15) and Grid (15), each with a small live example. The numbers come from the content, so the text cannot go out of date as it has now.
4. **Topics without lessons:** one short paragraph with links to their facts, instead of 21 empty cards.
5. **Try it on something real:** 22 components, 10 X-Ray questions, 14 comparisons.

The headline is ordinary page content with ordinary radio buttons. It loads no preview frame, so the page keeps its 170 KB limit.

# The workspace

Lessons, the Lab, the Studio, the X-Ray examples and the Arena share one arrangement. From 1100px:

```text
+--------------------------------------------------------------+
| StyleLab  Learn Lab Studios Practice     Search  Mode  o ? * |  mat
+----------------------+---------------------------------------+
| 1 Guess 2 Try 3 Why  | Flexbox, lesson 3 of 15               |
| 4 Mistakes 5 Practice| Where free space goes    Save a copy  |
|                      | X-Ray [on]  Show  Set width  Compare  |
|  One step at a time, | +-----------------------------------+ |
|  in large text       | |  white paper: the live preview    | |
|                      | |  |<- 120 ->|                      | |
|                      | +-----------------------------------+ |
|                      | What happened: ...                    |  readout
|                      | .nav { justify-content: [center]; }   |  dock
| [ Next: try it ]     | [pic][pic][pic][pic]  gap --o-- 16px  |
+----------------------+---------------------------------------+
```

The left panel starts at 36% of the width. It can be resized by dragging, with keys or with buttons, and hidden, as the inspector can today. Sizes are remembered.

## The parts on the right

**Title row.** Where you are, the title and the summary. On the right are Save a copy with its status, "Compare with the original" and the link to the lesson or experiment that belongs to it, wherever they exist today. Below 1024px the learning mode is here too, because the header has no room for it.

**Bar above the preview.** Element and size, Click to select, X-Ray with Show, Set width, Compare. The controls and names of today, in the order you need them.

**Preview.** White paper on the mat, at least 320px high. The two rulers stay along its edges and line up with the grid of the mat. In a window lower than 800px the summary folds away first. If that is not enough, the page scrolls instead of squeezing the preview.

**Readout.** What the inspector calls "What happened" or "Why nothing happened", now directly below the preview, with its button to fix the cause and the note about anything taken out for safety. It keeps room for two lines, so that the values below do not jump. With Compare on it also opens "What differs".

**Dock.** From top to bottom:

1. The live rule. The value you are changing is yellow. Undo, Redo, Reset and Code are at the end of the line.
2. The control of the main property.
3. "Change it together with": the names of the other properties. One is open at a time, and the first is open from the start.
4. "Type any value", for Experimenter and Engineer, and for everyone during a task.

**Code.** Opens below the dock with its three tabs, Edit, Copy and resizing. While it is open, the summary under the title is hidden, which leaves the preview about its present height, and the preview stays in view when the page scrolls to the code. The steps stay visible beside it, because a practice task is often solved in code.

## How the dock shows each kind of control

| Kind                  | Example                 | In the dock                                                                                                                                                                      |
| --------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Choice, 2 to 7 values | `justify-content`       | Tiles in rows of at most six. Up to four tiles each show their note, as every value does now. With more, the note of the chosen one is below, and screen readers get all of them |
| Length                | `gap`, `width`          | Slider, exact number, unit, and tiles for words such as `auto`                                                                                                                   |
| Four sides            | `padding`               | One slider for all sides, and a button to set each side                                                                                                                          |
| Number                | `flex-grow`             | Slider and exact number                                                                                                                                                          |
| Colour                | `color`                 | Picker and field                                                                                                                                                                 |
| Grid tracks           | `grid-template-columns` | Tiles for ready layouts, then the editor for each track                                                                                                                          |
| Grid areas            | `grid-template-areas`   | Tiles for ready layouts, then the map                                                                                                                                            |

A value that is not set, or is none of the offered ones, is still named above the tiles.

The two grid editors are tall. The dock grows with them, the preview shrinks to its smallest height, and after that the page scrolls. The dock never scrolls inside itself.

**The pictures are real CSS.** A tile holds three small bars and gives them the value it stands for, so the browser draws the picture and it cannot be wrong. This works for `justify-content`, `align-items`, `align-content`, `align-self`, `justify-items`, `place-items`, `flex-direction`, `flex-wrap` and `grid-auto-flow`. Other properties get tiles with text only, because a picture would not explain them.

## Measurements

- X-Ray is **on** from the start for new visitors. Everyone who has used the app before keeps the stored setting, which is off unless they switched it on. The app cannot tell "never touched" from "switched off", so it changes nothing. **That includes you:** switch X-Ray on once to see the new start.
- In the Flex and Grid views, sizes of gaps and free space become blue lines with end ticks. The patterns that show which layer is which stay.
- Hovering and selecting an element gives a dark outline instead of an indigo one, with white beside it, because examples have dark parts too (D-92).

This changes `bridge.js`. The five views in the second script, `lens.js`, keep their drawings.

# Lessons

A lesson has up to five steps. You can open any step at any time. Each ends with one yellow button to the next.

| Step        | Holds                                         | Sections of today                                                                                                                     |
| ----------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Guess    | One question, then what the browser measured  | What do you expect?                                                                                                                   |
| 2. Try      | What to change and what to look for           | See it, Values to learn first                                                                                                         |
| 3. Why      | The explanation, then the rest folded         | Why it works this way, What it depends on, On real pages, Works together with, Compare, Going further, Specification facts (Engineer) |
| 4. Mistakes | Each mistake with its button to show it       | Common mistakes                                                                                                                       |
| 5. Practice | The task and its goals, then what to remember | Practice, Your task, Remember, In the Real-World Studio, In the CSS X-Ray, Next lesson                                                |

- **Steps without content are left out** and the rest are numbered again. `margin-trim`, `interpolate-size` and `flex-line-count` have no question and no task, so they have three. Their last button leads to the next lesson.
- With "Guess first" switched off, step 1 is left out too. Experimenter and Engineer switch it off, as now. The question also has "Skip the guess".
- A running task continues when you open another step, and the Practice step says so.
- Your answer to the question stays while you move between steps. Nothing new is stored in the browser, and no step is shown as "done", because the app does not know that.
- With X-Ray on, the panel has a second view, "X-Ray", with the legend, lists and tables. It never opens by itself.
- A browser that does not support a feature is reported above the steps, as now.

The steps use the existing `Tabs` component, so arrow keys and screen readers work as people expect.

# The other workspaces

| Screen           | Left panel                                                                           | Right                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Lab experiment   | What it depends on, X-Ray, facts (Engineer), link to its lesson                      | As in a lesson                                                                                |
| Studio component | Element tree, then the properties of the selected element with their controls, X-Ray | Preview, readout, Code. **No dock**, because no single property is the main one               |
| X-Ray example    | The question, its steps and the answer, then as in the Studio                        | As in the Studio                                                                              |
| Arena comparison | What differs, when each side suits, X-Ray                                            | Two papers side by side, the bar with Side and Change both, one dock, code of the chosen side |
| Before and after | What differs                                                                         | As in the Arena                                                                               |

A Lab experiment has no steps, so its panel is shorter and can be hidden without losing a control.

# Learning modes

|                              | Explorer                                      | Experimenter            | Engineer                |
| ---------------------------- | --------------------------------------------- | ----------------------- | ----------------------- |
| Values offered               | The ones to learn first                       | All                     | All                     |
| Other properties in the dock | Those the experiment needs; all during a task | All                     | All                     |
| Grid track and area editors  | Folded                                        | Open                    | Open                    |
| Guess step                   | Yes                                           | Off, can be switched on | Off, can be switched on |
| Folded parts of the Why step | Closed                                        | Open                    | Open                    |
| Change both, in the Arena    | No                                            | Yes                     | Yes                     |
| Type any value               | During a task                                 | Yes                     | Yes                     |
| Code at the start            | Closed                                        | Open                    | Open                    |
| Specification facts          | No                                            | No                      | Yes                     |

This is the behaviour of today in new places.

# Smaller screens

**Below 1100px** there is one column: title, preview, readout, steps, dock, code. The preview stays in view while you scroll, using at most 45% of the height. In a window lower than 500px it scrolls away, so that it does not cover the text at high zoom. The code comes last, which also solves K-14.

**Phones:** value tiles two in a row, controls at least 44px high, the bar above the preview folded to X-Ray and "More". No page scrolls sideways from 320px up.

The keyboard follows that same order at every width: title, preview, readout, steps, dock, code. In the Lab the dock comes before the Inspector, because no steps lead to it. On a wide screen the focus therefore crosses to the left panel once and back. The alternative, a different order on wide screens, would make the order jump on phones, where it matters more.

# All pages

| Address                                                     | Change                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `/`                                                         | New, see Home                                                                         |
| `/learn`                                                    | The three ready topics first, the other 21 in a compact list. Search and filters stay |
| `/learn/how-to-read-css`                                    | Reading page. Its rule uses the same yellow and blue                                  |
| `/learn/[module]`                                           | Reading page with numbered lessons                                                    |
| `/learn/[module]/[lesson]`                                  | New, see Lessons                                                                      |
| `/reference/[kind]/[name]`                                  | Reading page                                                                          |
| `/lab`                                                      | Reading page. Your saved work first, then the experiments                             |
| `/lab/[experiment]`                                         | Workspace                                                                             |
| `/studios`                                                  | Reading page with three clear entrances                                               |
| `/studios/components`, `/studios/x-ray`, `/studios/compare` | Lists with live miniatures only where they exist today                                |
| Their detail pages and `/studios/compare/before-and-after`  | Workspace                                                                             |
| `/practice`                                                 | Reading page. It still says honestly what is not there yet                            |
| `/help`, `/settings`, `/welcome`                            | Reading pages, same content and controls                                              |
| `/design-system`                                            | Shows the new tokens and every control in every state, on the mat and on a panel      |
| Not found and error pages                                   | Same frame, with a way back                                                           |

# Accessibility

- Names and roles stay: the switches X-Ray, Compare and Set width, the three learning modes, the navigation and dialog Curriculum, and the region Inspector outside lessons. In a lesson that region is called Lesson.
- A chosen value has a fill, a border and the checked state of a radio button. No meaning depends on colour alone.
- The readout announces its text once a change has settled, as now.
- Targets are at least 24px, and 44px for touch.
- The grid of the mat is decoration and is not announced. In forced-colours mode it disappears and the borders remain.

# Risks

| Risk                                                     | What we do                                                                                                                        |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Only about 7 KB of script is left on workspace pages     | Reuse Tabs, SplitPanels and the controls. Measure at every stage. If it does not fit, you decide; the limit is not raised quietly |
| X-Ray at the start makes changes slower (K-17, K-19)     | Compare with Phase 10, both with X-Ray on. If a target is missed that was met before, you decide about the default                |
| 9,151 lines of browser tests use the current arrangement | Names stay. Only steps to reach a control change. No check is dropped to make a test pass                                         |
| The new fonts slow down the first page                   | Load only the weights in the table; measure the first paint before and after                                                      |
| The literal colours differ slightly from the draft       | You compare `/design-system` with the draft at the end of stage 1                                                                 |

# Building it in three stages

This becomes a phase of its own, before Phase 11. Each stage is a branch and a pull request that you review, and each leaves a complete, working app.

1. **Look and pages:** tokens, fonts, all shared controls, the frame, home and the reading pages. The workspaces get the new colours in their old arrangement.
2. **Lessons and Lab:** the new arrangement, dock, readout and steps, and the preview drawing.
3. **Studio, X-Ray and Arena,** then all documents, and the drafts that were not chosen are removed.

# Acceptance criteria

| ID      | Criterion                                                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RD-AC01 | Every token pair passes the contrast test in both themes, and axe finds no violation on any type of page in either                                           |
| RD-AC02 | Every feature listed in this document's tables works, checked one by one against Phase 10                                                                    |
| RD-AC03 | In all 43 lessons each section of today appears in exactly one step, and no step is empty                                                                    |
| RD-AC04 | On a 1440 by 900 screen the preview, the readout and the main control of every lesson with a choice, length or number are visible together without scrolling |
| RD-AC05 | Changing the main value takes no more actions than in Phase 10                                                                                               |
| RD-AC06 | Each picture in a tile is laid out by the property and value it stands for                                                                                   |
| RD-AC07 | A lesson can be completed with the keyboard alone, in the order given above                                                                                  |
| RD-AC08 | No page scrolls sideways at 320, 390, 768, 1024, 1100 and 1440px, nor at 200% zoom                                                                           |
| RD-AC09 | A measured value never appears in the style of an explanation, nor the reverse                                                                               |
| RD-AC10 | All script limits hold unchanged                                                                                                                             |
| RD-AC11 | Changes are no slower than in Phase 10, measured in turns on both builds with X-Ray on                                                                       |
| RD-AC12 | All isolation tests of the preview pass unchanged                                                                                                            |
| RD-AC13 | Saved work, preferences and panel sizes from Phase 10 still open correctly                                                                                   |
| RD-AC14 | You confirm that it no longer looks like a generated site                                                                                                    |

A check with a real screen reader is not included, because it cannot be automated here. It stays listed as not done.

# Decisions for you

These change something you have now, or something the brief fixes. Approving this document approves them.

1. **The curriculum sidebar that is always open on wide screens goes.** The same list opens from a button. It would leave too little room beside the lesson panel.
2. **X-Ray starts switched on** for new visitors.
3. **The other properties of an experiment open one at a time** instead of being listed under each other. Reaching the second one takes one press more than now.
4. **Colours, fonts and arrangement replace** sections 10.3 and 10.4 of the brief and `docs/DESIGN_SYSTEM.md`. This is recorded in the decision log.
5. **The Studio has no dock.** Its controls stay in the panel beside the element tree.

# Where this differs from the draft

- The draft calls the switch "Measurements". The app keeps "X-Ray", the name used by the gallery, the lessons and the help.
- The draft calls the last step "Practise". It becomes "Practice", like the area in the header.
- The draft leaves the learning mode, theme, help and settings out of the header. They stay.
- Chosen tiles get a dark border.
- The lesson list opens the whole curriculum panel instead of a small list of its own.

# Left to the builder

Component names and files, exact spacing within the sizes above, which icons, the wording of the next buttons, and where each stage splits into commits.
