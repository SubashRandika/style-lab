# Testing strategy

Status: approved 2026-12-26.

| Level         | Tool                                                            | What it proves                                                          |
| ------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Unit          | Vitest                                                          | Validation, CSS generation, history, rules, migrations, registry schema |
| Component     | Vitest and Testing Library in jsdom                             | Controls work by role, name and keyboard                                |
| Browser       | Playwright                                                      | Anything involving layout, the preview frame or measurements            |
| Accessibility | axe in Playwright, plus manual keyboard checks                  | Automated rules only; this does not prove WCAG compliance               |
| Visual        | Playwright screenshots with fixed content and self-hosted fonts | Themes, overlays and layouts have not changed by accident               |
| Budgets       | Script after the build                                          | JavaScript per route                                                    |

jsdom has no layout engine, so nothing about sizes, overlays or `CSS.supports` is tested there.

## Tests specific to StyleLab

- **Isolation.** Every attack from the Phase 0 prototype becomes a permanent test in three engines, with real clicks.
- **Truthfulness.** For each claim about visible behaviour, a test sets the value, measures the result and compares it with the explanation.
- **Content.** Every lesson validates, its links resolve, and no feature has two lessons. The generated facts must match the pinned packages (`npm run registry:check`).
- **Migrations.** Stored data from each old version still opens.

## When each runs

| Moment            | Checks                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| While working     | Tests for the files being changed                                                                           |
| End of each phase | Format, lint, types, registry, unit, build, budgets, Chromium and Firefox. Results are reported as they are |
| CI on every push  | All of the above, plus WebKit                                                                               |

Independent checks run in parallel to keep feedback quick.

The coverage goal is 85% for `engines` and `registry`. It is a prompt to look for gaps, not a target to reach with shallow tests. A failing or skipped test is always reported.
