import { rule } from './css'
import type { Lesson } from './schema'

const list = (declarations: string) => rule('.products', declarations)
const grid = (declarations: string) => list(`display: grid; ${declarations}; gap: 8px`)

export const columnsAndRows: Lesson = {
  module: 'grid',
  slug: 'columns-and-rows',
  title: 'Columns and rows',
  code: false,
  tier: 'full',
  facts: ['property:grid-template-columns', 'property:grid-template-rows'],
  summary:
    'grid-template-columns lists the columns of a grid, one size for each. grid-template-rows does the same for rows.',
  why: 'Three sizes make three columns. The items then fill the cells in the order of the HTML: the first row from start to end, then the next. You seldom need to list the rows. When the items need another row, the browser adds one and makes it as tall as its content.',
  predict: {
    text: 'Six products are in three columns, so there are two rows. Now the list gets a fourth column. What happens to the number of rows?',
    css: grid('grid-template-columns: 64px 64px 64px 64px'),
    what: 'rows',
    why: 'Four products fit in the first row and the other two need a second one. Two cells stay empty. The columns are there whether or not an item fills them.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The numbers at the edges belong to the lines between the columns and rows. Three columns have four lines, because the last column needs one after it too.',
  examples: [
    {
      experiment: 'form-labels',
      note: 'Labels and fields share two columns, so all the fields start at the same place.',
    },
    {
      experiment: 'product-grid',
      note: 'Products with pictures. The list decides how many are beside each other, and the products themselves need no width.',
    },
  ],
  related: [
    { id: 'property:gap', note: 'Makes room between the columns and rows, not at the outside.' },
    { id: 'type:flex', note: 'The fr unit. It gives a column a share of the space that is left.' },
    {
      id: 'property:grid-auto-rows',
      note: 'Sets the size of the rows that the browser adds.',
    },
    {
      id: 'property:flex-wrap',
      note: 'Also makes rows, but each line shares out its own space. Items of different lines need not line up.',
    },
  ],
  mistakes: [
    {
      title: 'Listing columns without display: grid',
      text: 'The columns are there in the code, but the list is still a normal block. The browser ignores them and puts the products below each other.',
      css: list('grid-template-columns: 64px 64px 64px; gap: 8px'),
    },
    {
      title: 'Fixed columns in a narrow place',
      text: 'A column of 120px stays 120px. These three need 376px with their gaps, and the list is 240px wide, so they stick out. For a page that changes its width, let at least one column be flexible.',
      css: list('display: grid; width: 240px; grid-template-columns: 120px 120px 120px; gap: 8px'),
    },
    {
      title: 'Giving rows a fixed height',
      text: 'The rows are 20px, and the names need more. The rows do not grow, so the names stick out of their boxes. With auto a row is as tall as its content.',
      css: grid('grid-template-columns: 64px 64px 64px; grid-template-rows: 20px 20px'),
    },
  ],
  comparison: {
    text: 'A has three columns of 64px and leaves the rest of the list empty. B has two: the first is 64px and the second takes all that is left. Six products then need three rows instead of two.',
    a: grid('grid-template-columns: 64px 64px 64px'),
    b: grid('grid-template-columns: 64px 1fr'),
  },
  advanced: [
    {
      title: 'Size only the rows that need it',
      text: 'The template lists one row, of 100px. The products need two, so the browser adds the second and gives it the height of its content.',
      css: grid('grid-template-columns: 64px 64px 64px; grid-template-rows: 100px'),
    },
    {
      title: 'Percentages leave no room for the gap',
      text: 'Two columns of 50% fill the whole width. The gap comes on top, so the grid sticks out by exactly 8px. With 1fr 1fr the gap is taken off first and everything fits.',
      css: grid('grid-template-columns: 50% 50%'),
    },
    {
      title: 'One width for the whole column',
      text: 'With max-content the widest product in a column decides, and the others in that column become just as wide. That is why the edges line up from row to row.',
      css: grid('grid-template-columns: max-content max-content max-content'),
    },
  ],
  practice: {
    task: 'Make two columns instead of three. The first is always 120px wide, and the second takes all the space that is left.',
    css: grid('grid-template-columns: 64px 64px 64px'),
    goals: [
      { what: 'columns', is: 'exactly', value: 2 },
      { what: 'first-column', is: 'exactly', value: 120 },
      { what: 'beside-columns', is: 'exactly', value: 0 },
    ],
    hint: 'Try the layout with one fixed and one flexible column. Then change the size of its first column.',
  },
  remember: [
    'One size in the template makes one column or one row.',
    'Items fill the cells row by row. The browser adds rows when it needs them.',
    'A fixed size never adapts, so columns can stick out and rows can be too low.',
  ],
  experiment: 'grid-template-columns',
  keywords: ['grid', 'columns', 'rows', 'tracks', 'layout', 'side by side', 'template'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
