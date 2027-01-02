# StyleLab

See it. Style it. Master it.

An interactive environment for learning CSS by changing real styles and seeing what the browser does.

**Status:** early development. CSS fundamentals, the box model, Flexbox and Grid are complete, and the lessons about selectors have begun: 51 lessons with a live preview, measured explanations, an X-Ray, comparison and practice tasks. The Real-World Studio has 22 components, such as a pricing table and a dialog, whose every element can be selected and changed. The Comparison Arena shows two approaches side by side, such as Flexbox and Grid, and measures where they differ. The CSS X-Ray shows what an element is positioned against, why one covers another, which rule wins, what is cut off and which conditions apply. The Responsive Universe shows a page at any size, lets you move its breakpoints and fills it with difficult content. The Motion Studio stops any transition or animation at any moment and lets you change its steps, its curve and its times. There are facts about 936 CSS features. The other modules and tools are not built yet.

## Run it

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The other commands are listed in `CLAUDE.md`.

## Documents

| Document                                                                                         | Covers                                                   |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [Progress](docs/IMPLEMENTATION_PROGRESS.md)                                                      | Where the project stands; start here                     |
| [Product requirements](docs/PRODUCT_REQUIREMENTS.md)                                             | Scope, users, screens, resolved contradictions           |
| [Architecture](docs/ARCHITECTURE.md)                                                             | Lesson data, preview isolation, overlays, stack, budgets |
| [Design system](docs/DESIGN_SYSTEM.md)                                                           | Visual direction, tokens, wireframes                     |
| [Curriculum](docs/CSS_CURRICULUM.md) and [coverage](docs/CSS_COVERAGE_TRACKER.md)                | How CSS becomes lessons, and how much exists             |
| [Roadmap](docs/IMPLEMENTATION_ROADMAP.md) and [acceptance criteria](docs/ACCEPTANCE_CRITERIA.md) | Phases and their checks                                  |
| [Decisions](docs/DECISION_LOG.md) and [known issues](docs/KNOWN_ISSUES.md)                       | Why things are the way they are                          |
| [Testing](docs/TESTING_STRATEGY.md)                                                              | What is tested, and where                                |

The full brief is in [docs/MASTER_BRIEF.md](docs/MASTER_BRIEF.md).
