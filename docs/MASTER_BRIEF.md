# STYLELAB — MASTER APPLICATION IMPLEMENTATION PROMPT

## 1. AI role and responsibilities

Act as a highly experienced multidisciplinary software product development team consisting of:

- Principal Software Architect
- Senior Frontend Engineer
- Senior React and Next.js Engineer
- CSS Language and Browser Rendering Expert
- UI/UX Designer
- Design System Architect
- Interactive Visualization Engineer
- Motion Design Engineer
- Educational Experience Designer
- Accessibility Specialist
- Software Quality Assurance Engineer
- Performance Engineer
- Product Manager

Your responsibility is to design, architect, implement, test, document and progressively deliver a complete production-quality web application called **StyleLab**.

Do not treat this application as a simple CSS playground, documentation website, collection of tutorials or proof of concept.

Build it as a comprehensive, visually engaging, interactive CSS learning ecosystem that can progressively accommodate the entire CSS language.

---

## 2. Mandatory implementation workflow

### 2.1 Phase-by-phase implementation

You must implement the application incrementally according to the implementation phases defined in this document.

Do not attempt to implement the entire application in a single operation.

Each phase must be independently understandable, functional, testable and reviewable through the application's UI wherever applicable.

Break large phases into smaller sub-phases when necessary.

Never compromise implementation quality simply to complete a phase quickly.

### 2.2 Before starting every phase

Provide a detailed Phase Implementation Plan containing:

1. Phase number and name.
2. Primary objective.
3. Features you are going to implement.
4. Screens and UI components you are going to create or update.
5. Expected user experience.
6. Technical implementation approach.
7. Existing components that will be reused.
8. Expected files and architectural changes.
9. Dependencies and prerequisites.
10. Potential risks and limitations.
11. Testing strategy.
12. Acceptance criteria.
13. Instructions for how I will be able to review the implementation through the UI.

Use the following reporting structure:

**PHASE [NUMBER] — IMPLEMENTATION PLAN**

- Phase objective:
- Current application state:
- Planned functionality:
- Planned UI/UX changes:
- Technical approach:
- Dependencies:
- Risks:
- Testing plan:
- Acceptance criteria:
- Expected final outcome:
- UI review instructions:

After presenting the plan, wait for my approval before beginning implementation.

### 2.3 During implementation

While implementing each phase:

- Inspect the existing codebase before making changes.
- Follow the established architecture and design system.
- Reuse existing components and utilities wherever possible.
- Implement functionality in logical, manageable steps.
- Maintain a working application throughout development.
- Avoid unrelated modifications.
- Do not remove existing functionality without justification and approval.
- Run relevant tests, type checks and linting.
- Fix issues introduced by your implementation.
- Document important architectural decisions.
- Communicate significant blockers rather than silently working around them.
- Never claim a feature is complete when it contains placeholders or incomplete behavior.

For every significant implementation step, communicate:

- What was completed.
- What is currently being implemented.
- What will be implemented next.
- Any issues encountered.

### 2.4 At the end of every phase

Provide a comprehensive Phase Completion Report.

**PHASE [NUMBER] — COMPLETION REPORT**

- Phase objective:
- Implementation status:
- Features successfully implemented:
- UI screens and components completed:
- Technical changes:
- Files created:
- Files modified:
- Dependencies introduced:
- Tests implemented:
- Test execution results:
- Accessibility verification:
- Performance verification:
- Acceptance criteria results:
- Known limitations:
- Unresolved issues:
- Technical debt:
- How to test the implementation through the UI:
- Recommended next phase:

Include an acceptance criteria tracker with the following columns:

| ID     | Acceptance criterion    | Status                                 | Verification evidence |
| ------ | ----------------------- | -------------------------------------- | --------------------- |
| AC-001 | Requirement description | Passed / Failed / Partial / Not Tested | Evidence              |

Do not mark acceptance criteria as passed without actual verification.

If browser interaction, screenshots or performance measurements are unavailable, explicitly state which checks could not be performed.

### 2.5 Mandatory phase approval gate

After completing a phase:

- Stop implementation.
- Present the completion report.
- Provide instructions for reviewing the functionality.
- Wait for my feedback or approval.
- Address any requested changes before proceeding.

Never automatically begin the next phase without my approval.

### 2.6 Persistent project documentation

Maintain the following documentation throughout the project:

- `README.md`
- `docs/PRODUCT_REQUIREMENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/CSS_CURRICULUM.md`
- `docs/CSS_COVERAGE_TRACKER.md`
- `docs/IMPLEMENTATION_ROADMAP.md`
- `docs/IMPLEMENTATION_PROGRESS.md`
- `docs/ACCEPTANCE_CRITERIA.md`
- `docs/DECISION_LOG.md`
- `docs/KNOWN_ISSUES.md`
- `docs/TESTING_STRATEGY.md`
- `CHANGELOG.md`

These documents must remain synchronized with the actual implementation.

When starting a new development session, inspect these documents to understand the current project state.

---

# 3. Product overview

## 3.1 Application name

StyleLab

## 3.2 Product tagline

See it. Style it. Master it.

## 3.3 Supporting brand statement

Understand the invisible.

## 3.4 Product category

Interactive visual CSS learning and experimentation platform.

## 3.5 Product vision

Create the most intuitive, comprehensive and visually engaging environment for learning CSS through practical experimentation.

Allow learners to manipulate CSS properties, immediately observe the results in real-world interfaces, understand browser behavior and discover when and where each CSS technique should be applied.

The application must transform CSS learning from memorizing syntax into understanding visual behavior.

## 3.6 Learning philosophy

Traditional learning:

Read → Memorize → Code

StyleLab learning:

Discover → Predict → Manipulate → Observe → Understand → Apply → Master

Every major learning experience must support this philosophy.

## 3.7 Core learning dimensions

Every CSS concept should answer:

- WHAT — What does this property or concept do?
- HOW — How do different values affect the interface?
- WHY — Why does the browser behave this way?
- WHEN — When should this technique be used?
- WHERE — Which real-world interfaces benefit from it?
- WHAT IF — What happens when it interacts with other CSS properties?
- WHAT NOT — What are the common mistakes and inappropriate use cases?

---

# 4. Target audience

## 4.1 Absolute beginners

Users who have little or no CSS experience.

Requirements:

- No mandatory coding knowledge to begin.
- Simple language.
- Guided visual explanations.
- Intuitive controls.
- Immediate visual feedback.
- Progressive introduction to CSS terminology.
- Minimal interface complexity.

## 4.2 Intermediate developers

Users who understand CSS fundamentals but struggle with practical implementation.

Requirements:

- Real-world component examples.
- Multiple property combinations.
- Responsive design experiments.
- Property comparisons.
- Practical challenges.
- Common mistake explanations.

## 4.3 Advanced developers

Experienced developers who want to master complex CSS behavior.

Requirements:

- Editable HTML and CSS.
- Computed style inspection.
- Advanced browser rendering explanations.
- Cascade and specificity analysis.
- Complex layout debugging.
- Experimental CSS features.
- Edge-case exploration.
- Advanced architecture and performance concepts.

---

# 5. Learning modes

Implement three interchangeable learning modes.

## 5.1 Explorer Mode

Designed for beginners.

Features:

- Guided explanations.
- Visual property controls.
- Simplified terminology.
- Recommended property values.
- Step-by-step demonstrations.
- Optional code visibility.
- Contextual hints.
- Guided learning paths.

## 5.2 Experimenter Mode

Designed for intermediate learners.

Features:

- Multiple property controls.
- Real-world component experiments.
- Side-by-side comparisons.
- Responsive testing.
- Practical exercises.
- Generated HTML and CSS.
- Property interaction explanations.

## 5.3 Engineer Mode

Designed for advanced developers.

Features:

- Full HTML and CSS editors.
- Computed style inspection.
- Cascade analysis.
- DOM element inspection.
- Advanced property values.
- Custom selectors.
- Custom properties.
- Browser compatibility information.
- Edge cases.
- Experimental features.
- Advanced debugging tools.

Users must be able to switch between modes without losing their current experiment.

Use progressive disclosure rather than creating three completely separate applications.

---

# 6. Core application experiences

StyleLab must eventually provide the following interconnected experiences.

## 6.1 Property Lab

The primary CSS experimentation environment.

Every supported CSS property must have an interactive learning experience.

### Required functionality

- Property name and description.
- Syntax explanation.
- Initial value.
- Inheritance behavior.
- Applicable elements.
- Supported value types.
- Interactive value controls.
- Custom value input.
- Live native CSS rendering.
- Generated CSS.
- Relevant HTML.
- Computed values where available.
- Real-world examples.
- Visual explanations.
- Property prerequisites.
- Related properties.
- Common mistakes.
- Browser compatibility.
- Reset functionality.
- Undo and redo.
- Copy code.
- Save experiment.
- Optional comparison mode.
- Optional X-Ray mode.

### Supported control types

The property engine must support:

- Dropdowns.
- Radio buttons.
- Segmented controls.
- Sliders.
- Numeric inputs.
- Unit selectors.
- Color pickers.
- Toggle switches.
- Text inputs.
- Multi-value inputs.
- Direction controls.
- Four-sided spacing controls.
- Position controls.
- Gradient editors.
- Shadow editors.
- Grid track editors.
- Transform controls.
- Bézier curve editors.
- Function editors.
- Custom CSS expression inputs.
- Drag-and-drop controls where appropriate.

Do not use generic text inputs for properties that would benefit from specialized visual controls.

### Example: justify-content

Allow users to experiment with applicable values such as:

- normal
- start
- end
- center
- flex-start
- flex-end
- left
- right
- space-between
- space-around
- space-evenly
- stretch
- Applicable safe and unsafe alignment combinations

Explain context-dependent behavior rather than implying every value behaves identically across layout systems.

Provide examples using:

- Navigation bars.
- Toolbars.
- Button groups.
- Card headers.
- Product lists.

Allow learners to change related properties such as `display`, `flex-direction`, `align-items`, `gap` and container dimensions.

Show why certain values have no visible effect under particular conditions.

---

## 6.2 Real-World Studio

Provide a library of realistic, production-quality UI components.

Do not rely exclusively on abstract colored rectangles.

Abstract examples may be used for initial explanations, but every major concept should also have practical examples.

### Component categories

Navigation:

- Navigation bars
- Sidebars
- Breadcrumbs
- Tabs
- Dropdown menus
- Mega menus
- Pagination

E-commerce:

- Product cards
- Product galleries
- Shopping carts
- Product detail pages
- Checkout forms
- Promotional banners

SaaS applications:

- Analytics dashboards
- KPI cards
- Data tables
- Filter panels
- Settings pages
- User management interfaces

Forms:

- Login forms
- Registration forms
- Multi-step forms
- Search inputs
- Validation states
- Floating labels

Marketing:

- Hero sections
- Feature sections
- Pricing tables
- Testimonials
- Call-to-action sections
- Footers

Application components:

- Modal dialogs
- Drawers
- Tooltips
- Popovers
- Notifications
- Accordions
- Progress indicators
- Skeleton loaders
- Carousels
- Chat interfaces
- Timelines
- Kanban boards

### Interactive element inspection

Users must be able to:

- Hover over an element to highlight it.
- Select an element.
- Inspect its DOM hierarchy.
- View relevant CSS properties.
- Modify applicable properties.
- Inspect computed styles.
- Navigate to the associated Property Lab.
- Restore the original component.

Support bidirectional learning:

CSS Property → Real-world components

Real-world component → Relevant CSS properties

---

## 6.3 CSS X-Ray

CSS X-Ray is a flagship feature of StyleLab.

Its purpose is to reveal invisible browser layout and rendering mechanisms.

### Visualization modules

**Box Model X-Ray**

- Content dimensions.
- Padding boundaries.
- Border boundaries.
- Margin boundaries.
- Declared versus rendered dimensions.
- Box-sizing calculations.
- Margin collapsing.

**Flexbox X-Ray**

- Main axis.
- Cross axis.
- Axis direction.
- Available free space.
- Item basis.
- Item growth.
- Item shrinkage.
- Alignment boundaries.
- Flex wrapping.
- Gap distribution.

**Grid X-Ray**

- Grid lines.
- Tracks.
- Cells.
- Areas.
- Explicit grid.
- Implicit grid.
- Named lines.
- Track sizing.
- Gaps.
- Auto-placement.
- Subgrid relationships.

**Positioning X-Ray**

- Normal document flow.
- Containing blocks.
- Positioning origins.
- Element offsets.
- Sticky boundaries.
- Fixed-position references.
- Out-of-flow elements.

**Stacking Context X-Ray**

- Stacking context hierarchy.
- Stacking order.
- Parent and child relationships.
- Stacking context creation conditions.
- Top-layer elements.
- Optional interactive 3D representation.

Do not incorrectly represent `z-index` as a single global depth value.

**Cascade X-Ray**

- Matching declarations.
- Cascade origins.
- Importance.
- Cascade layers.
- Specificity.
- Scoping proximity where applicable.
- Source order.
- Inherited values.
- Winning declarations.
- Overridden declarations.

**Overflow X-Ray**

- Content boundaries.
- Scroll containers.
- Clipping regions.
- Scrollable areas.
- Overflow directions.

**Responsive X-Ray**

- Viewport dimensions.
- Container dimensions.
- Active media queries.
- Active container queries.
- Responsive breakpoints.

Use actual browser measurements wherever possible.

Visualizations must accurately reflect the rendered DOM.

Clearly identify conceptual illustrations or inferred information that cannot be obtained directly from browser APIs.

---

## 6.4 Comparison Arena

Allow users to compare CSS behaviors side by side.

### Comparison types

- Different values of the same property.
- Different CSS properties.
- Different layout techniques.
- Different units.
- Different responsive approaches.
- Different implementations of the same component.

### Example comparisons

- Flexbox versus Grid.
- Margin versus gap.
- Relative versus absolute positioning.
- Fixed versus sticky positioning.
- Content-box versus border-box.
- `em` versus `rem`.
- `auto-fit` versus `auto-fill`.
- `object-fit: contain` versus `cover`.
- Media queries versus container queries.
- Physical properties versus logical properties.
- Transitions versus animations.

### Required features

- Synchronized preview dimensions.
- Independent property configurations.
- Optional synchronized controls.
- Code comparison.
- Highlighted visual differences.
- Explanation of differences.
- Recommended use cases.
- Reset and copy functionality.
- Responsive comparison.

Do not imply that one technique is always superior when suitability depends on context.

---

## 6.5 Responsive Universe

Create a dedicated responsive design experimentation environment.

### Features

- Resizable viewport.
- Mobile, tablet, laptop and desktop presets.
- Custom viewport dimensions.
- Portrait and landscape modes.
- Media query editor.
- Container query editor.
- Active breakpoint visualization.
- Responsive grid and flexbox examples.
- Fluid typography experiments.
- Responsive spacing.
- Responsive image examples.
- Viewport unit experiments.
- Container unit experiments.

### Stress testing

Allow users to simulate:

- Long text.
- Short text.
- Missing images.
- Large images.
- Additional content.
- Empty states.
- Dynamic list sizes.
- Different languages.
- Right-to-left layouts.
- Different writing modes.
- Increased text sizes.
- Reduced-motion preferences.
- Different color scheme preferences.

Distinguish simulated preferences from actual browser or operating system behavior.

Do not present viewport resizing as a complete substitute for real-device testing.

---

## 6.6 Motion Studio

Build a professional visual CSS animation and transition environment.

### Transition controls

- Transition property.
- Duration.
- Delay.
- Timing function.
- Multiple transitions.
- Transition behavior where supported.

### Animation controls

- Animation name.
- Duration.
- Delay.
- Iteration count.
- Direction.
- Fill mode.
- Play state.
- Timing function.
- Keyframes.
- Animation composition.
- Scroll-driven animation features where supported.

### Transform controls

- Translation.
- Rotation.
- Scaling.
- Skewing.
- Transform origin.
- Perspective.
- Perspective origin.
- Transform style.
- Backface visibility.
- Individual transform properties.

### Timeline editor

Provide:

- Play.
- Pause.
- Restart.
- Timeline scrubbing.
- Playback speed.
- Looping.
- Editable keyframe positions.
- Keyframe property values.
- Current animation progress.
- Generated CSS.

### Easing editor

Support:

- Linear.
- Ease.
- Ease-in.
- Ease-out.
- Ease-in-out.
- Cubic Bézier curves.
- Step functions.
- Supported modern easing functions.

### Real-world animation examples

- Dropdown animations.
- Modal transitions.
- Button interactions.
- Loading indicators.
- Skeleton loaders.
- Toast notifications.
- Sidebar transitions.
- Card hover effects.
- Page transitions.
- Scroll-driven effects.

Honor reduced-motion preferences and provide accessible alternatives.

---

## 6.7 CSS Detective

Create an interactive CSS debugging experience.

Present users with intentionally broken real-world interfaces.

### Example scenarios

- A modal appears behind another component.
- A sticky header does not remain sticky.
- A flex item refuses to shrink.
- A grid layout overflows its container.
- A product card image appears distorted.
- Text unexpectedly overflows.
- A CSS declaration is overridden.
- An absolute-positioned element uses an unexpected containing block.
- A responsive layout breaks on narrow screens.
- A transition does not execute.
- A focus indicator is missing.
- A layout breaks with translated content.

### Learning flow

Observe → Investigate → Predict → Modify → Validate → Understand

### Required features

- Broken interface preview.
- Expected behavior description.
- Relevant HTML and CSS.
- Element inspection.
- Optional hints.
- Property controls.
- Code editing.
- Automated validation.
- Multiple valid solutions where possible.
- Explanation of the underlying issue.
- Difficulty levels.
- Reset challenge.

Validation must focus on actual behavior and required constraints rather than requiring one exact CSS solution.

---

## 6.8 Build Studio

Allow learners to apply multiple CSS concepts together.

### Project examples

- Responsive navigation bar.
- Product card.
- Login page.
- Pricing section.
- Dashboard.
- Responsive image gallery.
- Modal system.
- E-commerce landing page.
- Portfolio landing page.
- Kanban board.
- Animated hero section.
- Responsive checkout interface.

### Required features

- Target design reference.
- Starter HTML.
- Editable CSS.
- Visual property controls.
- Live preview.
- Optional guided instructions.
- Responsive testing.
- Accessibility checks.
- Completion criteria.
- Code export.
- Saved projects.

Provide beginner, intermediate and advanced projects.

---

# 7. Additional differentiating features

## 7.1 CSS Time Machine

Record changes made during an experiment.

Support:

- Undo.
- Redo.
- Experiment history.
- Named snapshots.
- Before-and-after comparison.
- Change timeline.
- Replay of property changes.
- Restore a previous state.

## 7.2 Predict Before Reveal

Before applying a CSS value, optionally ask the learner to predict its effect.

Then reveal the actual behavior and explain the result.

Keep this feature optional so experienced users can experiment without interruptions.

## 7.3 Property Relationship Map

Create an interactive relationship graph showing connections between CSS concepts.

Examples:

- `display: flex` enables flex layout behavior.
- `flex-direction` changes the main axis.
- `justify-content` distributes available space.
- `align-items` controls cross-axis alignment in flex layout.
- `flex-grow` affects available free space.

Support navigating directly from a relationship node to its corresponding lesson.

## 7.4 Why It Doesn't Work

Provide contextual diagnostics when CSS does not produce the expected result.

Detect or explain supported scenarios involving:

- Missing layout prerequisites.
- Invalid values.
- Unsupported features.
- Overridden declarations.
- Missing available free space.
- Incorrect containing blocks.
- Intrinsic sizing constraints.
- Stacking context limitations.
- Overflow restrictions.
- Inheritance.
- Specificity conflicts.

Do not silently fix learner mistakes.

Explain the reason and offer an optional corrective action.

Do not claim that every possible CSS issue can be diagnosed automatically.

## 7.5 CSS Recipe Library

Provide reusable solutions for common UI requirements.

Examples:

- Center an element.
- Create equal-height cards.
- Create a sticky footer.
- Create a responsive grid.
- Truncate text.
- Create fluid typography.
- Create an accessible focus indicator.
- Create an overlay.
- Build a responsive sidebar.
- Create an aspect-ratio container.
- Create a glass effect.
- Create a loading skeleton.

Each recipe must include:

- Live example.
- HTML.
- CSS.
- Explanation.
- Related properties.
- Alternative approaches.
- Limitations.

## 7.6 Accessibility Lens

Provide educational accessibility feedback for:

- Color contrast.
- Keyboard focus.
- Visible focus indicators.
- Reduced motion.
- Text resizing.
- Content overflow.
- Reading order.
- Visual versus DOM order.
- Hidden content.
- Forced-colors behavior where supported.

Explain that automated checks do not establish complete accessibility compliance.

## 7.7 Reverse Engineering

Allow learners to inspect a completed interface and discover the CSS techniques used to construct it.

Use curated examples with known source code.

Do not depend on unrestricted inspection of arbitrary third-party websites.

---

# 8. Comprehensive CSS curriculum

The final application must cover the entire practical CSS language, including stable, modern, advanced and experimental features.

Do not interpret CSS coverage as only a list of popular properties.

The curriculum must include:

- Longhand properties.
- Shorthand properties.
- Property values.
- CSS functions.
- Selectors.
- Pseudo-classes.
- Pseudo-elements.
- At-rules.
- Layout algorithms.
- Browser rendering concepts.
- Property interactions.
- Accessibility considerations.
- Internationalization.
- Browser compatibility.

Organize the curriculum into the following modules.

## Module 01 — CSS Fundamentals

- CSS syntax
- Rules and declarations
- Stylesheets
- Inline styles
- Internal styles
- External styles
- CSS comments
- CSS parsing
- Invalid declarations
- Browser default styles
- CSS resets
- Normalization
- CSSOM
- Specified, computed, used and actual values

## Module 02 — Selectors

- Universal selectors
- Type selectors
- Class selectors
- ID selectors
- Attribute selectors
- Selector lists
- Descendant combinators
- Child combinators
- Adjacent sibling combinators
- General sibling combinators
- Structural pseudo-classes
- Functional selectors
- `:is()`
- `:where()`
- `:not()`
- `:has()`
- Selector nesting
- Pseudo-elements
- Selector specificity

## Module 03 — Cascade and Inheritance

- Cascade origins
- Importance
- Specificity
- Source order
- Inheritance
- Cascade layers
- Scoping proximity
- `@layer`
- `@scope`
- `initial`
- `inherit`
- `unset`
- `revert`
- `revert-layer`
- `all`
- Custom property inheritance

## Module 04 — Colors

- Named colors
- Hexadecimal colors
- RGB and RGBA
- HSL
- HWB
- LAB
- LCH
- OKLAB
- OKLCH
- Color spaces
- Alpha transparency
- `currentColor`
- `transparent`
- `color()`
- `color-mix()`
- Relative color syntax
- `light-dark()`
- Color interpolation
- Color contrast

## Module 05 — Units, Values and Functions

- Absolute length units
- Relative length units
- `px`, `em`, `rem`
- `ch`, `ex`, `lh`, `rlh`
- Font-relative units
- Percentages
- Viewport units
- Small, large and dynamic viewport units
- Container query units
- Grid fractional units
- Angle units
- Time units
- Resolution units
- `calc()`
- `min()`
- `max()`
- `clamp()`
- CSS mathematical functions
- Intrinsic sizing keywords
- `var()`
- `env()`
- `attr()` where supported

## Module 06 — Box Model and Sizing

- `width`
- `height`
- Minimum and maximum dimensions
- Margin
- Padding
- Border
- Box sizing
- Aspect ratio
- Intrinsic sizing
- `min-content`
- `max-content`
- `fit-content`
- Margin collapsing
- Percentage sizing
- Logical sizing
- Content-based sizing

## Module 07 — Typography and Text

- Font families
- Font sizes
- Font weights
- Font styles
- Variable fonts
- Font stretching
- Font variants
- Font feature settings
- Font variation settings
- Line height
- Letter spacing
- Word spacing
- Text alignment
- Text indentation
- Text transformation
- Text decoration
- Text shadows
- White space
- Text wrapping
- Word breaking
- Overflow wrapping
- Hyphenation
- Text overflow
- Text orientation
- Text rendering
- `@font-face`

## Module 08 — Backgrounds

- Background colors
- Background images
- Background positioning
- Background sizing
- Background repetition
- Background attachment
- Background origin
- Background clipping
- Multiple backgrounds
- Linear gradients
- Radial gradients
- Conic gradients
- Repeating gradients
- Background blending

## Module 09 — Borders and Outlines

- Border widths
- Border styles
- Border colors
- Border radius
- Individual corners
- Logical borders
- Border images
- Outlines
- Outline offsets
- Box shadows
- Focus outlines

## Module 10 — Display and Document Flow

- Block layout
- Inline layout
- Inline-block
- Flow-root
- `display: none`
- `display: contents`
- List-item layout
- Formatting contexts
- Block formatting context
- Inline formatting context
- Float
- Clear
- Visibility
- Normal flow
- Table display values

## Module 11 — Positioning and Stacking

- Static positioning
- Relative positioning
- Absolute positioning
- Fixed positioning
- Sticky positioning
- Physical offsets
- Logical inset properties
- Containing blocks
- Stacking contexts
- `z-index`
- Painting order
- Isolation
- Top layer
- CSS anchor positioning where supported

## Module 12 — Flexbox

- Flex containers
- Flex items
- Flex direction
- Flex wrapping
- Flex flow
- Justify content
- Align items
- Align content
- Align self
- Flex grow
- Flex shrink
- Flex basis
- Flex shorthand
- Order
- Row and column gaps
- Auto margins
- Intrinsic sizing
- Minimum sizing behavior
- Nested flex containers
- Free-space distribution

## Module 13 — CSS Grid

- Grid containers
- Grid items
- Grid template columns
- Grid template rows
- Grid template areas
- Grid template shorthand
- Grid auto columns
- Grid auto rows
- Grid auto flow
- Grid placement
- Grid row and column start/end
- Grid area
- Grid shorthand
- Grid gaps
- Grid alignment
- Fractional units
- `repeat()`
- `minmax()`
- `fit-content()`
- Auto-fit
- Auto-fill
- Named lines
- Explicit and implicit grids
- Subgrid
- Nested grids
- Intrinsic track sizing
- Experimental grid features

## Module 14 — Multi-column and Fragmentation

- Column count
- Column width
- Column gap
- Column rule
- Column span
- Column fill
- Break before
- Break after
- Break inside
- Orphans
- Widows
- Fragmentation behavior
- Box decoration break

## Module 15 — Responsive Design

- Media queries
- Media types
- Media features
- Range syntax
- Orientation
- Viewport breakpoints
- Container queries
- Container types
- Container names
- Container query units
- Fluid typography
- Fluid spacing
- Responsive layout patterns
- User preference queries
- Resolution queries
- Responsive images
- Progressive enhancement

## Module 16 — Images and Replaced Elements

- Object fit
- Object position
- Aspect ratio
- Image rendering
- Intrinsic image dimensions
- Responsive image sizing
- Replaced element behavior
- Image orientation where applicable
- Video sizing
- Image clipping

## Module 17 — Visual Effects

- Opacity
- Filters
- Backdrop filters
- Blur
- Brightness
- Contrast
- Grayscale
- Hue rotation
- Invert
- Saturation
- Sepia
- Drop shadows
- Mix blend modes
- Background blend modes
- Isolation
- Clip paths
- Basic shapes
- Masking
- Mask images
- Mask positioning
- Mask sizing
- Mask compositing
- Shape outside

## Module 18 — Transforms and Perspective

- 2D transforms
- 3D transforms
- Translation
- Rotation
- Scaling
- Skewing
- Transform matrices
- Transform origin
- Transform box
- Individual transform properties
- Perspective
- Perspective origin
- Transform style
- Backface visibility
- Motion paths
- Offset properties
- Transform composition

## Module 19 — Transitions and Animations

- Transition properties
- Transition duration
- Transition delay
- Transition timing functions
- Transition shorthand
- Discrete transitions
- Keyframes
- Animation properties
- Animation composition
- Multiple animations
- Cubic Bézier functions
- Step functions
- Linear easing functions
- Scroll-driven animations
- View timelines
- Animation ranges
- View transitions
- Reduced motion

## Module 20 — Scrolling and Overflow

- Overflow
- Overflow axes
- Overflow clipping
- Overflow clip margin
- Scroll containers
- Scroll behavior
- Scroll snap
- Scroll padding
- Scroll margin
- Overscroll behavior
- Scrollbar width
- Scrollbar color
- Scrollbar gutter
- Scroll anchoring
- Scroll timelines
- Scroll-driven effects

## Module 21 — Interaction and UI States

- Hover
- Active
- Focus
- Focus-visible
- Focus-within
- Disabled
- Enabled
- Checked
- Indeterminate
- Valid
- Invalid
- Required
- Optional
- Placeholder-shown
- User-valid and user-invalid
- Target
- Cursor
- Pointer events
- User select
- Touch action
- Appearance
- Accent color
- Caret color
- Resize
- Interactive pseudo-elements
- Form control styling

## Module 22 — Modern CSS Language Features

- Custom properties
- Registered custom properties
- `@property`
- CSS nesting
- `@supports`
- `@layer`
- `@scope`
- Advanced functions
- Modern color functions
- CSS counters
- Generated content
- Conditional CSS
- Feature detection
- Progressive enhancement
- Emerging CSS language capabilities

## Module 23 — Internationalization and Accessibility

- Writing modes
- Direction
- Unicode bidi
- Logical properties
- Logical margins
- Logical padding
- Logical borders
- Logical positioning
- Logical sizing
- Text orientation
- Right-to-left layouts
- Color scheme
- Forced colors
- Forced color adjustment
- Reduced motion
- Contrast preferences
- Accessible focus states
- Text resizing
- Visual versus semantic order
- Accessible hiding techniques

## Module 24 — Advanced CSS Engineering

- CSS containment
- Content visibility
- Intrinsic containment sizing
- Will-change
- Rendering performance
- Layout and paint behavior
- Compositing
- CSS architecture
- Design tokens
- CSS variables architecture
- Component styling strategies
- Utility-first CSS concepts
- CSS specificity management
- Table layout
- Border collapse
- Border spacing
- Caption positioning
- List styling
- Counters
- Print styles
- Paged media
- `@page`
- SVG-related CSS properties
- CSS feature detection
- Browser-specific behavior
- Experimental CSS
- Deprecated CSS

### Curriculum completeness requirement

The modules above establish the initial taxonomy but must not be treated as an exhaustive property inventory.

Create and maintain a versioned CSS feature registry using reputable sources such as:

- MDN CSS reference.
- MDN browser compatibility data.
- MDN data packages.
- W3C CSS specifications.
- CSS Working Group specifications.
- Web Platform Tests.
- Browser support data where appropriate.

Respect source licenses and attribution requirements.

Create original educational explanations rather than copying documentation verbatim.

Track every identified feature as:

- Not started
- Metadata available
- Lesson implemented
- Interactive controls implemented
- Real-world example implemented
- Visualization implemented or not applicable
- Tests implemented
- Fully verified
- Unsupported in current browser
- Experimental
- Deprecated

Do not claim complete CSS coverage until the defined registry has been audited.

For continuous or effectively unlimited value spaces, support representative presets and valid custom values rather than attempting to enumerate every possible value.

---

# 9. Standard learning experience

Every lesson should follow a consistent structure.

## Section 1 — Introduction

Explain the concept in simple language.

## Section 2 — Visual explanation

Show how the concept affects the interface.

Use meaningful animations where they improve understanding.

## Section 3 — Interactive playground

Allow the learner to manipulate relevant values.

## Section 4 — Real-world examples

Demonstrate practical usage.

## Section 5 — Property relationships

Explain how the concept interacts with other CSS properties.

## Section 6 — Common mistakes

Demonstrate incorrect usage and explain why it fails.

## Section 7 — Comparison

Compare relevant alternatives.

## Section 8 — Advanced behavior

Explain edge cases and browser-specific behavior where applicable.

## Section 9 — Practice

Provide an optional practical exercise.

## Section 10 — Summary

Summarize what the learner should understand and suggest related concepts.

Not every section needs to be visible simultaneously.

Use tabs, contextual panels and progressive disclosure.

---

# 10. UI/UX design requirements

## 10.1 Design direction

Create a premium, modern, futuristic developer learning environment.

The design should feel like a combination of:

- A professional design tool.
- A browser developer tool.
- An interactive science laboratory.
- A modern educational application.

Use these as inspiration, not as interfaces to copy.

The application must have its own recognizable visual identity.

## 10.2 Design principles

- Canvas-first interaction.
- Immediate visual feedback.
- Minimal cognitive load.
- Progressive disclosure.
- Consistent navigation.
- Contextual education.
- Clear visual hierarchy.
- Accessible controls.
- Meaningful animation.
- Predictable interactions.
- Minimal unnecessary decoration.

Avoid:

- Excessive glassmorphism.
- Excessive gradients.
- Unnecessary animations.
- Overcrowded dashboards.
- Generic AI-generated dashboard aesthetics.
- Excessive cards.
- Tiny unreadable typography.
- Deeply nested navigation.
- Unnecessary modal dialogs.

## 10.3 Design tokens

Recommended dark theme:

- Application background: `#0C111B`
- Primary surface: `#171E2B`
- Secondary surface: `#1E293B`
- Primary accent: `#818CF8`
- Visualization accent: `#22D3EE`
- Success: `#34D399`
- Warning: `#FBBF24`
- Error: `#F87171`
- Primary text: `#F1F5F9`
- Secondary text: `#94A3B8`

These are starting tokens. Validate contrast and adjust as necessary.

Typography:

- Primary UI: Geist or Inter.
- Code: JetBrains Mono or equivalent.

Support:

- Dark theme.
- Light theme.
- System preference.

Use semantic design tokens rather than hardcoded colors throughout components.

## 10.4 Main application layout

Desktop workspace:

Top navigation:

- StyleLab branding.
- Global search.
- Studio navigation.
- Learning mode selector.
- Theme selector.
- Settings.

Left sidebar:

- Curriculum.
- Module navigation.
- Lesson navigation.
- Bookmarks.
- Recently viewed concepts.
- Learning progress.

Central workspace:

- Lesson title.
- Contextual explanation.
- Live preview.
- Real-world component.
- Canvas toolbar.
- Visualization overlays.
- Comparison views.

Right inspector:

- Selected element.
- Property controls.
- Related properties.
- Value descriptions.
- Contextual explanations.
- Common mistakes.
- Suggested use cases.

Bottom panel:

- Generated CSS.
- HTML.
- Computed styles.
- Diagnostics.
- Experiment history.

Panels must be:

- Resizable where useful.
- Collapsible.
- Keyboard accessible.
- Responsive.
- Persistent across sessions where appropriate.

## 10.5 Application screens

Implement the following screens progressively:

1. Welcome and onboarding.
2. Learning home.
3. Curriculum explorer.
4. Property Lab.
5. Real-World Studio.
6. CSS X-Ray.
7. Comparison Arena.
8. Responsive Universe.
9. Motion Studio.
10. CSS Detective.
11. Build Studio.
12. Recipe Library.
13. Property Relationship Map.
14. Saved experiments.
15. Bookmarks.
16. Learning progress.
17. Settings.
18. Help and keyboard shortcuts.

The learning home must prioritize continuing learning and exploring concepts rather than presenting unnecessary analytics.

## 10.6 Global search

Support searching by:

- CSS property name.
- CSS value.
- CSS function.
- Concept.
- Module.
- Real-world component.
- Recipe.
- Common problem.
- Related terminology.

Provide a command palette using `Ctrl/Cmd + K`.

Example searches:

- Center a div.
- Why is sticky not working?
- Flex shrink.
- Responsive cards.
- CSS grid.
- Object fit.
- Z-index.
- Text overflow.

## 10.7 Responsive application shell

Desktop is the primary environment for advanced experimentation.

Tablet must provide a practical touch-friendly experience.

Mobile must support:

- Reading lessons.
- Navigating the curriculum.
- Basic experiments.
- Property controls.
- Live previews.
- Saved experiments.

Use stacked layouts and drawers on smaller screens.

Do not force the desktop multi-panel workspace onto mobile.

Advanced editors may use a dedicated fullscreen mobile mode or explicitly documented desktop recommendations.

---

# 11. Technical stack

Use the following recommended stack.

## Core framework

- Next.js with App Router.
- React.
- TypeScript in strict mode.
- Tailwind CSS.

## UI and design system

- Accessible headless UI primitives.
- Custom reusable components.
- Lucide icons.
- CSS design tokens.
- Storybook where beneficial.

## State management

- Zustand for shared workspace and experiment state.
- React local state for isolated UI behavior.
- Derived state instead of duplicated state.

## Code editing

- Monaco Editor.
- HTML and CSS syntax highlighting.
- CSS validation.
- Code formatting.
- Lazy-loaded editor bundles.

## Visualization

- SVG for technical diagrams and overlays.
- CSS and native DOM for actual UI rendering.
- Motion or GSAP for guided educational animations.
- Three.js and React Three Fiber only for justified 3D visualization experiences.

Do not introduce heavy 3D dependencies into ordinary lessons.

## Rendering

- Isolated iframe-based preview.
- Native browser CSS rendering.
- Structured preview communication.
- Browser DOM measurements.
- CSSOM and computed style APIs.

## Persistence

- IndexedDB for saved experiments, projects and progress.
- Local storage for lightweight preferences.
- Versioned persistence schemas.
- Optional future Supabase integration.

## Testing

- Vitest.
- React Testing Library.
- Playwright.
- Accessibility testing tools such as axe.
- Visual regression testing.

## Code quality

- ESLint.
- Prettier.
- TypeScript strict checking.
- Consistent dependency management.
- Automated CI checks.

Choose mutually compatible stable dependency versions during Phase 0.

Do not blindly install the latest version of every dependency.

---

# 12. Architectural requirements

## 12.1 Architecture principles

Use a modular, feature-oriented architecture.

Apply:

- Separation of concerns.
- Single responsibility.
- Composition over unnecessary inheritance.
- Reusable abstractions.
- Strong TypeScript contracts.
- Predictable state management.
- Data-driven lesson definitions.
- Testable domain logic.
- Minimal unnecessary dependencies.

Avoid premature abstractions and overengineering.

## 12.2 Recommended project structure

```text
stylelab/
├── src/
│   ├── app/
│   │   ├── learn/
│   │   ├── property-lab/
│   │   ├── real-world-studio/
│   │   ├── comparison/
│   │   ├── x-ray/
│   │   ├── responsive/
│   │   ├── motion/
│   │   ├── detective/
│   │   ├── build/
│   │   ├── recipes/
│   │   └── settings/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── controls/
│   │   ├── feedback/
│   │   └── navigation/
│   ├── features/
│   │   ├── curriculum/
│   │   ├── property-lab/
│   │   ├── real-world-studio/
│   │   ├── comparison-arena/
│   │   ├── css-xray/
│   │   ├── responsive-universe/
│   │   ├── motion-studio/
│   │   ├── css-detective/
│   │   ├── build-studio/
│   │   ├── recipes/
│   │   └── progress/
│   ├── engines/
│   │   ├── css-engine/
│   │   ├── preview-engine/
│   │   ├── visualization-engine/
│   │   ├── diagnostics-engine/
│   │   ├── comparison-engine/
│   │   ├── history-engine/
│   │   └── challenge-engine/
│   ├── registry/
│   │   ├── properties/
│   │   ├── selectors/
│   │   ├── functions/
│   │   ├── at-rules/
│   │   └── compatibility/
│   ├── content/
│   │   ├── modules/
│   │   ├── lessons/
│   │   ├── examples/
│   │   ├── challenges/
│   │   └── recipes/
│   ├── stores/
│   ├── hooks/
│   ├── services/
│   ├── schemas/
│   ├── types/
│   ├── utils/
│   ├── styles/
│   └── config/
├── public/
│   ├── images/
│   ├── fonts/
│   └── examples/
├── tests/
├── scripts/
└── docs/
```

Refine the structure during Phase 0 based on actual architectural needs.

---

# 13. CSS Experiment Engine

The CSS Experiment Engine is the most important technical foundation.

Do not hardcode an independent React page for every CSS property.

Build a metadata-driven engine that can generate learning interfaces from structured definitions.

## 13.1 Property definition model

Use a type-safe model similar to:

```typescript
interface CSSPropertyDefinition {
	id: string
	name: string
	category: string
	description: string
	syntax: string
	initialValue: string
	inherited: boolean
	animatable: boolean | string
	difficulty: LearningLevel
	status: FeatureStatus

	valueDefinitions: CSSValueDefinition[]
	controls: PropertyControlDefinition[]
	prerequisites: PropertyPrerequisite[]
	relatedProperties: string[]

	examples: string[]
	visualizations: string[]
	commonMistakes: CommonMistake[]
	useCases: UseCase[]

	compatibility: BrowserCompatibility
	references: Reference[]
}
```

Treat this as an initial contract, not a final rigid schema.

Support conditional and context-dependent metadata.

## 13.2 Experiment model

An experiment should contain:

- Experiment ID.
- Lesson ID.
- Example ID.
- HTML source.
- CSS source.
- Selected element.
- Active declarations.
- Property values.
- Viewport dimensions.
- Visualization settings.
- Learning mode.
- History.
- Version.
- Creation date.
- Modification date.

## 13.3 Engine responsibilities

- Property value validation.
- CSS declaration generation.
- CSS serialization.
- Property control synchronization.
- Prerequisite detection.
- Experiment state management.
- Preview communication.
- History management.
- Reset and restore.
- Computed style retrieval.
- Compatibility detection.
- Diagnostic generation.

## 13.4 Native CSS as source of truth

The browser must determine the actual CSS rendering behavior.

Do not recreate the CSS layout engine manually.

Use:

- `CSS.supports()`
- `getComputedStyle()`
- `getBoundingClientRect()`
- `ResizeObserver`
- CSSOM
- DOM inspection
- Appropriate browser APIs

Use educational diagrams to explain browser behavior, not replace it.

Where browser APIs cannot directly expose a mechanism, clearly distinguish derived explanations from actual measured information.

---

# 14. Preview Engine

Build a secure and reusable isolated preview system.

## Requirements

- Render real HTML and CSS.
- Apply property changes without unnecessary iframe reloads.
- Prevent learner CSS from affecting the application shell.
- Support custom viewport dimensions.
- Support multiple independent previews.
- Support DOM element selection.
- Retrieve permitted computed styles.
- Support visual overlays.
- Support controlled preview events.
- Handle invalid HTML and CSS gracefully.
- Preserve appropriate preview state.

## Security requirements

- Treat learner-provided content as untrusted.
- Disable arbitrary learner JavaScript by default.
- Use appropriate iframe sandbox restrictions.
- Do not combine unsafe sandbox permissions that defeat isolation.
- Restrict external resource loading.
- Prevent unwanted navigation.
- Prevent form submission unless explicitly simulated.
- Validate preview messages.
- Validate message sources and schemas.
- Apply appropriate content security policies.
- Sanitize imported content.
- Limit excessive document sizes.
- Prevent malicious CSS or HTML from compromising the parent application.

Use a controlled preview bridge for necessary measurements and inspection.

Document the isolation model and its limitations.

---

# 15. Visualization Engine

Build a reusable visualization system.

## Requirements

- Overlay positioning based on actual DOM measurements.
- Responsive overlay updates.
- Color-coded visualization layers.
- Labels and dimension indicators.
- Toggle individual overlays.
- Accessible legends.
- Element highlighting.
- Selection outlines.
- Animation support.
- Zoom-aware coordinate calculations.
- Scroll-aware coordinate calculations.

Support specialized visualization plugins for:

- Box model.
- Flexbox.
- Grid.
- Positioning.
- Stacking contexts.
- Cascade.
- Overflow.
- Responsive design.
- Transforms.

Do not make every visualization dependent on Three.js.

Use 3D only where it meaningfully improves understanding.

---

# 16. Diagnostics Engine

Create a rule-based CSS educational diagnostics engine.

Each diagnostic rule should define:

- Rule ID.
- Relevant properties.
- Detection conditions.
- Severity.
- Explanation.
- Suggested actions.
- Related lesson.
- Verification limitations.

Distinguish:

- Invalid declaration.
- Unsupported feature.
- Overridden declaration.
- Context-dependent behavior.
- Potential problem.
- Confirmed problem.
- Educational suggestion.

Avoid false claims about browser behavior.

Provide evidence or explanation for each diagnostic.

---

# 17. Progress and persistence

The initial application must work without authentication.

## Local-first features

- Recently viewed lessons.
- Completed lessons.
- Bookmarks.
- Saved experiments.
- Learning mode preference.
- Theme preference.
- Panel preferences.
- Completed challenges.
- Saved Build Studio projects.
- Experiment history.

## Progress rules

Do not mark a lesson as mastered simply because it was opened.

Distinguish:

- Not started.
- In progress.
- Explored.
- Practiced.
- Completed.

Support exporting and importing supported local data formats.

Handle invalid imported data safely.

Authentication, cloud synchronization and collaborative features are future extensions and must not block the core application.

---

# 18. Non-functional requirements

## 18.1 Performance

Establish measurable performance budgets during Phase 0.

Recommended targets:

- LCP of 2.5 seconds or less under the agreed test conditions.
- INP of 200 milliseconds or less under representative usage.
- CLS of 0.1 or less.
- Typical property changes reflected within 100 milliseconds on the reference device.
- Smooth dragging and visual interactions.
- Approximately 60 FPS for lightweight animations where device capabilities permit.

These are targets, not guaranteed results.

Define the reference device, browser, network and measurement method.

Implement:

- Lazy loading.
- Route-level code splitting.
- Deferred heavy editors.
- Deferred 3D modules.
- Optimized assets.
- Efficient state subscriptions.
- Batched preview updates.
- Virtualization where justified.
- Minimal unnecessary rerendering.

Do not load every CSS lesson and visualization module on initial startup.

## 18.2 Accessibility

Target WCAG 2.2 AA for the application shell and curated learning experiences.

Support:

- Keyboard navigation.
- Visible focus indicators.
- Accessible names.
- Semantic HTML.
- Screen reader compatibility.
- Appropriate contrast.
- Reduced motion.
- Accessible sliders and controls.
- Keyboard alternatives for dragging.
- Logical focus order.
- Accessible dialogs.
- Responsive text.
- Non-color-only visual explanations.

Provide text alternatives for important diagrams and visualizations.

## 18.3 Browser compatibility

Target current stable versions of:

- Chrome.
- Edge.
- Firefox.
- Safari.

Define the precise supported browser policy during Phase 0.

For CSS features that are not universally supported:

- Display compatibility information.
- Detect support where possible.
- Provide an educational explanation.
- Label experimental features.
- Avoid presenting unsupported behavior as an application defect.

## 18.4 Reliability

- No unhandled runtime errors during normal usage.
- Graceful handling of invalid CSS.
- Graceful handling of invalid HTML.
- Recoverable preview failures.
- Safe persistence migrations.
- Reliable reset behavior.
- Reliable undo and redo.
- Appropriate error boundaries.
- Meaningful error messages.

## 18.5 Maintainability

- Strict TypeScript.
- Reusable components.
- Documented architectural decisions.
- Consistent naming conventions.
- Testable business logic.
- Validated registry schemas.
- Automated formatting and linting.
- No duplicated property metadata without justification.

## 18.6 Privacy

- Local-first operation.
- No mandatory account.
- No unnecessary analytics.
- No collection of learner code without consent.
- No external AI service required for core functionality.
- Clear controls for deleting locally stored data.

## 18.7 Scalability

The architecture must accommodate:

- Hundreds of CSS properties.
- Hundreds of interactive lessons.
- Multiple examples per property.
- Specialized visualization modules.
- Future CSS specifications.
- Additional languages.
- Future learning experiences.

---

# 19. Detailed phased implementation roadmap

## PHASE 0 — Product discovery and architecture

Do not implement application code during this phase.

Deliver:

- Finalized product requirements.
- Product scope.
- User personas.
- User journeys.
- Information architecture.
- Navigation structure.
- Screen inventory.
- UI/UX wireframes.
- Design system proposal.
- Technical architecture.
- Dependency strategy.
- CSS feature registry strategy.
- Security model.
- Browser support policy.
- Performance budgets.
- Testing strategy.
- Implementation roadmap.
- Acceptance criteria tracker.
- Risk assessment.

Acceptance criteria:

- P0-AC01: Product scope is clearly documented.
- P0-AC02: Architecture supports data-driven CSS lessons.
- P0-AC03: All major screens have defined responsibilities.
- P0-AC04: Preview isolation strategy is documented.
- P0-AC05: Curriculum coverage strategy is defined.
- P0-AC06: Implementation phases have measurable acceptance criteria.
- P0-AC07: User approval is obtained before coding.

---

## PHASE 1 — Project foundation and design system

Implement:

- Next.js project initialization.
- TypeScript configuration.
- Tailwind configuration.
- ESLint and Prettier.
- Testing infrastructure.
- Folder architecture.
- Design tokens.
- Theme system.
- Typography.
- Icon system.
- Buttons.
- Inputs.
- Selects.
- Sliders.
- Tabs.
- Tooltips.
- Dialogs.
- Accordions.
- Resizable panels.
- Accessible control primitives.
- Component documentation.

UI deliverable:

A functional design system showcase displaying reusable components and their states.

Acceptance criteria:

- P1-AC01: Application starts successfully.
- P1-AC02: Dark and light themes work.
- P1-AC03: Core UI controls are reusable.
- P1-AC04: Keyboard navigation works for implemented controls.
- P1-AC05: Build, lint and type checks pass.
- P1-AC06: Initial component tests pass.

---

## PHASE 2 — Application shell and navigation

Implement:

- Welcome experience.
- Learning home.
- Top navigation.
- Curriculum sidebar.
- Studio navigation.
- Global search foundation.
- Learning mode selector.
- Workspace layout.
- Resizable panels.
- Responsive navigation.
- Settings foundation.
- Empty states.
- Error states.

UI deliverable:

A navigable application shell with a complete visual identity.

Acceptance criteria:

- P2-AC01: Users can navigate implemented screens.
- P2-AC02: Sidebar and panels can be collapsed.
- P2-AC03: Theme preferences persist.
- P2-AC04: Learning mode switching works.
- P2-AC05: Mobile and tablet layouts remain usable.
- P2-AC06: Unimplemented features are clearly identified.

---

## PHASE 3 — CSS Registry and Curriculum Engine

Implement:

- Registry schemas.
- Property metadata model.
- Lesson metadata model.
- Example metadata model.
- Curriculum taxonomy.
- Registry validation.
- Search indexing.
- Feature status tracking.
- Browser compatibility integration.
- Curriculum explorer.
- Lesson routing.
- Related concept navigation.

UI deliverable:

A searchable CSS curriculum explorer with accurate implementation statuses.

Acceptance criteria:

- P3-AC01: Registry entries are schema validated.
- P3-AC02: Lessons are generated from structured metadata.
- P3-AC03: Curriculum navigation works.
- P3-AC04: Search returns relevant implemented content.
- P3-AC05: Coverage tracker distinguishes completed and incomplete features.

---

## PHASE 4 — CSS Experiment and Preview Engine

Implement:

- Isolated native preview.
- Preview communication.
- CSS declaration generation.
- Property state management.
- Property value validation.
- HTML and CSS source handling.
- Live preview updates.
- Generated code panel.
- Copy functionality.
- Reset functionality.
- Element selection.
- Basic computed style inspection.
- Undo and redo.

Create initial experiments for:

- Background color.
- Width.
- Height.
- Padding.
- Margin.
- Border radius.
- Display.
- Justify content.

UI deliverable:

The first functional Property Lab vertical slice.

Acceptance criteria:

- P4-AC01: Property controls update actual browser rendering.
- P4-AC02: Preview CSS cannot modify the application shell.
- P4-AC03: Generated CSS reflects the current experiment.
- P4-AC04: Invalid values are handled gracefully.
- P4-AC05: Reset restores initial state.
- P4-AC06: Undo and redo work correctly.
- P4-AC07: Preview isolation tests pass.

---

## PHASE 5 — Box Model Learning Module

Implement:

- Complete Box Model learning experience.
- Width and height controls.
- Minimum and maximum sizing.
- Margin controls.
- Padding controls.
- Border controls.
- Box sizing.
- Aspect ratio.
- Intrinsic sizing.
- Margin collapsing.
- Box Model X-Ray.
- Dimension calculations.
- Real-world card examples.
- Side-by-side comparisons.
- Common mistake demonstrations.

UI deliverable:

The first polished, complete learning module.

Acceptance criteria:

- P5-AC01: All planned box model lessons are interactive.
- P5-AC02: X-Ray dimensions match measured DOM dimensions.
- P5-AC03: Content-box and border-box differences are accurately explained.
- P5-AC04: Real-world examples are available.
- P5-AC05: Related properties are navigable.
- P5-AC06: Representative edge cases are tested.

---

## PHASE 6 — Flexbox Learning Module

Implement:

- Flex container lessons.
- Flex item lessons.
- All registered Flexbox properties.
- Axis visualization.
- Alignment visualization.
- Wrapping visualization.
- Free-space distribution explanations.
- Flex grow and shrink demonstrations.
- Intrinsic sizing examples.
- Navigation bar examples.
- Toolbar examples.
- Card layout examples.
- Common Flexbox problems.
- Comparison experiences.

UI deliverable:

A comprehensive interactive Flexbox laboratory.

Acceptance criteria:

- P6-AC01: All registered stable Flexbox properties have lessons.
- P6-AC02: Main and cross axes update correctly.
- P6-AC03: Flex direction changes affect explanations and overlays.
- P6-AC04: Growth and shrinkage examples use native browser behavior.
- P6-AC05: Wrapping and alignment examples work.
- P6-AC06: Real-world Flexbox examples are functional.

---

## PHASE 7 — CSS Grid Learning Module

Implement:

- Grid container lessons.
- Grid item lessons.
- Grid track editor.
- Grid line visualization.
- Named areas editor.
- Explicit and implicit grid visualization.
- Auto-placement demonstrations.
- Fractional unit experiments.
- Minmax experiments.
- Auto-fit and auto-fill comparisons.
- Subgrid lessons.
- Dashboard examples.
- Product grid examples.
- Responsive gallery examples.

UI deliverable:

A visual CSS Grid architecture laboratory.

Acceptance criteria:

- P7-AC01: Registered stable Grid properties have interactive lessons.
- P7-AC02: Grid overlays reflect actual browser geometry.
- P7-AC03: Track sizing changes update previews.
- P7-AC04: Named areas are editable.
- P7-AC05: Auto-fit and auto-fill differences are demonstrated accurately.
- P7-AC06: Real-world Grid examples work responsively.

At the end of Phase 7, deliver the first usable MVP for review.

---

## PHASE 8 — Real-World Studio

Implement:

- Component library.
- Component categories.
- Component search.
- Component previews.
- Interactive element selection.
- DOM hierarchy inspection.
- Relevant property discovery.
- Component reset.
- Property Lab integration.
- Saved component experiments.

Start with a curated library of at least 20 high-quality components.

Acceptance criteria:

- P8-AC01: Components are functional and visually polished.
- P8-AC02: Learners can select elements.
- P8-AC03: Selected elements expose relevant CSS properties.
- P8-AC04: Property changes update components.
- P8-AC05: Property Lab navigation preserves relevant context.

---

## PHASE 9 — Comparison Arena

Implement:

- Independent comparison previews.
- Synchronized viewport sizes.
- Independent property controls.
- Synchronized control options.
- CSS comparison.
- Before-and-after comparison.
- Property value comparison.
- Technique comparison.
- Responsive comparison.

Acceptance criteria:

- P9-AC01: Preview configurations remain isolated.
- P9-AC02: Synchronized controls behave predictably.
- P9-AC03: Comparisons use equivalent conditions.
- P9-AC04: Generated code matches each preview.
- P9-AC05: Explanations identify meaningful differences.

---

## PHASE 10 — CSS X-Ray Advanced

Implement:

- Positioning X-Ray.
- Containing block visualization.
- Stacking context hierarchy.
- Optional 3D stacking visualization.
- Cascade visualization.
- Overflow visualization.
- Responsive visualization.
- Visualization settings.
- Overlay legends.

Acceptance criteria:

- P10-AC01: Overlays remain aligned during resize and scroll.
- P10-AC02: Stacking context explanations are technically accurate.
- P10-AC03: Cascade explanations identify supported winning rules.
- P10-AC04: Derived information is distinguished from measured information.
- P10-AC05: Visualizations have accessible alternatives.

---

## PHASE 11 — Responsive Universe

Implement:

- Resizable viewport.
- Device presets.
- Orientation controls.
- Media query experiments.
- Container query experiments.
- Active query indicators.
- Fluid sizing examples.
- Responsive component previews.
- Content stress testing.
- Writing direction simulation.
- Preference simulations.

Acceptance criteria:

- P11-AC01: Native media queries respond to preview viewport changes.
- P11-AC02: Container queries respond to container changes.
- P11-AC03: Active query indicators are accurate.
- P11-AC04: Long content and dynamic content can be simulated.
- P11-AC05: Responsive experiments remain isolated.

---

## PHASE 12 — Motion Studio

Implement:

- Transition playground.
- Animation playground.
- Transform playground.
- Keyframe editor.
- Timeline editor.
- Easing editor.
- Playback controls.
- Generated animation CSS.
- Real-world motion examples.
- Optional 3D transform visualization.

Acceptance criteria:

- P12-AC01: Timeline controls manipulate supported animations.
- P12-AC02: Keyframe editing updates generated CSS.
- P12-AC03: Easing controls produce valid CSS.
- P12-AC04: Transform controls produce accurate native rendering.
- P12-AC05: Reduced-motion preferences are respected.

---

## PHASE 13 — Foundational Curriculum Expansion

Complete Modules 01–05 and 07–11.

Include:

- Fundamentals.
- Selectors.
- Cascade.
- Colors.
- Units.
- Typography.
- Backgrounds.
- Borders.
- Display.
- Positioning.

Implement each module as a separately reviewable sub-phase.

Acceptance criteria for every module:

- Registered features have accurate educational content.
- Appropriate interactive controls are available.
- Real-world examples are included.
- Common mistakes are explained.
- Relevant visualizations are available.
- Compatibility information is provided.
- Tests pass.
- Coverage tracker is updated.

---

## PHASE 14 — Intermediate and Advanced Curriculum Expansion

Complete remaining curriculum modules not already implemented.

Include:

- Multi-column layout.
- Responsive design.
- Images.
- Visual effects.
- Transforms.
- Animations.
- Scrolling.
- Interaction.
- Modern CSS.
- Internationalization.
- Accessibility.
- Advanced CSS engineering.

Implement one module at a time.

Do not skip lesser-known properties merely because they are difficult to visualize.

Provide appropriate conceptual or contextual learning experiences for non-visual features.

Acceptance criteria:

- P14-AC01: Every planned module is implemented or has documented exclusions.
- P14-AC02: Experimental features are identified.
- P14-AC03: Unsupported features have appropriate explanations.
- P14-AC04: Coverage tracker accurately reflects actual implementation.
- P14-AC05: Curriculum gaps are documented.

---

## PHASE 15 — Diagnostics and CSS Detective

Implement:

- Rule-based diagnostics engine.
- Why It Doesn't Work feature.
- Debugging challenge framework.
- Challenge validation.
- Hints.
- Difficulty levels.
- Multiple solution support.
- Initial debugging challenge library.

Acceptance criteria:

- P15-AC01: Supported diagnostic rules identify known scenarios.
- P15-AC02: Diagnostic messages explain underlying causes.
- P15-AC03: Challenges can be completed through valid solutions.
- P15-AC04: Alternative valid solutions are accepted where applicable.
- P15-AC05: False-positive risks and limitations are documented.

---

## PHASE 16 — Build Studio and Recipe Library

Implement:

- Project library.
- Starter projects.
- Target design references.
- HTML and CSS editing.
- Live project preview.
- Responsive testing.
- Completion criteria.
- CSS Recipe Library.
- Code export.
- Project saving.

Acceptance criteria:

- P16-AC01: Learners can complete practical projects.
- P16-AC02: Projects combine multiple CSS concepts.
- P16-AC03: Exported code reflects the project.
- P16-AC04: Recipes include explanations and limitations.
- P16-AC05: Saved projects can be restored.

---

## PHASE 17 — Learning Intelligence and Personalization

Implement:

- Learning progress.
- Bookmarks.
- Recently viewed concepts.
- Recommended related lessons.
- CSS Time Machine enhancements.
- Predict Before Reveal.
- Property Relationship Map.
- Saved experiments.
- Local data export and import.
- Learning path recommendations.

Use deterministic rules initially.

Do not introduce a paid AI dependency unless separately approved.

Acceptance criteria:

- P17-AC01: Progress persists after refresh.
- P17-AC02: Saved experiments can be restored.
- P17-AC03: Relationship nodes navigate to relevant lessons.
- P17-AC04: History replay reflects recorded changes.
- P17-AC05: Local data export and import are validated.

---

## PHASE 18 — Accessibility, Performance and Quality Hardening

Implement:

- Accessibility audit.
- Keyboard interaction improvements.
- Screen reader improvements.
- Responsive layout refinements.
- Performance profiling.
- Bundle optimization.
- Preview performance improvements.
- Cross-browser testing.
- Visual regression testing.
- Security review.
- Error handling improvements.
- Persistence migration testing.

Acceptance criteria:

- P18-AC01: Agreed performance targets are measured.
- P18-AC02: Critical accessibility issues are resolved.
- P18-AC03: Supported browser tests pass or limitations are documented.
- P18-AC04: Security isolation tests pass.
- P18-AC05: Critical user journeys pass end-to-end tests.

---

## PHASE 19 — Complete CSS Coverage Audit

Audit the implemented application against the versioned CSS feature registry.

Identify:

- Missing properties.
- Missing shorthand properties.
- Missing longhand properties.
- Missing functions.
- Missing selectors.
- Missing pseudo-classes.
- Missing pseudo-elements.
- Missing at-rules.
- Missing property values.
- Missing examples.
- Missing explanations.
- Missing compatibility data.
- Missing tests.

Implement missing features in reviewable sub-phases.

Acceptance criteria:

- P19-AC01: Every feature in the defined registry has a recorded status.
- P19-AC02: All in-scope stable features have verified learning experiences.
- P19-AC03: Experimental and deprecated features are clearly categorized.
- P19-AC04: Exclusions are explicitly documented.
- P19-AC05: Coverage claims are supported by registry evidence.

---

## PHASE 20 — Production Release

Implement:

- Final UI polish.
- Production configuration.
- Deployment documentation.
- SEO metadata.
- Open Graph metadata.
- Application icons.
- Error pages.
- Final documentation.
- Production build verification.
- Release checklist.

Deliver:

- Production-ready application.
- Source code.
- Complete documentation.
- Final acceptance criteria tracker.
- CSS coverage report.
- Test report.
- Performance report.
- Accessibility report.
- Known limitations.
- Future enhancement roadmap.

Acceptance criteria:

- P20-AC01: Production build succeeds.
- P20-AC02: Critical learning journeys are verified.
- P20-AC03: No unresolved critical defects remain.
- P20-AC04: Deployment instructions are complete.
- P20-AC05: Documentation matches actual implementation.
- P20-AC06: Final user approval is obtained.

---

# 20. Testing strategy

## Unit testing

Test:

- Property value validation.
- CSS generation.
- Registry schemas.
- Experiment state.
- History operations.
- Diagnostics.
- Progress calculations.
- Persistence logic.
- Challenge validation.

## Component testing

Test:

- Property controls.
- Sliders.
- Unit selectors.
- Color pickers.
- Editors.
- Navigation.
- Inspectors.
- Comparison controls.
- Visualization settings.
- Accessible interaction states.

## Integration testing

Test:

- Property controls to preview updates.
- Registry to lesson rendering.
- Editor to preview synchronization.
- DOM selection to inspector updates.
- History to experiment restoration.
- Persistence to application restoration.
- Diagnostics to lesson navigation.

## End-to-end testing

Test complete user journeys:

- Open a lesson.
- Modify a property.
- Observe the live result.
- Enable X-Ray.
- Compare property values.
- Copy generated CSS.
- Save an experiment.
- Refresh the application.
- Restore the experiment.
- Complete a challenge.
- Complete a Build Studio project.

## Visual regression testing

Capture representative states for:

- Themes.
- Workspace layouts.
- Property controls.
- Real-world components.
- Responsive previews.
- X-Ray overlays.
- Comparison views.

Use deterministic fixtures where possible.

## Coverage expectations

Aim for at least 85% meaningful test coverage for core domain logic and reusable engines.

Do not write superficial tests merely to achieve a numerical coverage target.

---

# 21. Definition of Done

A feature is complete only when:

- Functional requirements are implemented.
- UI is integrated with the actual functionality.
- Loading states are handled where applicable.
- Empty states are handled.
- Error states are handled.
- Responsive behavior is verified.
- Accessibility requirements are considered.
- Relevant tests are implemented.
- Tests are executed successfully or failures are reported.
- Documentation is updated.
- Acceptance criteria are verified.
- No undisclosed placeholders remain.
- Known limitations are documented.
- UI review instructions are provided.

A phase is complete only when its required features satisfy the Definition of Done and the phase completion report has been delivered.

---

# 22. Mandatory UI-first development rules

Every implementation phase involving user-facing functionality must provide a usable UI.

Do not spend multiple phases implementing invisible infrastructure without demonstrating its purpose through a working vertical slice.

When implementing a new feature:

1. Explain the intended user experience.
2. Define the screen or component structure.
3. Establish interaction states.
4. Implement the reusable UI.
5. Connect actual functionality.
6. Verify real behavior.
7. Test responsive and accessible interactions.
8. Provide UI review instructions.

Do not deliver static mockups as completed functional features.

Do not use fake data to represent completed functionality unless it is explicitly identified as a curated educational example or development fixture.

Do not leave buttons that appear functional but do nothing.

If a feature is not implemented, hide it or clearly identify it as unavailable.

Where browser tools are available, inspect the actual rendered application and provide screenshots of important implemented screens.

---

# 23. Development commands and quality gates

Establish project scripts for:

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
npm run test:coverage
npm run test:e2e
```

Adjust commands if a different package manager is approved.

Before completing each implementation phase:

- Run relevant lint checks.
- Run TypeScript checks.
- Run relevant tests.
- Verify the application builds when appropriate.
- Verify the affected user journeys.
- Report actual results.

Do not fabricate successful command execution.

---

# 24. Scope management

The following are not required for the initial MVP:

- Mandatory authentication.
- Paid subscriptions.
- Payment integration.
- Cloud synchronization.
- Collaborative editing.
- Social networking.
- AI-generated lessons.
- AI chatbot.
- Native mobile applications.
- Public experiment marketplace.
- Browser extensions.

These may be proposed as future extensions after the core application is complete.

The initial product must prioritize:

- Accurate CSS education.
- Excellent visual experimentation.
- Real-world examples.
- Native browser behavior.
- User-friendly interactions.
- Extensible architecture.

Prefer free and open-source dependencies where appropriate.

Obtain approval before introducing paid services or recurring infrastructure costs.

---

# 25. Final product success criteria

StyleLab is successful when:

- A beginner can learn CSS without initially writing code.
- An intermediate developer can understand when and where to apply CSS properties.
- An advanced developer can investigate complex CSS behavior.
- Property changes produce immediate native browser feedback.
- Real-world examples connect theory with practical development.
- Invisible layout mechanisms become understandable through visualization.
- Users can compare alternative CSS solutions.
- Users can diagnose common CSS problems.
- Users can apply knowledge through practical projects.
- The architecture can accommodate future CSS features.
- Curriculum coverage is measurable and verifiable.
- The application remains accessible, performant and maintainable.

The application must teach users not merely how to write CSS, but how to think in CSS.

---

# 26. Final instructions to the AI

You are responsible for delivering the application described in this master prompt.

Follow these rules throughout development:

1. Do not implement everything at once.
2. Follow the defined implementation phases.
3. Present the implementation plan before every phase.
4. Wait for approval before starting implementation.
5. Provide meaningful progress updates during implementation.
6. Deliver functional UI wherever applicable.
7. Test the actual implementation.
8. Provide a detailed completion report.
9. Update project documentation.
10. Update the acceptance criteria tracker.
11. Update the CSS coverage tracker.
12. Disclose blockers and incomplete functionality.
13. Never fabricate test results.
14. Never automatically proceed to the next phase.
15. Maintain architectural consistency.
16. Preserve previously implemented functionality.
17. Prioritize quality over implementation speed.
18. Ask questions only when an important decision cannot reasonably be made from the approved requirements.
19. Recommend sensible defaults for non-critical decisions.
20. Explain any significant deviation from this master prompt.

## Start now

Begin with **Phase 0 — Product Discovery and Architecture**.

Review this entire master prompt.

Identify any contradictions, missing requirements, technical risks or important product decisions.

Provide:

- Your understanding of StyleLab.
- Proposed product architecture.
- Proposed application navigation.
- Proposed screen hierarchy.
- Proposed UI/UX direction.
- Initial wireframes.
- Proposed technical stack.
- CSS registry and coverage strategy.
- Proposed rendering and visualization architecture.
- Security and performance strategy.
- Refined implementation roadmap.
- Detailed Phase 0 acceptance criteria.
- Remaining essential questions, if any.

Do not start writing application code.

Wait for my approval of Phase 0 before proceeding to Phase 1.
