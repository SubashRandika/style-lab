import { rule } from './css'
import type { Lesson } from './schema'

const list = (declarations: string) => rule('.products', `display: grid; ${declarations}; gap: 8px`)

export const gridShorthands: Lesson = {
  module: 'grid',
  slug: 'grid-shorthands',
  title: 'The shorthands grid and grid-template',
  code: false,
  tier: 'full',
  facts: ['property:grid', 'property:grid-template'],
  summary: 'Both set the rows and columns of a grid in one declaration, with a slash between them.',
  why: 'Rows come first, then the slash, then columns. grid-template sets the template: rows, columns and the map of areas. grid can do the same, and it can also say what happens with added rows or columns: auto-flow stands in the place of the direction in which they are added. grid resets everything that it does not mention.',
  predict: {
    text: 'The rows are listed as 64px 64px. Now that part becomes auto-flow 64px, so rows of 64px are added as needed. What happens to the height of the list?',
    css: list('grid: auto-flow 64px / repeat(3, 1fr)'),
    what: 'height',
    why: 'Six products in three columns need two rows either way, and each is 64px. The difference would show with a seventh product.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The table in the inspector says which rows are implicit. With auto-flow all of them are.',
  examples: [
    {
      experiment: 'page-template',
      note: 'A map of names with a height after each row and the widths after the slash.',
    },
  ],
  related: [
    { id: 'property:grid-template-rows', note: 'The part before the slash.' },
    { id: 'property:grid-template-columns', note: 'The part after the slash.' },
    { id: 'property:grid-template-areas', note: 'The names in quotes.' },
    { id: 'property:grid-auto-flow', note: 'What auto-flow in the shorthand sets.' },
    { id: 'property:gap', note: 'Is not part of either shorthand.' },
  ],
  mistakes: [
    {
      title: 'Writing the columns first',
      text: 'What stands before the slash are rows. This makes three rows and one column. Think of the order down, then across.',
      css: list('grid: 1fr 1fr 1fr / auto'),
    },
    {
      title: 'Setting a longhand before the shorthand',
      text: 'grid resets grid-auto-rows, because it does not mention it. So the second row is only as tall as its content and not 100px. Write the longhand after the shorthand.',
      css: list('grid-auto-rows: 100px; grid: 64px / repeat(3, 1fr)'),
    },
  ],
  comparison: {
    text: 'A lists two rows and three columns. B lists three rows and two columns. Only the parts around the slash are different.',
    a: list('grid: 64px 64px / repeat(3, 1fr)'),
    b: list('grid: repeat(3, 64px) / 1fr 1fr'),
  },
  advanced: [
    {
      title: 'grid-template resets less',
      text: 'It only touches the template. grid-auto-rows keeps its value, so the added row is 100px.',
      css: list('grid-auto-rows: 100px; grid-template: 64px / repeat(3, 1fr)'),
    },
    {
      title: 'Adding columns',
      text: 'auto-flow after the slash means that columns are added. There are two rows, and as many columns of 64px as the products need.',
      css: list('grid: 64px 64px / auto-flow 64px'),
    },
  ],
  practice: {
    task: 'Make three equal columns, and give every row a height of 64px. Try to do it in one declaration.',
    css: list('grid: 64px / 1fr 1fr'),
    goals: [
      { what: 'columns', is: 'exactly', value: 3 },
      { what: 'column-difference', is: 'exactly', value: 0 },
      { what: 'row-height', is: 'exactly', value: 64 },
    ],
    hint: 'First the rows, then a slash, then the columns.',
  },
  remember: [
    'Rows come before the slash, columns after it.',
    'grid resets what it does not mention. grid-template only the template.',
    'auto-flow marks the direction in which rows or columns are added.',
  ],
  experiment: 'grid',
  keywords: ['shorthand', 'slash', 'grid-template', 'auto-flow', 'reset'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
