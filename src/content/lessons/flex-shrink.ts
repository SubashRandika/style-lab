import { rule } from './css'
import type { Lesson } from './schema'

const face = (declarations: string, ...more: string[]) =>
  [rule('.face', `${declarations}; height: 64px`), ...more].join('\n\n')

export const flexShrink: Lesson = {
  module: 'flexbox',
  slug: 'flex-shrink',
  title: 'flex-shrink',
  code: true,
  tier: 'full',
  facts: ['property:flex-shrink'],
  summary:
    'Decides how much an item gives up when the items on its line need more space than there is.',
  why: 'Items start at the size they ask for. When that is too much for the line, the browser takes the missing space back from them. By default every item takes part, and a large item gives up more than a small one. flex-shrink: 0 takes an item out of this.',
  predict: {
    text: 'The circle should be 64px wide, but it became an oval. Now it gets flex-shrink: 0. What happens to its width?',
    css: face('flex-shrink: 0; width: 64px'),
    what: 'width',
    why: 'It gets its 64px back. The text needs far more than one line, so there is always too little space here, and by default the circle has to give up its part of it. With 0 the text gives up everything.',
  },
  visual:
    'Turn on X-Ray and look at the table in the panel. The column Change says what each item gave up. Set flex-shrink to 0: the circle keeps its size, and the text gives up a little more.',
  examples: [
    {
      experiment: 'minimum-size',
      note: 'Here a higher number does not help, because the item has already reached its smallest size.',
    },
    {
      experiment: 'form-row',
      note: 'The button never becomes narrower than its word, whatever its flex-shrink is.',
    },
  ],
  related: [
    { id: 'property:flex-grow', note: 'Is for the opposite case: space is left over.' },
    { id: 'property:flex-basis', note: 'The size that an item starts from, before it shrinks.' },
    {
      id: 'property:flex',
      note: 'Sets flex-grow, flex-shrink and flex-basis together. flex: none never shrinks.',
    },
    { id: 'lesson:flexbox/minimum-size', note: 'Why an item sometimes stops shrinking too early.' },
    { id: 'property:flex-wrap', note: 'Lets items move to a new line instead.' },
  ],
  mistakes: [
    {
      title: 'Thinking that width is a promise',
      text: 'The circle has a width of 64px, but for a flex item that is only where it starts. When space is short it shrinks like any other item.',
      css: face('width: 64px'),
    },
    {
      title: 'Turning it off for everything',
      text: 'The text has flex-shrink: 0 here, so it keeps the width of one long line and sticks out of the card. Only turn shrinking off for things with a fixed size, such as icons and pictures.',
      css: face('flex-shrink: 0; width: 64px', rule('.said', 'flex-shrink: 0')),
    },
  ],
  comparison: {
    text: 'In A the circle and the text have the same number. In B the circle has 0.25, so it gives up only a quarter as much for each of its pixels.',
    a: face('flex-shrink: 1; width: 64px'),
    b: face('flex-shrink: 0.25; width: 64px'),
  },
  advanced: [
    {
      title: 'Large items give up more',
      text: 'With equal numbers, items do not lose the same amount. Each loses the same part of its starting size. That is why a long text loses many pixels and the circle only a few.',
      css: face('flex-shrink: 1; width: 64px'),
    },
    {
      title: 'When it stops',
      text: 'An item does not become smaller than its content needs. Even with a very high number, the circle stays wide enough for its two letters.',
      css: face('flex-shrink: 100; width: 64px'),
    },
  ],
  practice: {
    task: 'The portrait should be a circle of 64px, however long the review is.',
    css: face('flex-shrink: 1; width: 64px'),
    goals: [
      { what: 'width', is: 'exactly', value: 64 },
      { what: 'height', is: 'exactly', value: 64 },
    ],
    hint: 'Which number means that an item gives up nothing?',
  },
  remember: [
    'Items shrink by default. flex-shrink: 0 turns that off for one item.',
    'It only does something when the items need more space than there is.',
    'Larger items give up more pixels, even when all numbers are equal.',
  ],
  experiment: 'flex-shrink',
  keywords: ['flex', 'shrink', 'squashed', 'oval', 'avatar', 'icon', 'too small', 'width ignored'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
