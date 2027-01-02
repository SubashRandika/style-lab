# Design system

Status: the look below was approved on 2026-12-30 and replaces sections 10.3 and 10.4 of the brief (D-79 to D-90). The full design is `docs/superpowers/specs/2026-12-30-redesign-design.md`, and `docs/wireframes/redesign/mat-with-steps.html?look=green` shows it working.

It was built in three stages: colours, fonts, header, curriculum, home and reading pages; then the arrangement of every workspace with the steps of a lesson; then the panels of the Studio, the X-Ray examples and the Arena.

## The idea

StyleLab is a cutting mat. Paper lies on green rubber with a grid that is true to scale, the browser's measurements are drawn in blue, and what you can move is as yellow as the blade of a knife.

Colour is the main signal, and it has one job: **telling you what kind of thing you are looking at.**

| Mark                            | Meaning                                    |
| ------------------------------- | ------------------------------------------ |
| Yellow, only as a fill          | You can change this, or you have chosen it |
| Blue, solid line with end ticks | The browser measured this                  |
| Grey-green, dashed line         | This is our explanation, not a measurement |

Section 6.3 of the brief requires measured and inferred information to be distinguishable. Here that rule is the visual identity. The line style repeats the meaning, so it does not depend on colour vision. Blue is therefore never used for decoration, buttons or links, and always comes with the code font. Yellow cannot be read on white, so it is never text or a line; a test fails when it is. Links and focus use the text colour, and something chosen has a dark border as well.

Everything else stays quiet: no glows, gradients, glass effects, capital-letter labels or decorative icons.

## The mat, the panel and the paper

| Class    | What it is                                                                                                                                                                                   |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.mat`   | The workbench: header, page titles, the top of the home page, behind the preview. A square is 20px and a stronger line comes every 100px. Text and controls on it become white by themselves |
| `.panel` | A page or panel on the mat. Gives everything in it the normal colours back. Every dialog that opens from the header needs it, because it would inherit the mat                               |
| `.paper` | What is being worked on: corners of 3px and the only shadow besides floating things                                                                                                          |

The grid is hidden wherever the scale is not 100%, because it would lie. The small pictures of pages in the libraries lie on plain green for that reason. In forced colours there is no grid. What is chosen takes the highlight colour of the system there, and anything drawn with a background, such as a handle or the bars of a picture, has the class `drawn` and takes its text colour.

## Colour tokens

Components use the token names only. The values live in `src/styles/tokens.css`, where each token holds both themes through `light-dark()`. Lint blocks raw hex values anywhere else, and `src/styles/tokens.test.ts` recalculates the contrast of every pair: 4.5:1 for text, 3:1 for the borders of controls.

See every token and control working at `/design-system`, also on the mat.

| Token            | Light     | Dark      | Use                                             |
| ---------------- | --------- | --------- | ----------------------------------------------- |
| `mat`            | `#17604D` | `#0B2F26` | The workbench                                   |
| `on-mat`         | `#FFFFFF` | `#FFFFFF` | Text on the mat                                 |
| `bg`             | `#FFFFFF` | `#13201B` | Pages and panels                                |
| `surface-1`      | `#FFFFFF` | `#1A2A24` | Popovers, dialogs                               |
| `surface-2`      | `#E9F0ED` | `#253830` | Hovered rows, quiet areas                       |
| `fg`             | `#10201A` | `#EEF6F2` | Primary text, links, focus                      |
| `fg-2`           | `#44564E` | `#B3C6BD` | Secondary text                                  |
| `accent`         | `#FFD21F` | `#FFD21F` | What you can change or have chosen; only a fill |
| `accent-hover`   | `#FFDF5C` | `#FFDF5C` | Hovered primary button                          |
| `accent-pressed` | `#F2C200` | `#F2C200` | Pressed primary button                          |
| `on-accent`      | `#191500` | `#191500` | Text on yellow                                  |
| `measure`        | `#0A56AD` | `#8CC4FF` | Browser measurements only                       |
| `success`        | `#036B4B` | `#34D399` | Status                                          |
| `warning`        | `#92520A` | `#FFAB70` | Status                                          |
| `error`          | `#B42318` | `#FF9A90` | Status                                          |
| `control`        | `#6D8278` | `#86A195` | Borders of inputs and controls                  |
| `line`           | `#CFDBD5` | `#2C4037` | Decorative dividers only                        |

`line` is below 3:1 in both themes, so it must never be the only sign that something is a control.

### Code

The code panel and the editor use the same four colours. Comments and punctuation use `fg-2`, everything else `fg`. They are tokens of their own, so they can change without changing an X-Ray layer.

| Token           | Light     | Dark      | Use                              |
| --------------- | --------- | --------- | -------------------------------- |
| `code-name`     | `#7A2E8E` | `#D9A4EA` | Selectors, at-rules and tags     |
| `code-property` | `#0B6B66` | `#6FD0C8` | Properties and attributes        |
| `code-value`    | `#9A450A` | `#F0A46B` | Values in CSS                    |
| `code-string`   | `#2C6620` | `#8CCB7E` | Quoted text and attribute values |

The declaration a lesson is about is bold on `surface-2`, so it does not depend on colour.

### Box model layers

These follow the familiar browser developer tools colours, so what learners see here carries over to real debugging. Layers also carry a text label.

| Layer   | Light     | Dark      |
| ------- | --------- | --------- |
| Margin  | `#9A450A` | `#F0A46B` |
| Border  | `#6E5600` | `#E8CF6B` |
| Padding | `#2C6620` | `#8CCB7E` |
| Content | `#1D5FA8` | `#7DB4F0` |

The Flexbox X-Ray uses the content colour for items and the margin colour for margins, and adds three. Each has its own pattern or label. The axes are dashed lines in the text colour.

The Grid X-Ray uses the same colours and patterns. Line numbers stand at the top and left, sizes at the bottom and right. Columns and rows that the browser added to a template are hatched.

| Part          | Light     | Dark      | Drawn as         |
| ------------- | --------- | --------- | ---------------- |
| Line of items | `#7A2E8E` | `#D9A4EA` | Outline, "line"  |
| Free space    | `#0B6B66` | `#6FD0C8` | Dots             |
| Gap           | `#A3195B` | `#F59AC0` | Horizontal lines |

The other views use the same colours again. A solid line is measured, a dashed one is worked out from the CSS.

| View       | Drawn as                                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Position   | The box it is positioned against in the line colour, its place without position with dots, distances as rulers                    |
| Stacking   | Contexts with dashed outlines and the numbers of the list; what overlaps with a solid outline and "in front of it" or "behind it" |
| Cascade    | Nothing but the outline of the element                                                                                            |
| Overflow   | The edge of the box, what sticks out hatched, and an arrow where it scrolls                                                       |
| Responsive | The width of the page as a ruler, widths where a media query changes dashed, containers with their size                           |

## Type

- **Barlow** for reading and the interface, weights 400, 500 and 600.
- **Barlow Semi Condensed**, weight 700, for titles and headings (`h1` and `h2` by themselves, `font-display` elsewhere).
- **Red Hat Mono** only for things that are code or measured values: property names, values, pixel sizes. A property lesson's title is in this font because the title _is_ code.

The app serves the fonts itself, and fetches only the one of the titles ahead (D-91). Sizes are set in `rem`, so browser text settings work.

| Class           | Size in px | Use                                                                            |
| --------------- | ---------- | ------------------------------------------------------------------------------ |
| `text-headline` | 34 to 78   | The headline of the home page                                                  |
| `text-title`    | 34 to 46   | Page title                                                                     |
| `text-step`     | 38         | Title of a step (stage 2)                                                      |
| `text-section`  | 23         | Section title                                                                  |
| `text-lesson`   | 19         | Lesson text, summaries                                                         |
| `text-ui`       | 16         | The interface, and the default                                                 |
| `text-label`    | 14         | Small labels; the smallest text outside a drawing                              |
| `text-tick`     | 12         | Only ruler numbers and labels in a drawing; the inspector repeats them as text |

A column of text has the class `max-w-text`: about 75 characters of Barlow, whose 0 is wider than its letters. Labels use sentence case, not capitals.

## Space, shape, motion

- 4px base: 4, 8, 12, 16, 24, 32, 48.
- Corners: 3px for paper, 6px for controls, 10px for panels and floating things.
- Pointer targets are at least 32px on desktop and 44px on touch.
- Motion only shows a change the user caused, for at most 150 ms. Nothing of the app animates on page load or scroll. The page in the Motion Studio plays once, because it is what somebody came to see (D-110). Reduced motion removes movement and keeps the state change.
- In lessons, the browser's own rendering of the CSS is the animation. We don't add tweening to the preview, because it would show behaviour CSS does not have.

## The frame

The header is 60px high (`--header`; everything that sticks below it uses this) and lies on the mat. The current area is yellow, also on the pages inside it. On a phone the four areas are in a bar at the bottom. The curriculum opens from a button at every width, over the page and scrolled to the current lesson.

A **reading page** (`Page`) has its title and summary on a strip of mat and its content below on a white page.

**Home** starts with its headline, which is a real flex container. Six pictures change `justify-content`, a slider changes `gap`, and the distances and the free space are measured. Below it is one main button: start, or continue with the last lesson. The numbers of lessons, components, questions and comparisons come from the content.

**Value tiles** (`ValueTiles`) are a group of radio buttons drawn as tiles, with a picture (`Picture`) for properties that three bars can show. The picture is laid out by the browser with the value itself, so it cannot be wrong. The same word can mean something else in a grid, so the picture knows which layout it is about.

## Workspace layout

```text
From 1100px (breakpoint "wide")
+--------------------------------------------------------------+
| StyleLab  Learn Lab Studios Practice     Search  Mode  o ? * |
+----------------------+---------------------------------------+
| Lesson        - + [] | Flexbox, lesson 3 of 15    Save a copy |
| 1. Guess 2. Try ...  | justify-content                       |
|                      | element  size  X-Ray  Show  Compare   |
|  One step at a time, | 0    100    200    300    400         |
|  in large text       | +-----------------------------------+ |
|                      | |  white paper: the live preview    | |
|                      | +-----------------------------------+ |
|                      | What happened: ...                    |  readout
|                      | .nav { justify-content: [center]; }   |  dock
| [ Next: try it ]     | [pic][pic][pic]  other properties     |
+----------------------+---------------------------------------+
|                      | CSS  HTML  Computed, when it is open   |
+----------------------+---------------------------------------+

Below 1100px, one column in the same order:
title, preview, readout, panel, dock, code
```

- **One column, one order.** `WorkspaceFrame` holds every workspace. Its order in the page is the order for the keyboard and on small screens. Only on a wide screen does the panel move to the left. In the Lab the values come before the Inspector, because no steps lead to them and its X-Ray tables are long.
- **The panel** starts at 36% of the width. It can be made wider or hidden with the edge, with keys and with buttons (`Edge`, `EdgeButtons`). It scrolls inside itself; the rest scrolls with the page, and only when the window is too low.
- **The mat's grid starts at the corner of the paper,** so it can be measured with, like the rulers.
- **The readout** says once what happened, or why nothing did, directly below the preview.
- **The dock** holds the rule with the values that can be changed marked in yellow, Undo, Redo, Reset and the code button, the main value as tiles or a slider, and one other property at a time (D-82, D-84). It never scrolls inside itself.
- **At 1440 by 900** the preview, the readout and the main value of every lesson fit together. A test checks all 51 lessons. Editors of whole grids are taller, and there the page scrolls.
- **While the code is open** the preview stays in view above it, with 45% of the height, so you see what you write (D-97). The lines of the mat are then only around the preview.
- **Responsive Universe.** Size and queries are in the dock, because they are what somebody changes. The tests for content and preferences are in the panel. When a test is on, the dock says so in words, and everything simulated is called that.
- **Motion Studio.** The timeline and the curve are in the dock, directly below what moves. The settings and the steps are in the panel. Bars are what the CSS says, in the text colour; the moment and the values are measured, in blue.
- **On a small screen** the preview always stays in view, with the same height. In a window lower than 500px, as at 200% zoom, it scrolls away. On a phone its bar is folded to the X-Ray and "More".
- What stays in view must never cover the focus. Controls have a `scroll-margin` for that. Padding on the page would also move it when something in a bar gets the focus.

## Other key screens

```text
Comparison Arena                               CSS Detective (Phase 15)
+--------------+----------------------------+  +------------------------------------------+
| What differs | Side [A][B]  Change both   |  | The modal is hidden behind the header    |
|  1 .card     | +-----------+ +----------+ |  | Expected: the modal covers everything    |
| Why          | | A  flex   | | B  grid  | |  | +------------------+  HTML / CSS         |
| A when...    | | preview   | | preview  | |  | | broken preview   |  editable           |
| B when...    | +-----------+ +----------+ |  | +------------------+                     |
| Selected     | Try changing [gap] [width] |  | What do you think is wrong? (optional)   |
| Properties   |  its control and the rule  |  | [Check]  [Hint 1 of 3]  [Reset]          |
+--------------+----------------------------+  +------------------------------------------+
```

```text
Real-World Studio, one component            Its panel
+----------+-----------------------------+  +------------------------+
| Panel    | Pricing table   Save a copy |  | Elements               |
|          | [Click to select | to use]  |  |  div.plans             |
|          | Undo Redo Reset  Show code  |  |   article.plan         |
|          +-----------------------------+  |  [ h2.name  Basic    ] |  yellow
|          |  live component, outlined   |  | Selected element       |
|          |  where the pointer is       |  |  .name, 3 elements     |
|          +-----------------------------+  | What you can change    |
|          | What happened: ...          |  |  It has text.          |
|          | CSS  HTML  Computed         |  |  v font-size      18px |
+----------+-----------------------------+  | X-Ray                  |
                                            +------------------------+
```

In the Studio a property is one row with the value the browser uses. Opening it shows its control, what happened and its links; one is open at a time. Every group of rows starts with the reason why it is there. Choosing an element brings its properties into view and leaves the focus where it is. A name inside the X-Ray only selects, because somebody is reading there. The Studio has no dock (D-83), so Undo, Redo, Reset and the code button are in the bar.

An X-Ray example starts its panel with the question and the steps to try, then the answer, then the X-Ray, then the parts of the Studio.

In the Comparison Arena both previews have the same size and stand side by side. On a phone one is shown at a time, and a switch changes between A and B. A side is always named with its letter and what it is. A box that differs has a dashed outline and a number, which is the number in the list. A line of code that differs has the sign ≠ and hidden words as well as a colour. When a value or an explanation is about one side only, it says which one. Below the papers, "Try changing" opens one control at a time in the dock and moves the focus into it (D-88, D-99). The bar holds what is true for both sides; on a phone the side and "Play" stay in it and the rest is behind "More", so it never scrolls sideways.

The X-Ray has one list, "Show", for its views. In the panel every fact stands under "Measured by the browser", with a solid blue line, or "Worked out from the CSS", with a dashed grey one. Names of elements are buttons that select them. Below them, "In the drawing" explains each part with its pattern and turns it off.

The components have colours of their own, like the pages in lessons, so that nobody takes them for a part of StyleLab.

The home page shows no statistics about the learner.

## Writing

- Plain verbs and short sentences. Say what the browser did, then why.
- Numbers in explanations are measured. An explanation must agree with the overlay beside it. The first draft of the mockup said "every gap is the same" while the overlay showed 47.5 and 55.5, because the 8px `gap` is added between items but not at the edges. That kind of mismatch is treated as a bug, and it is tested.
- Errors say what is wrong and what to do: "`justify-content: middle` is not a valid value. Did you mean `center`?"
- An empty screen offers the next action.
- Text breaks its lines so that no single word is left on the last one (`text-wrap: pretty`).

## The steps of a lesson

| Step     | Holds                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------ |
| Guess    | A question, then what the browser measured. It comes first: it is worth nothing after the answer |
| Try      | What to change and what to look for                                                              |
| Why      | The explanation. Below it the rest, folded for Explorer and open for the others                  |
| Mistakes | Each mistake with a button that shows it                                                         |
| Practice | The task and its goals, then what to remember and where to go next                               |

- A step without content is left out and the others are counted again. Any step can be opened at any time.
- Each step ends with one yellow button to the next. Until the guess is made, that button is a plain "Skip the guess".
- Steps stay on the page while hidden, so an answer or a running task is not lost. The tab of a running task says so.
- With the X-Ray on there is one more tab for its numbers. It never opens by itself.
- A warning that a feature works only in some browsers stands above the steps.

An example that shows a mistake must look wrong at a glance. If it does not, choose another size or text.

## Accessibility rules for every component

- An area that scrolls and may hold only text can be focused, so the keyboard can scroll it.
- Works by keyboard, with a 3px visible focus outline in the text colour that sticky areas never cover.
- Lists of options on reading pages use the browser's own select; the workspace uses the styled one (D-25).
- Every drag has a non-drag alternative: number fields for sliders, arrow keys and buttons for panel edges and grid tracks.
- Overlays have a text equivalent, announced politely and at most once per completed change.
- Meaning never relies on colour alone.
- Tested at 200% text size and at 320px width.

## Where the direction came from

- **From the subject:** a cutting mat is where people measure and cut real material, and its grid is a ruler. The owner chose it from three drafts, then green and yellow from six colourings.
- **From your brief:** canvas-first layout, and the rule that measured and explained things look different.
- **Kept from the first design:** one memorable thing, here the mat, and everything around it quiet.
