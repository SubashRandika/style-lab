# Changelog

## Unreleased

- Topics in the curriculum open and close to show their lessons. The topic of the current page starts open.
- The code panel colours HTML and CSS, with the same colours as the editor. The declaration a lesson is about stands out in bold.
- Fixed: the editor did not colour a declaration whose value starts on the next line, such as `grid-template-areas`.
- Phase 7: Grid, which completes the first usable version. Fifteen lessons, from containers and items to `subgrid`, with fourteen examples from real pages, and a short note for `fit-tolerance`. An X-Ray for grid containers that draws the tracks, line numbers, names, gaps and free space. Editors for columns and rows and for a map of named areas, neither of which needs dragging. A control for the width of the preview. The welcome page also offers Grid.
- Fixed: the header and the main part of the app have a name, so a screen reader can tell them from those of the page in a preview.
- Phase 6: Flexbox. Fifteen lessons, from containers and items to items that refuse to shrink, with twelve examples from real pages, and short notes for the eight properties of the first Flexbox. An X-Ray for flex containers that draws both axes, lines, gaps and free space and measures how much every item grew or shrank. The welcome page asks where to start. Changes appear faster.
- Fixed: a control said that the browser uses 0 for `flex-grow` when the `flex` shorthand had set it.
- Fixed: search now shows the best answer for a known question first.
- Phase 5: the box model. Thirteen lessons, from the four layers of a box to margins that collapse, with examples from real pages, common mistakes, a comparison and a task that is checked by measuring. An X-Ray that draws the measured layers of any box, two versions side by side, questions that ask what a change will do before it is made, short notes for features with a better alternative, and a page that explains how to read a CSS rule.
- Changed: the first lesson is now "The box and its layers".
- Fixed: on a busy page, a dragged panel edge jumped back to an earlier position when released.
- Phase 4: the Property Lab. Eight experiments with a live, isolated preview; controls for choices, lengths, sides and colours; explanations with numbers measured in the browser, also for changes that do nothing; HTML and CSS editing; undo, redo and reset; work that is kept on the device, and named copies.
- Fixed: opening a list stopped the page in production builds.
- Phase 3: facts for 936 CSS features generated from public data packages, a page for each, a curriculum explorer with filters that can be shared, a page for every module, search that tolerates typing mistakes and understands problems such as "center a div", and a generated coverage tracker.
- Phase 2: page frame with navigation, search (Ctrl K), learning modes, collapsible and resizable panels that are remembered, home, welcome, settings and help screens, overviews of planned areas, and one sample lesson without its live preview.
- Phase 1: project setup, design tokens, light, dark and system themes, thirteen shared controls, a design-system page, tests, a JavaScript budget check and a CI workflow.
- Phase 0: product, architecture, design, curriculum and testing documents, plus a design mockup.
