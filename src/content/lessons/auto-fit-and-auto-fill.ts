import { rule } from './css'
import type { Lesson } from './schema'

const grid = (columns: string, more = '') =>
  rule('.services', `display: grid; grid-template-columns: ${columns}; gap: 8px${more}`)

export const autoFitAndAutoFill: Lesson = {
  module: 'grid',
  slug: 'auto-fit-and-auto-fill',
  title: 'auto-fit and auto-fill',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'Inside repeat(), both let the browser count how many columns fit. They differ in what happens to columns that stay empty.',
  why: 'The browser takes the smallest size of the column, adds the gap and looks how often that fits. This makes a layout that follows the width without a media query. If there are more columns than items, some stay empty. auto-fill keeps them. auto-fit gives them no width and no gap, so the filled columns can use the space.',
  predict: {
    text: 'The list uses auto-fill. More columns fit than there are services, so some are empty. Now it uses auto-fit. What happens to the first column?',
    css: grid('repeat(auto-fit, minmax(64px, 1fr))'),
    what: 'first-column',
    why: 'The empty columns have no width any more. Their space goes to the three columns with a service in them.',
  },
  visual:
    'Turn on X-Ray and choose Grid. With auto-fill you see empty cells after the last service. Turn on Set width and drag it: columns appear and disappear as they fit.',
  examples: [
    {
      experiment: 'responsive-gallery',
      note: 'Pictures of at least 100px, as many in a row as the page allows.',
    },
    {
      experiment: 'product-grid',
      note: 'Products are never narrower than you decide, on every screen.',
    },
  ],
  related: [
    { id: 'lesson:grid/repeat-and-minmax', note: 'Explains the two functions this is built from.' },
    { id: 'property:grid-template-columns', note: 'The property they are used in.' },
    {
      id: 'property:flex-wrap',
      note: 'Also moves items to a new line, but the items of the last line can get other widths.',
    },
    { id: 'at-rule:media', note: 'Changes a layout at a width that you choose yourself.' },
  ],
  mistakes: [
    {
      title: 'Seeing no difference between the two',
      text: 'This list is 200px wide, so only two columns fit. The three services fill both. No column is empty, and auto-fit does the same as auto-fill.',
      css: grid('repeat(auto-fit, minmax(64px, 1fr))', '; width: 200px'),
    },
    {
      title: 'Leaving out the smallest size',
      text: 'With 1fr alone the browser cannot count, because a share has no size of its own. It ignores the declaration, and there is one column.',
      css: grid('repeat(auto-fit, 1fr)'),
    },
    {
      title: 'A smallest size wider than the page',
      text: 'There is always at least one column. It must be 320px here, but the list is 240px wide, so it sticks out. With minmax(min(320px, 100%), 1fr) it is never wider than the list.',
      css: grid('repeat(auto-fit, minmax(320px, 1fr))', '; width: 240px'),
    },
  ],
  comparison: {
    text: 'The same three services in a wide list. A keeps the empty columns, so the services stay small and in line with other lists. B takes them away, so the services fill the row.',
    a: grid('repeat(auto-fill, minmax(64px, 1fr))'),
    b: grid('repeat(auto-fit, minmax(64px, 1fr))'),
  },
  advanced: [
    {
      title: 'Columns that do not grow',
      text: 'With a fixed size the columns stay 64px. auto-fit still takes the empty ones away, so justify-content can move the filled ones to the middle.',
      css: grid('repeat(auto-fit, 64px)', '; justify-content: center'),
    },
    {
      title: 'A smallest size that always fits',
      text: 'min() takes the smaller of two sizes. In this list of 240px that is 100% of the list instead of 320px.',
      css: grid('repeat(auto-fit, minmax(min(320px, 100%), 1fr))', '; width: 240px'),
    },
  ],
  practice: {
    task: 'The three services should fill the whole row together. No column may stay empty.',
    css: grid('repeat(auto-fill, minmax(64px, 1fr))'),
    goals: [
      { what: 'columns', is: 'exactly', value: 3 },
      { what: 'beside-columns', is: 'exactly', value: 0 },
      { what: 'empty-cells', is: 'exactly', value: 0 },
    ],
    hint: 'One word in the template decides what happens to empty columns.',
  },
  remember: [
    'Both count how many columns fit. The smallest size decides.',
    'auto-fill keeps empty columns. auto-fit takes them away.',
    'Without empty columns the two do the same.',
  ],
  experiment: 'auto-fit-and-auto-fill',
  keywords: [
    'auto-fit',
    'auto-fill',
    'responsive',
    'as many as fit',
    'without media query',
    'gallery',
    'auto-fit not working',
    'auto-fit does nothing',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
