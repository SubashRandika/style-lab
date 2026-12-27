# StyleLab

See it. Style it. Master it.

An interactive environment for learning CSS by changing real styles and seeing what the browser does.

**Status:** early development. You can change eight CSS properties and see what the browser does, with measured explanations, undo, code editing and saved copies. There are facts about 936 CSS features and one lesson. The other lessons and tools are not built yet.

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
