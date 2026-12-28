import { rule } from './css'
import type { Lesson } from './schema'

const grid = (declarations: string, more?: [selector: string, declarations: string]) =>
  [
    rule('.wall', `display: grid; ${declarations}; gap: 8px`),
    ...(more ? [rule(...more)] : []),
  ].join('\n\n')
const THREE = 'grid-template-columns: 1fr 1fr 1fr'

export const automaticPlacement: Lesson = {
  module: 'grid',
  slug: 'automatic-placement',
  title: 'Automatic placement',
  code: false,
  tier: 'full',
  facts: ['property:grid-auto-flow'],
  summary:
    'grid-auto-flow decides in which direction the browser fills the cells, and whether later items may fill earlier holes.',
  why: 'Items that have no place are put in the grid one after the other. The browser never looks back: when a wide item does not fit in what is left of a row, it starts in the next one and the cell before it stays empty. With dense it looks from the start for every item, so a small one can move into such a hole.',
  predict: {
    text: 'Moor is two columns wide and leaves a hole in the first row. Now grid-auto-flow is dense. What happens to the number of rows?',
    css: grid(`${THREE}; grid-auto-flow: dense`),
    what: 'rows',
    why: 'Coast moves up into the hole and Dale follows, so the third row is no longer needed.',
  },
  visual:
    'Turn on X-Ray and choose Grid. auto 1, auto 2 and so on show the order in the HTML. With dense the numbers are no longer in order on the page.',
  examples: [
    {
      experiment: 'gallery-without-holes',
      note: 'The order of the pictures is not important here, so they may fill the holes.',
    },
  ],
  related: [
    {
      id: 'lesson:grid/implicit-tracks',
      note: 'Rows or columns are added in the direction of the flow.',
    },
    { id: 'property:grid-column', note: 'Gives an item its place, or its width with span.' },
    { id: 'property:order', note: 'Changes which item is placed first.' },
  ],
  mistakes: [
    {
      title: 'Using dense where the order matters',
      text: 'Coast comes after Moor in the HTML but stands before it on the page. Someone who uses the Tab key or a screen reader gets the order of the HTML. For steps or search results that is confusing.',
      css: grid(`${THREE}; grid-auto-flow: dense`),
    },
    {
      title: 'Choosing column without listing rows',
      text: 'The browser fills a column until its rows are used up. There is only one row, so every product gets a new column.',
      css: grid('grid-auto-flow: column'),
    },
  ],
  comparison: {
    text: 'The same five products. A keeps their order and has holes. B fills the holes and needs one row less, but Coast is now before Moor.',
    a: grid(`${THREE}; grid-auto-flow: row`),
    b: grid(`${THREE}; grid-auto-flow: dense`),
  },
  advanced: [
    {
      title: 'Filling column by column',
      text: 'With three rows in the template the products run down first and then to the next column. This is how a list in two columns is usually read.',
      css: grid('grid-template-rows: auto auto auto; grid-auto-flow: column', [
        '.wide',
        'grid-column: auto',
      ]),
    },
    {
      title: 'Items with a place go first',
      text: 'Dale is last in the HTML, but it has a row and a column of its own. The browser places it before all the others, and they fill the cells around it.',
      css: grid(THREE, ['li:last-child', 'grid-row: 1; grid-column: 1']),
    },
  ],
  practice: {
    task: 'Close the holes without changing the HTML. No cell of the grid may be empty.',
    css: grid(THREE),
    goals: [
      { what: 'columns', is: 'exactly', value: 3 },
      { what: 'empty-cells', is: 'exactly', value: 0 },
    ],
    hint: 'Which value lets the browser go back to an earlier hole?',
  },
  remember: [
    'Items fill the cells in the order of the HTML, and the browser does not look back.',
    'dense fills holes, but the order on the page changes.',
    'column needs rows in the template.',
  ],
  experiment: 'grid-auto-flow',
  keywords: ['auto flow', 'dense', 'holes', 'empty cells', 'order', 'masonry', 'fill gaps'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
