import { rule } from './css'
import type { Lesson } from './schema'

const grid = (columns: string, more = '') =>
  rule('.details', `display: grid; grid-template-columns: ${columns}; gap: 8px${more}`)

export const contentSizedTracks: Lesson = {
  module: 'grid',
  slug: 'content-sized-tracks',
  title: 'Columns sized by their content',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'min-content, max-content, fit-content() and auto let what is in a column decide how wide it is.',
  why: 'Text has two natural widths. On one line it is as wide as it can be: max-content. Broken at every space it is as wide as its longest word: min-content. The widest item decides for the whole column. This also explains a surprise: 1fr means minmax(auto, 1fr), and auto does not go below the longest word. So 1fr columns are only equal while their content fits.',
  predict: {
    text: 'The first column is max-content, so the longest label fits on one line. Now it becomes min-content. What happens to the first column?',
    css: grid('min-content 1fr'),
    what: 'first-column',
    why: 'Labels may wrap now, so the column only needs room for the longest single word.',
  },
  visual:
    'Turn on X-Ray and choose Grid, then try the first three layouts. The number below the first column is what the content asked for.',
  examples: [
    {
      experiment: 'form-labels',
      note: 'The longest label decides where all the fields start. If you add a longer one, they move along.',
    },
    {
      experiment: 'page-with-menu',
      note: 'A menu that is exactly as wide as its longest link.',
    },
  ],
  related: [
    {
      id: 'lesson:box-model/intrinsic-sizes',
      note: 'The same words for the width of a single box.',
    },
    { id: 'type:flex', note: 'Shares out what is left after these columns.' },
    { id: 'property:overflow-wrap', note: 'Allows a break inside a long word or address.' },
    {
      id: 'lesson:flexbox/minimum-size',
      note: 'Items of a Flexbox line refuse to shrink for the same reason.',
    },
  ],
  mistakes: [
    {
      title: 'Equal columns that are not equal',
      text: 'Both columns are 1fr, but the address has no place to break. Its column cannot get narrower, so the other one gets less than half.',
      css: grid('1fr 1fr', '; width: 280px'),
    },
    {
      title: 'Using max-content for long text',
      text: 'max-content never wraps, however narrow the page is. The two columns need more than the 200px of this list and stick out.',
      css: grid('max-content max-content', '; width: 200px'),
    },
  ],
  comparison: {
    text: 'Both lists are 280px wide and have two equal shares. In A the address makes its column wider. In B the smallest size is 0, so the columns are equal, and the address sticks out of its cell.',
    a: grid('1fr 1fr', '; width: 280px'),
    b: grid('minmax(0, 1fr) minmax(0, 1fr)', '; width: 280px'),
  },
  advanced: [
    {
      title: 'Following the content up to a limit',
      text: 'fit-content(100px) is as wide as the content, but at most 100px. The longest label needs more, so it wraps and the column stops at 100px.',
      css: grid('fit-content(100px) minmax(0, 1fr)'),
    },
    {
      title: 'auto also takes what is left',
      text: 'Two columns of auto start from their content. Then they share the free space equally, so the list is full and the wider column stays wider.',
      css: grid('auto auto'),
    },
  ],
  practice: {
    task: 'The list is 280px wide. Make both columns exactly equal, although the address does not fit.',
    css: grid('1fr 1fr', '; width: 280px'),
    goals: [
      { what: 'columns', is: 'exactly', value: 2 },
      { what: 'column-difference', is: 'exactly', value: 0 },
      { what: 'beside-columns', is: 'exactly', value: 0 },
    ],
    hint: 'The smallest size of 1fr is auto. One of the layouts replaces it with 0.',
  },
  remember: [
    'max-content does not wrap. min-content wraps wherever it can.',
    'The widest item decides for its whole column.',
    '1fr stops at the longest word. minmax(0, 1fr) does not.',
  ],
  experiment: 'content-sized-columns',
  keywords: [
    'min-content',
    'max-content',
    'fit-content',
    'auto',
    'columns not equal',
    '1fr overflow',
    'minmax(0, 1fr)',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
