# Known issues and risks

## Open issues

| ID   | Issue                                                                                                                               | Effect                                                                        | Plan                                                                                                                                             |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| K-01 | Windows Smart App Control blocks Playwright's WebKit build on the Windows development machine                                       | No local Safari-engine testing. The preview isolation is unverified in WebKit | Run WebKit in CI on Linux. Do not switch the protection off for this                                                                             |
| K-02 | Playwright's older Firefox build (revision 1586) did not start here; the current one (1589) did                                     | Cause not confirmed; Smart App Control may be involved here too               | Install browsers with the pinned Playwright version                                                                                              |
| K-03 | Three ESLint plugins do not declare ESLint 10 support                                                                               | A plain install fails without `overrides`                                     | D-10                                                                                                                                             |
| K-04 | A frame's `color-scheme` changes its media query in Firefox but not in Chromium                                                     | Cannot be used to simulate dark mode                                          | Rewrite media queries in the preview (Phase 11)                                                                                                  |
| K-05 | The design-system page uses 254.8 KB of its 260 KB JavaScript budget. React Aria's translations for every language are part of that | Little room for the Phase 4 workspace                                         | Real screens load fewer controls. Before Phase 4, measure removing unused languages; Next's import optimisation was tried and made no difference |
| K-06 | `next build` downloads the fonts from Google, then serves them from the app                                                         | The first build needs a network connection                                    | Accept for now; commit the font files if CI proves unreliable                                                                                    |
| K-07 | A returning visitor briefly sees the new-visitor text at the top of the home page                                                   | The saved lesson is only known once the page is interactive. Nothing moves    | Accept for now                                                                                                                                   |
| K-08 | The "This screen stopped working" page has not been triggered in a test                                                             | Its look and its Try again button are unverified                              | Test it in Phase 4, when the preview can fail                                                                                                    |

## Risks

| Risk                                                                                  | Likelihood | Effect                                    | Response                                                                              |
| ------------------------------------------------------------------------------------- | ---------- | ----------------------------------------- | ------------------------------------------------------------------------------------- |
| Writing accurate lessons for 608 stable features is far more work than the code       | High       | Phases 13, 14 and 19 dominate the project | Lesson tiers; one module at a time; the MVP is useful without them                    |
| We teach something wrong                                                              | Medium     | Loss of trust, which is the whole product | Behaviour claims are tested against browser measurements; the measured/explained rule |
| Learner content escapes the preview                                                   | Low        | Serious                                   | Several independent layers; the prototype attacks become permanent tests              |
| Beginners feel lost in a dense workspace                                              | Medium     | Fails its first audience                  | Explorer mode shows one control and no code; reviewed at Phases 2 and 5               |
| Overlays disagree with rendering in edge cases (transforms, writing modes, fragments) | Medium     | Misleading visuals                        | Test fixtures for these cases; hide an overlay that cannot be accurate and say why    |
| JavaScript grows past its budget                                                      | Medium     | Slow on phones                            | Budget check in CI from Phase 1                                                       |
| Dependencies move quickly                                                             | High       | Breakage                                  | Exact versions, committed lockfile, planned upgrades only                             |

## Not checked in Phase 0

- Any behaviour in WebKit or real Safari.
- Screen readers. The mockup was checked for contrast, basic keyboard selection and overflow only.
- Whether real beginners understand the proposed screens.
