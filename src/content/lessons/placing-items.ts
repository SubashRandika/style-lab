import { rule } from './css'
import type { Lesson } from './schema'

const item = (declarations: string, more?: [selector: string, declarations: string]) =>
  [rule('.new', declarations), ...(more ? [rule(...more)] : [])].join('\n\n')

export const placingItems: Lesson = {
  module: 'grid',
  slug: 'placing-items',
  title: 'Placing items by line',
  code: false,
  tier: 'full',
  facts: [
    'property:grid-column',
    'property:grid-column-start',
    'property:grid-column-end',
    'property:grid-row',
    'property:grid-row-start',
    'property:grid-row-end',
  ],
  summary:
    'grid-column and grid-row say between which lines of the grid an item goes. Other items fill the cells around it.',
  why: 'The lines are numbered, beginning with 1 at the start edge. Counted from the other end they are −1, −2 and so on. grid-column: 2 / 4 is short for grid-column-start: 2 and grid-column-end: 4. Leave out the second number and the item covers one column. Items without a place of their own are put in the free cells afterwards.',
  predict: {
    text: 'The dark product covers two of the four columns. Now it gets grid-column: 1 / -1, so it covers all of them. What happens to the number of rows?',
    css: item('grid-column: 1 / -1'),
    what: 'rows',
    why: '−1 is the last line, so the first row is full. The other five products need two more rows.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The numbers above are the column lines, and those on the left are the row lines. The product starts at the first number you give and ends at the second.',
  examples: [
    {
      experiment: 'dashboard-chart',
      note: 'A chart covers two columns, so it gets more room than a single number.',
    },
    {
      experiment: 'timetable',
      note: 'A talk covers the hours it takes. The lines have names instead of numbers.',
    },
  ],
  related: [
    { id: 'property:grid-template-columns', note: 'Makes the lines that you count.' },
    { id: 'property:grid-area', note: 'Sets all four lines, or the name of an area.' },
    { id: 'property:grid-auto-flow', note: 'Decides how the other items fill the cells.' },
    { id: 'property:order', note: 'Changes who comes first, without a fixed place.' },
    { id: 'property:z-index', note: 'Decides who is on top when two items share a cell.' },
  ],
  mistakes: [
    {
      title: 'Counting columns instead of lines',
      text: '1 / 2 looks like the first two columns, but it goes from line 1 to line 2, and that is one column. Two columns are 1 / 3 or span 2.',
      css: item('grid-column: 1 / 2'),
    },
    {
      title: 'Using a line that does not exist',
      text: 'Four columns have five lines. The product asks for line 6, so the browser adds two columns at the end. The template did not plan for them.',
      css: item('grid-column: 6'),
    },
  ],
  comparison: {
    text: 'Both products cover two columns. A has a fixed place, from line 2 to line 4, and the first cell stays empty. B only says how many columns it needs, so the browser starts at the first free cell.',
    a: item('grid-column: 2 / 4'),
    b: item('grid-column: span 2'),
  },
  advanced: [
    {
      title: 'Two items in one cell',
      text: 'Both have the same place, so they lie on top of each other. The one that comes later in the HTML is in front. Nothing is pushed away, as it would be without a grid.',
      css: item('grid-column: 1; grid-row: 1', ['li:last-child', 'grid-column: 1; grid-row: 1']),
    },
    {
      title: 'Counting from the end',
      text: '-3 / -1 covers the last two columns of the template, however many there are.',
      css: item('grid-column: -3 / -1'),
    },
    {
      title: 'A start and a number of columns',
      text: 'span also works together with a line. This product starts at line 2 and covers three columns.',
      css: item('grid-column: 2 / span 3'),
    },
  ],
  practice: {
    task: 'Move the dark product to the top right corner. It covers the last two columns and the first two rows.',
    css: item('grid-column: auto'),
    goals: [
      { what: 'column-from', is: 'exactly', value: 3 },
      { what: 'column-to', is: 'exactly', value: 5 },
      { what: 'row-from', is: 'exactly', value: 1 },
      { what: 'row-to', is: 'exactly', value: 3 },
    ],
    hint: 'Four columns have five lines. Set the start and the end of the columns, then of the rows.',
  },
  remember: [
    'The numbers belong to the lines, not to the columns.',
    '1 / -1 goes from the first line to the last one of the template.',
    'span says how many. The browser looks for the place.',
  ],
  experiment: 'grid-column',
  keywords: ['place', 'line', 'span', 'position', 'overlap', 'full width', 'cover columns'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
