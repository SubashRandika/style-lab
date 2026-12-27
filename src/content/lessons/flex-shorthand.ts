import { rule } from './css'
import type { Lesson } from './schema'

const fact = (declarations: string, ...more: string[]) =>
  [rule('.fact', declarations), ...more].join('\n\n')

export const flexShorthand: Lesson = {
  module: 'flexbox',
  slug: 'flex',
  title: 'The flex shorthand',
  code: false,
  tier: 'full',
  facts: ['property:flex'],
  summary: 'flex sets how an item grows, how it shrinks and where it starts, in one declaration.',
  why: 'Growing, shrinking and the starting size only make sense together. flex sets all three, and what you leave out gets a value that fits the usual cases. Most layouts need one of four: 1 for equal parts, auto for parts that follow their content, none for a fixed size, and initial for the normal behaviour.',
  predict: {
    text: 'The promises have flex: auto, and the first one has the longest text. Now they get flex: 1. What happens to the width of the first one?',
    css: fact('flex: 1'),
    what: 'width',
    why: 'With auto the longest text starts with the largest width. With 1 all of them start from nothing, and the whole line is shared out equally. The first one loses its head start.',
  },
  visual:
    'Turn on X-Ray and compare the numbers in brackets. With auto each item adds the same amount to a different start. With 1 almost the whole width comes from growing.',
  examples: [
    {
      experiment: 'last-row',
      note: 'flex: 1 1 120px in a list that wraps. Set flex-grow to 0 when the last line should not stretch.',
    },
    {
      experiment: 'form-row',
      note: 'A field with flex: 1 beside a button, one of the most common uses.',
    },
  ],
  related: [
    { id: 'property:flex-grow', note: 'The first number: the share of the free space.' },
    { id: 'property:flex-shrink', note: 'The second number: how much the item gives up.' },
    { id: 'property:flex-basis', note: 'The last value: the size to start from.' },
    { id: 'lesson:flexbox/minimum-size', note: 'Why flex: 1 does not always give equal widths.' },
  ],
  mistakes: [
    {
      title: 'Thinking that flex: 1 is the same as flex-grow: 1',
      text: 'flex: 1 also sets the starting size to 0. With flex-grow: 1 alone, each item still starts from its own text, so the widths differ.',
      css: fact('flex-grow: 1'),
    },
    {
      title: 'Setting flex-basis first and flex after it',
      text: 'flex sets all three properties, also those you leave out. The 200px are overwritten with 0. Put them into the shorthand instead: flex: 1 1 200px.',
      css: fact('flex-basis: 200px; flex: 1'),
    },
  ],
  comparison: {
    text: 'In A, with none, every item is as wide as its text on one line, whether or not that fits. In B, with auto, the items always fill the line: they grow when space is left and shrink when there is too little.',
    a: fact('flex: none'),
    b: fact('flex: auto'),
  },
  advanced: [
    {
      title: 'Columns that decide when to wrap',
      text: 'Each item starts from 120px and the line may wrap. As many as fit share a line, and the others go to the next one. No media query is needed.',
      css: fact('flex: 1 1 120px', rule('.facts', 'flex-wrap: wrap')),
    },
    {
      title: 'Two numbers for unequal parts',
      text: 'All items start from nothing, so the numbers decide the sizes. The first has 2 and the others have 1, so it gets half of the line. Padding and long words can shift that a little.',
      css: fact('flex: 1', rule('.fact:first-child', 'flex: 2')),
    },
  ],
  practice: {
    task: 'The three promises should be equally wide and fill the whole line.',
    css: fact('flex: initial'),
    goals: [
      { what: 'uneven', is: 'exactly', value: 0 },
      { what: 'left-over', is: 'exactly', value: 0 },
    ],
    hint: 'They have to start from the same size and share what is left. One number does both.',
  },
  remember: [
    'flex: 1 starts from nothing and gives equal parts, as long as the content fits.',
    'flex: auto starts from the content and shares what is left.',
    'It always sets all three properties, also those you do not write.',
  ],
  experiment: 'flex',
  keywords: ['flex', 'shorthand', 'equal width', 'equal columns', 'flex 1', 'fill', 'three values'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
