import { rule } from './css'
import type { Lesson } from './schema'

const grid = (columns: string, more = '') =>
  rule('.products', `display: grid; grid-template-columns: ${columns}; gap: 8px${more}`)

export const repeatAndMinmax: Lesson = {
  module: 'grid',
  slug: 'repeat-and-minmax',
  title: 'repeat() and minmax()',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'repeat() writes the same columns several times. minmax() sets the smallest and the largest size of one column.',
  why: 'repeat(3, 1fr) is only a shorter way to write 1fr 1fr 1fr. The first part says how often, the second part what. minmax() has two parts as well: the column is never smaller than the first and, if the first allows it, never larger than the second. So a column can be flexible and still keep a limit.',
  predict: {
    text: 'The list has three columns. Now the template is repeat(2, 48px 1fr). What happens to the number of columns?',
    css: grid('repeat(2, 48px 1fr)'),
    what: 'columns',
    why: 'The browser repeats everything after the comma. Two times a pair makes four columns: 48px, 1fr, 48px and 1fr.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The numbers at the bottom are the sizes the browser worked out. repeat() is gone there: what counts is the list of columns it made.',
  examples: [
    { experiment: 'calendar', note: 'A week has seven days, so a month has seven equal columns.' },
    { experiment: 'product-grid', note: 'Try repeat(2, 1fr) for the shelf.' },
  ],
  related: [
    { id: 'property:grid-template-columns', note: 'Both functions are used here and for rows.' },
    { id: 'property:grid-auto-rows', note: 'Takes minmax(), but not repeat().' },
    {
      id: 'lesson:grid/auto-fit-and-auto-fill',
      note: 'Lets the browser decide how often to repeat.',
    },
    { id: 'property:min-width', note: 'Sets a limit for an item. minmax() sets it for a column.' },
  ],
  mistakes: [
    {
      title: 'Using fr as the smallest size',
      text: 'The first part of minmax() must be a size the browser can work out on its own, and a share is not. It ignores the whole declaration, so there is one column.',
      css: grid('repeat(3, minmax(1fr, 100px))'),
    },
    {
      title: 'A smallest size that does not fit',
      text: 'Three columns of at least 100px need 316px with their gaps. This list is 240px wide. The limit is stronger than the space, so the columns stick out.',
      css: grid('repeat(3, minmax(100px, 1fr))', '; width: 240px'),
    },
  ],
  comparison: {
    text: 'Both lists are 240px wide. In A the columns share the space equally. In B each column insists on 100px, so the grid is wider than the list.',
    a: grid('repeat(3, 1fr)', '; width: 240px'),
    b: grid('repeat(3, minmax(100px, 1fr))', '; width: 240px'),
  },
  advanced: [
    {
      title: 'A fixed largest size',
      text: 'These columns are 48px at least and 80px at most. With enough space they stop at 80px and the rest stays empty.',
      css: grid('repeat(3, minmax(48px, 80px))'),
    },
    {
      title: 'When the limits contradict each other',
      text: 'The smallest size is larger than the largest one. The smallest size wins, so every column is 80px.',
      css: grid('repeat(3, minmax(80px, 40px))'),
    },
    {
      title: 'Repeating a part of the list',
      text: 'repeat() can stand between other sizes. Here one column of 48px comes before three equal ones.',
      css: grid('48px repeat(3, 1fr)'),
    },
  ],
  practice: {
    task: 'Make four equal columns that fill the list together. With repeat() you write their size only once.',
    css: grid('64px 64px 64px'),
    goals: [
      { what: 'columns', is: 'exactly', value: 4 },
      { what: 'column-difference', is: 'exactly', value: 0 },
      { what: 'beside-columns', is: 'exactly', value: 0 },
    ],
    hint: 'Choose the layout with repeat(3, 1fr) and look at it in the code. Which part says how many?',
  },
  remember: [
    'repeat(how often, what) is a shorter way to write a list.',
    'minmax(smallest, largest) keeps a flexible column within limits.',
    'The smallest size wins, even when the columns no longer fit.',
  ],
  experiment: 'repeat-and-minmax',
  keywords: ['repeat', 'minmax', 'minimum', 'maximum', 'columns', 'limits', 'function'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
