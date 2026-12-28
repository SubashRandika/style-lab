import { rule } from './css'
import type { Lesson } from './schema'

const grid = (declarations: string, more?: [selector: string, declarations: string]) =>
  [
    rule('.products', `display: grid; ${declarations}; gap: 8px`),
    ...(more ? [rule(...more)] : []),
  ].join('\n\n')
const THREE = 'grid-template-columns: 1fr 1fr 1fr'

export const implicitTracks: Lesson = {
  module: 'grid',
  slug: 'implicit-tracks',
  title: 'Rows and columns the browser adds',
  code: false,
  tier: 'full',
  facts: ['property:grid-auto-rows', 'property:grid-auto-columns'],
  summary:
    'When items need more rows or columns than the template has, the browser adds them. grid-auto-rows and grid-auto-columns set their size.',
  why: 'You often do not know how many items there will be. So you list the columns and let the browser add a row whenever one is full. A row in the template is called explicit, and an added one implicit. The two have different properties for their size: grid-template-rows for the rows you list, grid-auto-rows for all the others.',
  predict: {
    text: 'Both rows are added by the browser, and grid-auto-rows makes them 64px. Now that size is in grid-template-rows instead. What happens to the height of the list?',
    css: grid(`${THREE}; grid-template-rows: 64px`),
    what: 'height',
    why: 'The template sets only the first row. The second is added, has no size any more and becomes as tall as its content, which is less.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The table in the inspector says for each row whether it is implicit. When a template has some of the rows, the added ones have stripes.',
  examples: [
    {
      experiment: 'calendar',
      note: 'Some months need five weeks and some six. Each week gets the same height.',
    },
  ],
  related: [
    { id: 'property:grid-template-rows', note: 'Lists the rows that are always there.' },
    { id: 'property:grid-auto-flow', note: 'Decides whether rows or columns are added.' },
    {
      id: 'lesson:grid/placing-items',
      note: 'An item on a line outside the template also adds rows or columns.',
    },
  ],
  mistakes: [
    {
      title: 'Extra rows that nobody asked for',
      text: 'The last product asks for row 4. To get there the browser adds rows 3 and 4. Nothing is in row 3, so you see a gap that no declaration explains.',
      css: grid(`${THREE}; grid-auto-rows: 64px`, ['li:last-child', 'grid-row: 4']),
    },
    {
      title: 'Expecting grid-auto-columns to make columns',
      text: 'It only sets the size of columns that are added, and six products need just one. For more columns use grid-template-columns.',
      css: grid('grid-auto-columns: 64px'),
    },
  ],
  comparison: {
    text: 'In A every row is 24px, and the names stick out of their boxes. In B 24px is only the smallest size, so the rows grow until the names fit.',
    a: grid(`${THREE}; grid-auto-rows: 24px`),
    b: grid(`${THREE}; grid-auto-rows: minmax(24px, auto)`),
  },
  advanced: [
    {
      title: 'Sizes that take turns',
      text: 'With several sizes the added rows use them one after the other and then start again. The first row is 40px, the second 80px.',
      css: grid(`${THREE}; grid-auto-rows: 40px 80px`),
    },
    {
      title: 'Adding columns instead',
      text: 'With grid-auto-flow: column and two rows in the template, the browser fills the first column and then adds another. Each one is 64px wide.',
      css: grid('grid-template-rows: auto auto; grid-auto-flow: column; grid-auto-columns: 64px'),
    },
  ],
  practice: {
    task: 'Only the first row is 80px tall. Make every row 80px, also those the browser adds.',
    css: grid(`${THREE}; grid-template-rows: 80px`),
    goals: [
      { what: 'rows', is: 'exactly', value: 2 },
      { what: 'row-height', is: 'exactly', value: 80 },
    ],
    hint: 'The template is for rows you list. Which property is for the others?',
  },
  remember: [
    'The browser adds rows when the items need them.',
    'grid-template-rows sizes the rows you list, grid-auto-rows the added ones.',
    'An item far outside the template leaves empty rows or columns behind.',
  ],
  experiment: 'grid-auto-rows',
  keywords: ['implicit', 'explicit', 'added rows', 'extra row', 'unexpected row', 'row height'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
