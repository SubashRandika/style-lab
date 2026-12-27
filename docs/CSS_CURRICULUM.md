# CSS curriculum

Status: approved 2026-12-26. The topic list for all 24 modules is in section 8 of `MASTER_BRIEF.md`. This document says how those topics become lessons.

## Three lesson tiers

The current web data lists 675 CSS properties alone. Giving `justify-content` and `-webkit-box-reflect` the same ten-section lesson would cost a lot and teach little, so depth follows usefulness.

| Tier      | For                                            | Contains                                                                              |
| --------- | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| Full      | Concepts people use or struggle with often     | All ten sections from the brief, a real component, an overlay, a practice task        |
| Compact   | Supported but narrower features                | Explanation, live controls, one realistic example, one common mistake, related topics |
| Reference | Vendor-only, deprecated, or not in any browser | Facts, support, why to avoid it or what to use instead                                |

A lesson can cover several features. For example, one lesson on border sides teaches all four sides and their logical versions. Each feature belongs to one module and has at most one lesson responsible for it. By Phase 19 every stable feature has one.

## Which tier a feature gets

1. Vendor-prefixed or deprecated: Reference, unless a prefix is still needed in practice.
2. Not in any browser: Reference, labelled experimental.
3. In some browsers (limited availability): Compact, labelled, with support detection.
4. In all major browsers (Baseline newly or widely available): Compact at least; Full if it is named in section 8 of the brief.

## Accuracy

- Facts come from the generated registry and are not retyped.
- Explanations are original. MDN prose is not copied: its licence (CC BY-SA) would also apply to our text.
- Every claim about visible behaviour in a Full lesson has a test that measures it in a real browser.
- Topics a browser API cannot reveal, such as cascade origins, are marked as explained.

## Lesson sections

Following section 9 of the brief: introduction, visual explanation, playground, real examples, relationships, common mistakes, comparison, advanced behaviour, practice, summary. Explorer shows the first three and the summary by default, and the others open on demand.

## Order of delivery

| Phase | Modules                                                                                                                                                                                                |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4     | Eight starter experiments: background colour, width, height, padding, margin, border radius, display, justify content                                                                                  |
| 5     | 06 Box model and sizing                                                                                                                                                                                |
| 6     | 12 Flexbox                                                                                                                                                                                             |
| 7     | 13 Grid                                                                                                                                                                                                |
| 13    | 01 Fundamentals, 02 Selectors, 03 Cascade, 04 Colours, 05 Units, 07 Typography, 08 Backgrounds, 09 Borders, 10 Display and flow, 11 Positioning. One at a time                                         |
| 14    | 14 Multi-column, 15 Responsive, 16 Images, 17 Effects, 18 Transforms, 19 Motion, 20 Scrolling, 21 Interaction, 22 Modern CSS, 23 Internationalisation and accessibility, 24 Engineering. One at a time |

Until Module 01 arrives in Phase 13, the page "How to read a CSS rule" (`/learn/how-to-read-css`) is the only introduction to CSS syntax. Explorer mode needs no code.

## The box model lessons

In the order in which they build on each other. All are Full, except the last two, which are Compact.

1. The box and its layers
2. Width and height
3. `padding`
4. `margin`
5. Margins that collapse
6. `box-sizing`
7. Percentage sizes
8. Minimum and maximum sizes
9. Sizes that come from the content
10. `aspect-ratio`
11. Logical sizes and spacing
12. `margin-trim`
13. `interpolate-size`

Together they cover 38 of the 47 features of the module. The other nine are Reference: a short note on their facts page says what to use instead.

## Writing a new lesson

`src/content/lessons/box-sizing.ts` is the pattern the owner approved. Write the text, then a test for every claim in it, and only then list "tests" as done. Two rules came out of the box model:

- Whatever "See it" asks for must be possible with the controls that Explorer shows.
- Check every example in a narrow and in a wide preview. A text that wraps on a phone may fit on one line on a large screen, and then there is nothing to see.
