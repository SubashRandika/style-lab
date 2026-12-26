# Implementation roadmap

Status: approved 2026-12-26. Section 19 of `MASTER_BRIEF.md` defines the 21 phases and stays in force. This document records only what changes, then plans the next phase. Criteria are tracked in `ACCEPTANCE_CRITERIA.md`.

## Changes to the phases

| Phase  | Change                                                                                                       | Reason                                               |
| ------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| 1      | Adds CI, exact versions and the JavaScript budget check                                                      | Cheapest to add at the start                         |
| 3      | Adds the registry generator and prerequisite rules                                                           | Later phases read them                               |
| 4      | Adds saving and restoring experiments, "why nothing happened" messages, and isolation tests in three engines | Needed by later phases                               |
| 5      | Adds the overlay core, a two-preview comparison and a "How to read a CSS rule" primer                        | Phases 6 and 7 reuse them; beginners need the primer |
| 9, 10  | Extend the Phase 5 comparison and overlays rather than starting new ones                                     | Avoids building twice                                |
| 13, 14 | Each module is its own review gate, delivered by tier                                                        | The largest block of work                            |
| 15     | Extends the Phase 3 rules                                                                                    | Avoids two rule systems                              |
| 17     | Keeps export, import, replay, map and recommendations; basic saving has moved to 4                           | See D-13                                             |

## Order

```text
1 Foundation > 2 Shell > 3 Registry > 4 Preview engine > 5 Box model > 6 Flexbox > 7 Grid   MVP
                                                             |
             8 Components, 9 Compare, 10 X-Ray, 11 Responsive, 12 Motion      Studios
                                                             |
                 13, 14 Curriculum > 15 Detective, 16 Build, 17 Personal > 18 to 20 Release
```

Phase 4 carries the most technical risk. If the preview engine cannot meet its isolation and alignment criteria in all three engines, later phases should wait.

---

# PHASE 1: IMPLEMENTATION PLAN

Delivered and pushed 2026-12-26. Kept as the record of what was agreed.

**Phase objective:** A working project with the design system in place, so every later screen is assembled from finished, accessible parts.

**Current application state:** Documentation and one design mockup. No application code. The folder is not a Git repository.

**Planned functionality:**

- Next.js, TypeScript strict, Tailwind, ESLint and Prettier with exact versions.
- Colour, type, space and motion tokens; dark, light and system themes, with no flash of the wrong theme on load.
- Controls: button, icon button, text field, number field, select, slider, segmented control, switch, tabs, tooltip, dialog, accordion, resizable panels.
- Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:coverage`, `test:e2e`.
- CI workflow file and JavaScript budget check.

**Planned UI/UX changes:** One screen, `/design-system`, showing every token and every control in each state (default, hover, focus, disabled, invalid), with a theme switch and short usage notes. `/` redirects there until Phase 2.

**Technical approach:** React Aria Components styled with token classes. Pages render on the server and only interactive parts ship JavaScript. Fonts are hosted by the app. Controls are thin: styling and defaults, no second API on top of the library.

**Existing components reused:** None yet. Tokens and layout come from the approved mockup.

**Expected files:** Project configuration, `src/app`, `src/components`, `src/styles`, `tests`, `scripts`, `.github/workflows`. The mockup stays in `docs`.

**Dependencies:** Versions listed in `ARCHITECTURE.md`. In Phase 0 they were installed, built, type-checked, linted and tested together in a throwaway project on this computer (that run used ESLint 9; ESLint 10 was then checked separately). Prettier and Playwright were not part of that run.

**Risks:** The ESLint overrides (K-03). WebKit is unavailable locally (K-01). Control styling could drift from the mockup, so it is reviewed side by side.

**Testing plan:** Keyboard and naming tests for each control. Theme test including reload. axe on the showcase in both themes. Overflow check at 320, 768 and 1440 px. A test that recalculates token contrast.

**Acceptance criteria:** P1-AC01 to P1-AC06.

**Expected final outcome:** `npm run dev` opens a showcase that looks like the mockup and works by keyboard in both themes.

**UI review instructions:** Run `npm install` and `npm run dev`, then open `http://localhost:3000`. Switch themes and reload. Put the mouse aside and use every control with Tab, arrow keys, Enter and Escape. Narrow the window to phone width.

---

# PHASE 2: IMPLEMENTATION PLAN

Approved and delivered 2026-12-26. Differences from the plan:

- The welcome screen asks for a learning mode only. Choosing a starting topic needs more than one lesson, so it waits for Phase 6.
- Search is a plain scan of about 40 entries. MiniSearch is not needed until the registry joins in Phase 3.
- The segmented control, button and dialog now use native elements instead of React Aria (D-19).

**Phase objective:** A shell that every later screen lives in, usable on desktop, tablet and phone.

**Current application state:** One screen, `/design-system`, with 13 shared controls and themes. No navigation, no lessons.

**Planned functionality:**

- Top bar with Learn, Lab, Studios and Practice, plus search, learning mode, theme and settings. A bottom bar on phones.
- `/welcome`: choose a mode and a starting topic, or skip. Shown once and reachable again from Settings.
- `/`: continue the last visited lesson, then topics to explore. New visitors are pointed to the welcome screen.
- Curriculum sidebar with all 24 modules. It collapses on desktop and becomes a drawer on smaller screens.
- `/lab`, `/studios` and `/practice`: one overview each, saying what is coming. Items that do not exist yet are text labelled "Planned", never links.
- `/learn/flexbox/justify-content`: the workspace layout with real lesson text. Where the live preview will be, it says that the preview arrives in Phase 4.
- Search (Ctrl or Cmd K) over screens, modules and the sample lesson. CSS properties join in Phase 3.
- `/settings` for theme, mode, resetting the layout and deleting local data. `/help` for keyboard shortcuts.
- Not found, error and no-results states.

**Planned UI/UX changes:** The start page becomes the learning home. The design-system page stays, linked from Settings. The workspace follows the approved mockup.

**Technical approach:** Next.js layouts; the shell is rendered on the server and only interactive parts ship JavaScript. One Zustand store holds mode, panel sizes, last lesson and whether welcome was seen, saved in `localStorage` with a version number. Theme keeps its existing storage. Learning mode decides which panels show; switching never discards state. The module list is one typed file that the Phase 3 registry will extend. Search is a plain filter for now; MiniSearch comes with the registry.

**Existing components reused:** All shared controls; `SplitPanels` gains a second side and a bottom panel, and remembers its sizes.

**Expected files:** Routes in `src/app`, shell in `src/components/layout`, `src/features/{welcome,home,curriculum,workspace,search,settings}`, `src/stores/preferences.ts`, `src/content/modules.ts`.

**Dependencies:** Zustand 5.1.1. Nothing else.

**Risks:** Saved preferences are unknown while the page is rendered on the server, so panels could jump on load. The JavaScript budget is tight (K-05); search and dialogs will load on demand. A shell without lessons can feel empty, so labels must say plainly what works.

**Testing plan:** Unit tests for the store, including damaged and outdated saved data, and for search matching. Browser tests for navigation, collapsing, reload, mode switching, search by keyboard, 320 to 1440 px, and a check that every link leads to a real page. axe on every screen in both themes.

**Acceptance criteria:** P2-AC01 to P2-AC06, plus P2-AC07: search opens, filters and navigates by keyboard alone.

**Expected final outcome:** You can move through the whole app shell on any screen size and always tell what works today.

**UI review instructions:** Run `npm run dev` and open `http://localhost:3000`. Go through the welcome screen, open the sample lesson, switch modes, collapse and resize panels, then reload. Press Ctrl K and search for "flex". Repeat at phone width.
