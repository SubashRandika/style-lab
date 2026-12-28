import { rule } from './css'
import type { Lesson } from './schema'

const grid = (columns: string, declarations: string) =>
  rule('.products', `display: grid; grid-template-columns: ${columns}; ${declarations}`)
const FIXED = 'repeat(3, 64px)'

export const aligningTheGrid: Lesson = {
  module: 'grid',
  slug: 'aligning-the-grid',
  title: 'Gaps, and aligning the whole grid',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'gap makes room between the columns and rows. justify-content and align-content move all of them inside the container.',
  why: 'The browser sizes the columns first and adds the gaps. If the container is larger than that, space is left over. justify-content says where it goes across, and align-content says it for the rows. The items do not matter here: they move along with their columns.',
  predict: {
    text: 'Three columns of 64px are at the start of the list. Now justify-content is space-between. What happens to the width of the first column?',
    css: grid(FIXED, 'justify-content: space-between; gap: 8px'),
    what: 'first-column',
    why: 'Only the space between the columns gets larger. The columns keep their 64px.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The dotted area is free space. Watch how it moves when you choose another value.',
  examples: [
    {
      experiment: 'keypad',
      note: 'The keys should not grow, so the whole keypad goes to the middle.',
    },
  ],
  related: [
    { id: 'property:gap', note: 'Has a lesson of its own in the Flexbox module.' },
    { id: 'property:justify-content', note: 'Works on items in Flexbox, and on columns here.' },
    {
      id: 'property:align-content',
      note: 'The same for rows. It needs a container with a height.',
    },
    {
      id: 'lesson:grid/aligning-in-cells',
      note: 'Moves the items inside the cells.',
    },
  ],
  mistakes: [
    {
      title: 'Aligning columns that use all the space',
      text: 'Columns of 1fr take everything that is left. There is no free space, so center changes nothing.',
      css: grid('1fr 1fr 1fr', 'justify-content: center; gap: 8px'),
    },
    {
      title: 'Expecting a gap at the outside',
      text: 'The gap of 24px is only between the columns and rows. For room around all of them, give the container padding.',
      css: grid('1fr 1fr 1fr', 'gap: 24px'),
    },
  ],
  comparison: {
    text: 'Both lists have the same free space. A puts all of it between the columns, so the outer ones touch the edges. B keeps the columns together and puts half of the space on each side.',
    a: grid(FIXED, 'justify-content: space-between; gap: 8px'),
    b: grid(FIXED, 'justify-content: center; gap: 8px'),
  },
  advanced: [
    {
      title: 'Different gaps for rows and columns',
      text: 'With two values the first is between the rows and the second between the columns.',
      css: grid(FIXED, 'gap: 24px 8px'),
    },
    {
      title: 'Moving the rows as well',
      text: 'The list is 200px tall now. align-content puts the rows in the middle of that height. Without a height there is no free space above or below.',
      css: grid(FIXED, 'height: 200px; align-content: center; gap: 8px'),
    },
    {
      title: 'Columns of auto grow on their own',
      text: 'Without justify-content, columns of auto share the free space and fill the list. With start they stay as wide as their content.',
      css: grid('auto auto auto', 'justify-content: start; gap: 8px'),
    },
  ],
  practice: {
    task: 'Keep the three columns at 64px and put them in the middle of the list, with 24px between them.',
    css: grid(FIXED, 'gap: 8px'),
    goals: [
      { what: 'first-column', is: 'exactly', value: 64 },
      { what: 'space-between-columns', is: 'exactly', value: 24 },
      { what: 'columns-off-centre', is: 'exactly', value: 0 },
    ],
    hint: 'One property sets the space between the columns, and another moves all of them.',
  },
  remember: [
    'gap is between columns and rows, never at the outside.',
    'justify-content moves the columns, align-content the rows.',
    'Without free space they do nothing.',
  ],
  experiment: 'aligning-the-grid',
  keywords: ['gap', 'center grid', 'justify-content', 'align-content', 'place-content', 'spacing'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
