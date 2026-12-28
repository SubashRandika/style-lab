import { rule } from './css'
import type { Lesson } from './schema'

const grid = (columns: string, more = '') =>
  rule('.products', `display: grid; grid-template-columns: ${columns}; gap: 8px${more}`)

export const frUnit: Lesson = {
  module: 'grid',
  slug: 'fr-unit',
  title: 'The fr unit',
  code: false,
  tier: 'full',
  facts: ['type:flex'],
  summary: 'One fr is one share of the space that is left in a grid.',
  why: 'The browser first takes off the gaps and the columns that have a size of their own. It adds up all the fr numbers, divides what is left by that total, and gives each column its part. So 1fr is not a size. How large it gets depends on the space and on the other columns.',
  predict: {
    text: 'The three columns are 1fr each. Now all three become 2fr. What happens to the width of the first column?',
    css: grid('2fr 2fr 2fr'),
    what: 'first-column',
    why: 'Every column has two shares now, but there are six shares instead of three. A third of the space is still a third.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The sizes are at the bottom. Turn on Set width and make the preview narrower: the fr columns get smaller, and a column in px does not.',
  examples: [
    {
      experiment: 'page-with-menu',
      note: 'The menu has a size of its own, and 1fr gives the text the rest.',
    },
    {
      experiment: 'product-grid',
      note: 'Equal columns that fill the shelf, without a percentage.',
    },
  ],
  related: [
    {
      id: 'property:grid-template-columns',
      note: 'fr only works in the template of a grid, and in the sizes of rows and columns that are added.',
    },
    {
      id: 'property:flex-grow',
      note: 'Shares space too, but between the items of a Flexbox line.',
    },
    {
      id: 'lesson:grid/content-sized-tracks',
      note: 'Explains why columns of 1fr are sometimes not equal.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting 1fr to be equal, whatever is inside',
      text: 'A column of 1fr does not get narrower than its content. The first product is 120px wide here, so its column is too, and the other two share what is left.',
      css: `${grid('1fr 1fr 1fr', '; width: 280px')}\n\n${rule('li:first-child', 'box-sizing: border-box; width: 120px')}`,
    },
    {
      title: 'Sharing a height that is not there',
      text: 'Rows can use fr as well, but this list has no height of its own, so there is nothing to divide. The browser works the other way round: the second row gets what its content needs for one share, and the first gets three times that. Most of it is empty. Use auto for rows that should follow their content.',
      css: grid('1fr 1fr 1fr', '; grid-template-rows: 3fr 1fr'),
    },
  ],
  comparison: {
    text: 'Both want a quarter, a quarter and a half. In A the percentages use the full width, and the two gaps come on top, so the grid sticks out by 16px. In B the gaps are taken off first, and everything fits.',
    a: grid('25% 25% 50%'),
    b: grid('1fr 1fr 2fr'),
  },
  advanced: [
    {
      title: 'Rows that share a height',
      text: 'The list is 240px tall now, so the rows divide exactly that. The first row gets three times as much of it as the second.',
      css: grid('1fr 1fr 1fr', '; height: 240px; grid-template-rows: 3fr 1fr'),
    },
    {
      title: 'Less than one share',
      text: 'When all the numbers together are below 1, they are parts of the space. 0.5fr alone takes half of it, and the other half stays empty.',
      css: grid('0.5fr'),
    },
  ],
  practice: {
    task: 'Make two columns. The first takes three quarters of the space that the gap leaves, and the second takes the last quarter.',
    css: grid('1fr 1fr 1fr'),
    goals: [
      { what: 'columns', is: 'exactly', value: 2 },
      { what: 'first-share', is: 'exactly', value: 75 },
      { what: 'beside-columns', is: 'exactly', value: 0 },
    ],
    hint: 'Three quarters and one quarter: how many shares does each column have?',
  },
  remember: [
    'fr shares out what is left after fixed sizes and gaps.',
    'The number only means something beside the other numbers.',
    'A column of 1fr does not get narrower than its content.',
  ],
  experiment: 'fr-unit',
  keywords: ['fr', 'fraction', 'share', 'remaining space', 'equal columns', 'flexible'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
