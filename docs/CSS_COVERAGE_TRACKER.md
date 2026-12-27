# CSS coverage tracker

Generated from the registry and the lessons by `npm run coverage:update`. Do not edit it by hand: a test fails if it is out of date.

**1 of 608 stable features have a complete lesson (0.2%).** 1 more has a lesson in progress. Having a facts page does not count as coverage.

"Stable" means it works in every major browser and is neither deprecated nor vendor-specific. P19-AC02 is measured against that number.

## By module

| Module                                 | Features | Stable | Lesson complete | Lesson started | No lesson yet |
| -------------------------------------- | -------- | ------ | --------------- | -------------- | ------------- |
| CSS fundamentals                       | 3        | 3      | 0               | 0              | 3             |
| Selectors                              | 48       | 37     | 0               | 0              | 48            |
| Cascade and inheritance                | 4        | 4      | 0               | 0              | 4             |
| Colours                                | 4        | 2      | 0               | 0              | 4             |
| Units, values and functions            | 41       | 39     | 0               | 0              | 41            |
| Box model and sizing                   | 47       | 36     | 1               | 0              | 46            |
| Typography and text                    | 108      | 74     | 0               | 0              | 108           |
| Backgrounds                            | 14       | 14     | 0               | 0              | 14            |
| Borders and outlines                   | 113      | 67     | 0               | 0              | 113           |
| Display and document flow              | 5        | 4      | 0               | 0              | 5             |
| Positioning and stacking               | 26       | 25     | 0               | 0              | 26            |
| Flexbox                                | 25       | 16     | 0               | 1              | 24            |
| CSS Grid                               | 21       | 20     | 0               | 0              | 21            |
| Multi-column and fragmentation         | 63       | 12     | 0               | 0              | 63            |
| Responsive design                      | 6        | 5      | 0               | 0              | 6             |
| Images and replaced elements           | 9        | 5      | 0               | 0              | 9             |
| Visual effects                         | 34       | 19     | 0               | 0              | 34            |
| Transforms and perspective             | 23       | 18     | 0               | 0              | 23            |
| Transitions and animations             | 56       | 40     | 0               | 0              | 56            |
| Scrolling and overflow                 | 64       | 36     | 0               | 0              | 64            |
| Interaction and UI states              | 98       | 46     | 0               | 0              | 98            |
| Modern CSS language features           | 27       | 14     | 0               | 0              | 27            |
| Internationalisation and accessibility | 22       | 10     | 0               | 0              | 22            |
| Advanced CSS engineering               | 75       | 62     | 0               | 0              | 75            |

## By kind and browser support

| Kind        | Total | All major browsers | All major browsers, recently | Some browsers | Support not classified | Deprecated | Vendor-specific |
| ----------- | ----- | ------------------ | ---------------------------- | ------------- | ---------------------- | ---------- | --------------- |
| Properties  | 675   | 388                | 48                           | 148           | 21                     | 19         | 51              |
| Selectors   | 159   | 73                 | 19                           | 29            | 5                      | 1          | 32              |
| At-rules    | 25    | 12                 | 6                            | 6             | 0                      | 1          | 0               |
| Functions   | 45    | 26                 | 8                            | 7             | 3                      | 0          | 1               |
| Value types | 32    | 27                 | 1                            | 2             | 1                      | 1          | 0               |

## Features with a lesson

A lesson is complete when all five steps are done.

| Feature           | Lesson | Controls | Example | Visualisation | Tests |
| ----------------- | ------ | -------- | ------- | ------------- | ----- |
| `box-sizing`      | Done   | Done     | Done    | Done          | Done  |
| `justify-content` | Done   | Done     | Done    | Not yet       | Done  |

## Gaps in the sources

31 stable features have no syntax in our sources, so their pages say so: `--*`, `@charset`, `@starting-style`, `<angle>`, `<angle-percentage>`, `<basic-shape>`, `<blend-mode>`, `<calc-keyword>`, `<color>`, `<dimension>`, `<easing-function>`, `<filter-function>`, `<flex>`, `Global keywords`, `<gradient>`, `<image>`, `<integer>`, `<length>`, `<length-percentage>`, `<line-style>`, `<line-width>`, `<number>`, `<overflow>`, `<percentage>`, `<position>`, `<ratio>`, `<resolution>`, `<string>`, `<text-edge>`, `<time>`, `<transform-function>`.

## How features are counted

- One entry per top-level feature in `@mdn/browser-compat-data`. Features that only a specification describes, and no browser has recorded, are not counted.
- Property values, such as `space-evenly`, belong to their property. Functions such as `linear-gradient()` belong to the value type they produce.

## Sources and licences

| Source                     | Version | Licence    | Used for                                    |
| -------------------------- | ------- | ---------- | ------------------------------------------- |
| `@webref/css`              | 8.8.4   | MIT        | Syntax, initial values, specification links |
| `@mdn/browser-compat-data` | 8.1.14  | CC0-1.0    | Browser support                             |
| `web-features`             | 3.51.0  | Apache-2.0 | Whether every major browser has it          |
