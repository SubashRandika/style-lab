import { rule } from './css'
import type { Lesson } from './schema'

const side = (declarations: string, ...more: string[]) =>
  [rule('.side', declarations), ...more].join('\n\n')

export const flexBasis: Lesson = {
  module: 'flexbox',
  slug: 'flex-basis',
  title: 'flex-basis',
  code: true,
  tier: 'full',
  facts: ['property:flex-basis'],
  summary: 'Sets the size an item starts from, before it grows or shrinks.',
  why: 'To share out space, the browser needs to know how much each item takes at first. That is the flex-basis. It runs along the main axis: a width in a row and a height in a column. With auto, the normal value, the browser uses width or height, and without those the content.',
  predict: {
    text: 'The filters have flex-basis: 160px. Now they also get width: 240px. What happens to their width?',
    css: side('width: 240px; flex-basis: 160px'),
    what: 'width',
    why: 'When flex-basis has a size, it wins over width. The width is only used when flex-basis is auto.',
  },
  visual:
    'Turn on X-Ray and look at the table in the panel. The column Start is the flex-basis of each item, and Change is what growing or shrinking did to it.',
  examples: [
    {
      experiment: 'last-row',
      note: 'Each colour starts at 120px. That decides how many fit on a line, and growing does the rest.',
    },
    {
      experiment: 'flex',
      note: 'With flex: 1 all items start from nothing, and with flex: auto from their content.',
    },
  ],
  related: [
    { id: 'property:width', note: 'Is used in a row when flex-basis is auto.' },
    { id: 'property:flex-grow', note: 'Adds free space to the size an item started from.' },
    { id: 'property:flex-shrink', note: 'Takes space away again when there is not enough.' },
    {
      id: 'property:flex',
      note: 'Sets all three at once. That is how flex-basis is usually written.',
    },
    { id: 'property:max-width', note: 'Still holds. A limit wins over the flex-basis.' },
  ],
  mistakes: [
    {
      title: 'Forgetting that it turns with the main axis',
      text: 'On a small screen the filters often go above the list. The container is a column here, so the 160px have become a height.',
      css: side('flex-basis: 160px', rule('.shop', 'flex-direction: column')),
    },
    {
      title: 'Expecting the item to stay at this size',
      text: 'The filters also have flex-grow: 1. They start at 160px and then take half of the free space, so they end up wider.',
      css: side('flex-basis: 160px; flex-grow: 1'),
    },
  ],
  comparison: {
    text: 'Both have a width of 120px. In A flex-basis is auto, so the width counts. In B it is 180px, and the width does not count.',
    a: side('width: 120px; flex-basis: auto'),
    b: side('width: 120px; flex-basis: 180px'),
  },
  advanced: [
    {
      title: 'Starting from the content',
      text: 'flex-basis: content ignores the width and starts from the content. These filters have width: 60px, but they start at the width their text takes on one line.',
      css: side('width: 60px; flex-basis: content'),
    },
    {
      title: 'A limit wins',
      text: 'The filters start from 160px, but max-width stops them at 120px. The list gets the rest.',
      css: side('flex-basis: 160px; max-width: 120px'),
    },
  ],
  practice: {
    task: 'The filters should take 40% of the row, on every screen.',
    css: side('flex-basis: 160px'),
    goals: [{ what: 'share', is: 'exactly', value: 40 }],
    hint: 'flex-basis takes percentages as well. They are a part of the container.',
  },
  remember: [
    'It is the size an item starts from, not the size it ends up with.',
    'It is a width in a row and a height in a column.',
    'A flex-basis with a size wins over width, and limits win over both.',
  ],
  experiment: 'flex-basis',
  keywords: ['flex', 'basis', 'starting size', 'width', 'sidebar', 'content', 'width not working'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
