# Changelog

## Unreleased

- Phase 9: the Comparison Arena. 14 comparisons in six kinds, such as Flexbox or Grid, `margin` or `gap`, and a transition or an animation, each with the same HTML on both sides. What differs is numbered in both previews and listed with measured sizes, and lines of code that only one side has are marked. "Change both" makes one change on both sides and says before it when one side cannot use it. Both sides scroll together, start a movement together and are measured at five widths. The text says why they differ and when each one suits. Work from the Property Lab or the Studio can be compared with its original, and both sides are kept on the device. Controls for `position`, `top`, `right`, `bottom` and `left`.
- Phase 8: the Real-World Studio. 22 components in six categories, with search and a live picture of each. Select any element by clicking it or in a list, see the properties that matter for it and why, and change them in the element's own CSS rule. Reset one rule or everything. Every property opens in the Property Lab with the same component and the same work, and lessons and facts pages link to components that use the property. Controls for `font-size`, `font-weight`, `line-height`, `text-align`, `border-color` and `box-shadow`, and ten new experiments in the Property Lab.
- Changed: a Grid layout chosen while the track editor is open appears about a third faster.
- Fixed: the ruler beside the preview kept its old length when the code panel opened.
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
