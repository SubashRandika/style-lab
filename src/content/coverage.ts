import { facts, sources } from '@/registry'
import { availability, availabilityLabels, kindLabels, type Availability } from '@/registry/labels'
import { kinds } from '@/registry/schema'
import { features, lessonByFact } from './curriculum'
import { steps } from './lessons/schema'
import { modules } from './modules'

const row = (cells: (string | number)[]) => `| ${cells.join(' | ')} |`
const table = (head: string[], rows: (string | number)[][]) =>
  [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n')
const percent = (part: number, whole: number) =>
  part === 0 ? '0%' : `${Math.max(0.1, (part / whole) * 100).toFixed(1)}%`

/** docs/CSS_COVERAGE_TRACKER.md. Only data: a claim here must follow from the registry or a lesson. */
export function coverageReport() {
  const inScope = features.filter((feature) => /widely|newly/.test(feature.availability))
  const complete = inScope.filter((feature) => feature.progress === 'complete').length
  const started = inScope.filter((feature) => feature.progress === 'started').length
  const supports = Object.keys(availabilityLabels) as Availability[]
  const taught = facts.filter((fact) => lessonByFact.has(fact.id))
  const missing = facts.filter(
    (fact) => /widely|newly/.test(availability(fact)) && !fact.syntax && fact.kind !== 'selector',
  )

  return `# CSS coverage tracker

Generated from the registry and the lessons by \`npm run coverage:update\`. Do not edit it by hand: a test fails if it is out of date.

**${complete} of ${inScope.length} stable features have a complete lesson (${percent(complete, inScope.length)}).** ${started} more ${started === 1 ? 'has' : 'have'} a lesson in progress. Having a facts page or a short note does not count as coverage.

"Stable" means it works in every major browser and is neither deprecated nor vendor-specific. P19-AC02 is measured against that number.

## By module

${table(
  [
    'Module',
    'Features',
    'Stable',
    'Lesson complete',
    'Lesson started',
    'Short note',
    'No lesson yet',
  ],
  modules.map(({ slug, title }) => {
    const own = features.filter((feature) => feature.module === slug)
    const at = (progress: string) => own.filter((feature) => feature.progress === progress).length
    return [
      title,
      own.length,
      inScope.filter((feature) => feature.module === slug).length,
      at('complete'),
      at('started'),
      at('note'),
      at('none'),
    ]
  }),
)}

## By kind and browser support

${table(
  ['Kind', 'Total', ...supports.map((name) => availabilityLabels[name])],
  kinds.map((kind) => {
    const own = features.filter((feature) => feature.kind === kind)
    return [
      kindLabels[kind].many,
      own.length,
      ...supports.map((name) => own.filter((feature) => feature.availability === name).length),
    ]
  }),
)}

## Features with a lesson

A lesson is complete when all five steps are done.

${table(
  ['Feature', ...steps.map((step) => step[0]!.toUpperCase() + step.slice(1))],
  taught.map((fact) => [
    `\`${fact.name}\``,
    ...steps.map((step) => (lessonByFact.get(fact.id)!.done.includes(step) ? 'Done' : 'Not yet')),
  ]),
)}

## Gaps in the sources

${missing.length} stable features have no syntax in our sources, so their pages say so: ${missing.map((fact) => `\`${fact.name}\``).join(', ')}.

## How features are counted

- One entry per top-level feature in \`@mdn/browser-compat-data\`. Features that only a specification describes, and no browser has recorded, are not counted.
- Property values, such as \`space-evenly\`, belong to their property. Functions such as \`linear-gradient()\` belong to the value type they produce.

## Sources and licences

${table(
  ['Source', 'Version', 'Licence', 'Used for'],
  [
    [
      '`@webref/css`',
      sources['@webref/css']!,
      'MIT',
      'Syntax, initial values, specification links',
    ],
    [
      '`@mdn/browser-compat-data`',
      sources['@mdn/browser-compat-data']!,
      'CC0-1.0',
      'Browser support',
    ],
    [
      '`web-features`',
      sources['web-features']!,
      'Apache-2.0',
      'Whether every major browser has it',
    ],
  ],
)}
`
}
