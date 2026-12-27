# StyleLab

An interactive environment for learning CSS by changing real styles and seeing what the browser does. Next.js, React, TypeScript, Tailwind. No backend; everything a learner makes stays in their browser.

**Start every session by reading `docs/IMPLEMENTATION_PROGRESS.md`.** It says which phase is current and what is waiting on the owner.

The full brief is `docs/MASTER_BRIEF.md`. It is long, so read only the sections you need: 5 modes, 6 experiences, 7 extra features, 8 curriculum, 9 lesson structure, 10 UI, 13 to 16 engines, 17 persistence, 18 quality targets, 19 phases, 21 Definition of Done. Its closing "Start now" section has been carried out and no longer applies. Where `docs/DECISION_LOG.md` differs from the brief, the decision log wins.

## Workflow

Work in phases. Never start a phase without the owner's approval.

1. **Before a phase**, present a plan headed `PHASE [N] — IMPLEMENTATION PLAN`: objective, current state, planned functionality, UI/UX changes, technical approach, dependencies, risks, testing plan, acceptance criteria, expected outcome, UI review instructions. Then wait for approval.
2. **During a phase**, say what is done, what is next and any problems. Raise blockers instead of working around them. Don't remove existing functionality without approval.
3. **After a phase**, stop and present `PHASE [N] — COMPLETION REPORT`: objective, status, features, screens and components, technical changes, files created and modified, dependencies, tests and results, accessibility, performance, acceptance criteria table (ID, criterion, status, evidence), known limitations, unresolved issues, technical debt, how to test through the UI, recommended next phase. Then wait for feedback.
4. **Never merge into `main`.** Push the finished branch and give the owner a link that opens the pull request. The owner creates, reviews and merges it.

## Rules that always apply

- Mark a criterion Passed only with evidence. Report failures and checks you could not run. Never invent results.
- No placeholders presented as finished, and no buttons that do nothing. Hide unfinished features or label them.
- The browser is the authority on CSS. Never simulate layout.
- Keep measured values visibly different from our explanations. An explanation must agree with the measurement beside it.
- Learner HTML and CSS is untrusted. Never combine `allow-scripts` with `allow-same-origin` on a preview frame.
- Write original lesson text. Don't copy MDN prose.
- Target WCAG 2.2 AA. Every drag needs a non-drag alternative.
- Ask before adding a paid service, analytics or an AI dependency.
- Ask questions only when the brief and decision log don't settle something important.

## Code

- Use design tokens, never raw colours. Tokens are in `src/styles/tokens.css`; lint enforces this.
- Reuse `src/components/ui` before adding a control. See them all at `/design-system`.
- Imports go one way: `app` to `features` to `components`, `engines`, `content`, then `registry`. Engines contain no React.
- Pin exact dependency versions. TypeScript stays below 6.1 until the lint tools support newer versions (D-09).

## Commands

```bash
npm run dev            # http://localhost:3000
npm run format:check
npm run lint
npm run typecheck
npm run registry:check # generated facts match the pinned packages
npm run test           # unit and component
npm run test:coverage
npm run build
npm run budget         # JavaScript per route, after a build
npm run test:e2e       # after a build; WebKit runs in CI only (K-01)
```

Run all of these before finishing a phase.

After updating a data package or a lesson: `npm run registry` rebuilds the facts, `npm run coverage:update` rebuilds the coverage tracker. Never edit either by hand.

## Documents to keep in step

`README.md`, `CHANGELOG.md`, and in `docs/`: `IMPLEMENTATION_PROGRESS`, `IMPLEMENTATION_ROADMAP`, `ACCEPTANCE_CRITERIA`, `PRODUCT_REQUIREMENTS`, `ARCHITECTURE`, `DESIGN_SYSTEM`, `CSS_CURRICULUM`, `CSS_COVERAGE_TRACKER`, `DECISION_LOG`, `KNOWN_ISSUES`, `TESTING_STRATEGY`.
