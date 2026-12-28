# Design system

Status: approved 2026-12-26.

Open `docs/wireframes/workspace.html` in a browser to see this direction working: change values, drag the gap slider, switch theme, and narrow the window to phone width. It is a throwaway reference, not application code. It loads Geist and JetBrains Mono from Google Fonts; the app will host its own fonts.

## The idea

StyleLab makes invisible layout visible, so the interface behaves like a measuring instrument. The preview sits on a bench with rulers, and dimension lines show what the browser did.

Colour is the main signal, and it has one job: **telling you what kind of thing you are looking at.**

| Mark                            | Meaning                                    |
| ------------------------------- | ------------------------------------------ |
| Indigo                          | You can change this                        |
| Cyan, solid line with end ticks | The browser measured this                  |
| Grey, dashed line               | This is our explanation, not a measurement |

Section 6.3 of the brief requires measured and inferred information to be distinguishable. Here that rule is the visual identity. The line style repeats the meaning, so it does not depend on colour vision. Cyan is therefore never used for decoration, buttons or links.

Everything else stays quiet: no glows, gradients, glass effects or card grids, and few boxes. Panels are separated by lines.

## Colour tokens

Components use the token names only. The values live in `src/styles/tokens.css`, where each token holds both themes through `light-dark()`. Lint blocks raw hex values anywhere else, and a unit test recalculates the contrast of every pair.

See every token and control working at `/design-system`.

| Token            | Dark      | Light     | Use                                                             |
| ---------------- | --------- | --------- | --------------------------------------------------------------- |
| `bg`             | `#0C111B` | `#EEF1F6` | App background                                                  |
| `surface-1`      | `#171E2B` | `#FFFFFF` | Popovers, raised areas                                          |
| `surface-2`      | `#1E293B` | `#E3E8F0` | Selected and hovered rows                                       |
| `bench`          | `#171E2B` | `#E3E8F0` | Behind the preview; keeps white previews visible in light theme |
| `fg`             | `#F1F5F9` | `#131A26` | Primary text                                                    |
| `fg-2`           | `#94A3B8` | `#4A5669` | Secondary text                                                  |
| `accent`         | `#818CF8` | `#4F46E5` | Interactive and selected                                        |
| `accent-hover`   | `#A5B4FC` | `#4338CA` | Hovered primary button                                          |
| `accent-pressed` | `#C7D2FE` | `#3730A3` | Pressed primary button                                          |
| `on-accent`      | `#0C111B` | `#FFFFFF` | Text on accent                                                  |
| `measure`        | `#22D3EE` | `#0E6F86` | Browser measurements only                                       |
| `success`        | `#34D399` | `#036B4B` | Status                                                          |
| `warning`        | `#FBBF24` | `#92520A` | Status                                                          |
| `error`          | `#F87171` | `#B42318` | Status                                                          |
| `control`        | `#6B7A93` | `#75829A` | Borders of inputs and controls                                  |
| `line`           | `#2B374B` | `#CBD3DF` | Decorative dividers only                                        |

The dark values you supplied are unchanged. I added `bench`, `on-accent`, `control`, `line` and the whole light theme.

**Contrast, calculated for each token on `bg`, `surface-1` and `surface-2`:** the lowest text result is 4.69:1 (`measure`, light) against a 4.5:1 requirement. The lowest control border is 3.15:1 against 3:1. `line` is below 3:1 in both themes, so it must never be the only sign that something is a control.

### Code

The code panel and the editor use the same four colours. Comments and punctuation use `fg-2`, everything else `fg`. They are tokens of their own, so they can change without changing an X-Ray layer.

| Token           | Dark      | Light     | Use                              |
| --------------- | --------- | --------- | -------------------------------- |
| `code-name`     | `#D9A4EA` | `#7A2E8E` | Selectors, at-rules and tags     |
| `code-property` | `#7DB4F0` | `#1D5FA8` | Properties and attributes        |
| `code-value`    | `#F0A46B` | `#9A450A` | Values in CSS                    |
| `code-string`   | `#8CCB7E` | `#2C6620` | Quoted text and attribute values |

The declaration a lesson is about is bold on `surface-2`, so it does not depend on colour.

### Box model layers

These follow the familiar browser developer tools colours, so what learners see here carries over to real debugging. Layers also carry a text label.

| Layer   | Dark      | Light     |
| ------- | --------- | --------- |
| Margin  | `#F0A46B` | `#9A450A` |
| Border  | `#E8CF6B` | `#6E5600` |
| Padding | `#8CCB7E` | `#2C6620` |
| Content | `#7DB4F0` | `#1D5FA8` |

The Flexbox X-Ray uses the content colour for items and the margin colour for margins, and adds three. Each has its own pattern or label. The axes are dashed lines in the text colour.

The Grid X-Ray uses the same colours and patterns. Line numbers stand at the top and left, sizes at the bottom and right. Columns and rows that the browser added to a template are hatched.

| Part          | Dark      | Light     | Drawn as         |
| ------------- | --------- | --------- | ---------------- |
| Line of items | `#D9A4EA` | `#7A2E8E` | Outline, "line"  |
| Free space    | `#6FD0C8` | `#0B6B66` | Dots             |
| Gap           | `#F59AC0` | `#A3195B` | Horizontal lines |

The other views use the same colours again. A solid line is measured, a dashed one is worked out from the CSS.

| View       | Drawn as                                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Position   | The box it is positioned against in the line colour, its place without position with dots, distances as rulers                    |
| Stacking   | Contexts with dashed outlines and the numbers of the list; what overlaps with a solid outline and "in front of it" or "behind it" |
| Cascade    | Nothing but the outline of the element                                                                                            |
| Overflow   | The edge of the box, what sticks out hatched, and an arrow where it scrolls                                                       |
| Responsive | The width of the page as a ruler, widths where a media query changes dashed, containers with their size                           |

## Type

- **Geist** for the interface, weights 400, 500 and 600.
- **JetBrains Mono** only for things that are code or measured values: property names, values, pixel sizes. A property lesson's title is in mono because the title _is_ code. A concept lesson, such as "Margin collapsing", uses Geist.

| Role                     | Size / line height                                    |
| ------------------------ | ----------------------------------------------------- |
| Page title               | 24 / 29                                               |
| Section title            | 18 / 26                                               |
| Lesson text              | 16 / 26, at most 70 characters wide                   |
| Interface text           | 14 / 21                                               |
| Ruler and overlay labels | 11; always repeated in readable text in the inspector |

Sizes are set in `rem` so browser text settings work. Labels use sentence case, not capitals.

## Space, shape, motion

- 4px base: 4, 8, 12, 16, 24, 32, 48.
- Radius 6 for controls, 8 for floating toolbars and dialogs, 0 for panels.
- Pointer targets are at least 32px on desktop and 44px on touch.
- Motion only shows a change the user caused: 120 ms for controls, 200 ms for panels. Nothing animates on page load or scroll. Reduced motion removes movement and keeps the state change.
- In lessons, the browser's own rendering of the CSS is the animation. We don't add tweening to the preview, because it would show behaviour CSS does not have.

## Workspace layout

```text
Desktop, 1280 and up
+--------------------------------------------------------------------------+
| StyleLab  Learn Lab Studios Practice     [Search]  [Mode]  theme settings |
+-----------+--------------------------------------------+-----------------+
| Module    | justify-content                            | Value           |
|  lessons  | One-sentence explanation                   |  flex-start  [] |
|  with     +--------------------------------------------+  center      [] |
|  progress | ruler 0    100    200    300               |  ...            |
|           |  +--------------------------------------+  | What happened   |
| Other     |  | live preview with measurements       |  |  284.9px left.. |
|  modules  |  +--------------------------------------+  | Works with      |
|           |               [X-Ray] [Compare] [680] [100%]|  gap  ----o--- |
|           +--------------------------------------------+                 |
|           | CSS  HTML  Computed  Diagnostics  History  |                 |
+-----------+--------------------------------------------+-----------------+

Tablet, 760 to 1279                 Phone, under 760
+-------------------------------+   +-----------------------+
| Bar                           |   | StyleLab     [Search] |
+-------------------+-----------+   | justify-content       |
| Preview           | Controls  |   +-----------------------+
|                   |           |   | Preview (stays put)   |
| Code tabs         |           |   +-----------------------+
+-------------------+-----------+   | Values, 44px rows     |
  Lessons open in a drawer          | What happened         |
                                    | Works with            |
                                    | Code                  |
                                    +-----------------------+
                                    | Learn Lab Studios Prac|
                                    +-----------------------+
```

On a phone the preview stays pinned while the controls scroll, so a change is always visible. On a screen lower than 640px it scrolls away instead, because it would leave no room for the controls. The code panel comes before the controls (K-14).

## Other key screens

```text
Learning home                               Curriculum explorer
+----------------------------------------+  +------------------------------------------+
| Continue: Justify content   [Continue] |  | [Filter by name]  Status [All v]         |
|  live miniature of your experiment     |  | Box model and sizing     14 of 18 ready  |
| Next in Flexbox: Align items           |  |   width        Ready     Widely available|
|                                        |  |   margin       Ready     Widely available|
| Explore a question                     |  | CSS Grid                  Planned        |
|  Why won't this item shrink?           |  |   subgrid      Planned   Newly available |
|  Margin or gap?                        |  +------------------------------------------+
+----------------------------------------+   Example numbers, not real progress

Comparison Arena                            CSS Detective
+----------------------------------------+  +------------------------------------------+
| Same width [on]   Same controls [off]  |  | The modal is hidden behind the header    |
| +----------------+ +----------------+  |  | Expected: the modal covers everything    |
| | A  flex        | | B  grid        |  |  | +------------------+  HTML / CSS         |
| |   preview      | |   preview      |  |  | | broken preview   |  editable           |
| +----------------+ +----------------+  |  | +------------------+                     |
| What differs: 3 items moved, measured  |  | What do you think is wrong? (optional)   |
| Choose A when...   Choose B when...    |  | [Check]  [Hint 1 of 3]  [Reset]          |
+----------------------------------------+  +------------------------------------------+
```

```text
Real-World Studio, one component            The inspector
+-----------------------------+----------+  +------------------------+
| Pricing table               | Inspector|  | Elements               |
| Save a copy  All components |          |  |  div.plans             |
+-----------------------------+          |  |   article.plan         |
|  live component, outlined   |          |  |    h2.name  Basic   <  |
|  where the pointer is       |          |  | Selected element       |
+-----------------------------+          |  |  .name, 3 elements     |
| [Click to select | to use]  |          |  |  [Reset this rule]     |
+-----------------------------+          |  | What you can change    |
| CSS  HTML  Computed         |          |  |  It has text.          |
+-----------------------------+----------+  |  v font-size      18px |
                                            +------------------------+
```

In the Studio a property is one row with the value the browser uses. Opening it shows its control, what happened and its links; one is open at a time. Every group of rows starts with the reason why it is there.

In the Comparison Arena both previews have the same size and stand side by side. On a phone one is shown at a time, and a switch changes between A and B. A side is always named with its letter and what it is. A box that differs has a dashed outline and a number, which is the number in the list. A line of code that differs has the sign ≠ and hidden words as well as a colour. When a value or an explanation is about one side only, it says which one.

The X-Ray has one list, "Show", for its views. In the inspector every fact stands under "Measured by the browser" or "Worked out from the CSS". Names of elements are buttons that select them. Below them, "In the drawing" explains each part with its pattern and turns it off.

The components have colours of their own, like the pages in lessons, so that nobody takes them for a part of StyleLab.

The home page shows no statistics. Its first element is whatever the learner was last working on.

## Writing

- Plain verbs and short sentences. Say what the browser did, then why.
- Numbers in explanations are measured. An explanation must agree with the overlay beside it. The first draft of the mockup said "every gap is the same" while the overlay showed 47.5 and 55.5, because the 8px `gap` is added between items but not at the edges. That kind of mismatch is treated as a bug, and it is tested.
- Errors say what is wrong and what to do: "`justify-content: middle` is not a valid value. Did you mean `center`?"
- An empty screen offers the next action.
- Text breaks its lines so that no single word is left on the last one (`text-wrap: pretty`).

## A lesson in the inspector

The question comes first, because it is worth nothing after the answer. Then the control, what happened, and the teaching. A warning that a feature works only in some browsers stands above everything else. Explorer shows "See it", "Why it works this way" and "Remember"; the other parts are closed until they are opened.

An example that shows a mistake must look wrong at a glance. If it does not, choose another size or text.

## Accessibility rules for every component

- An area that scrolls and may hold only text can be focused, so the keyboard can scroll it.
- Works by keyboard, with a 2px visible focus outline that sticky areas never cover.
- Lists of options on reading pages use the browser's own select; the workspace uses the styled one (D-25).
- Every drag has a non-drag alternative: number fields for sliders, arrow keys and buttons for panel edges and grid tracks.
- Overlays have a text equivalent, announced politely and at most once per completed change.
- Meaning never relies on colour alone.
- Tested at 200% text size and at 320px width.

## Where the direction came from

- **From your brief:** palette, fonts, canvas-first layout, the measured/inferred rule.
- **From the ui-ux-pro-max database:** dense dark workspace, 4.5:1 text minimum, visible focus, drag alternatives. I did not use its suggested green accent, text glow, scroll reveals or FAQ-style landing page, because they conflict with the brief.
- **From the frontend-design guidance:** one memorable element (the measured bench) with everything around it kept quiet.
