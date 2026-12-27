import { rule } from './css'
import type { Lesson } from './schema'

const card = (declarations: string) => rule('.card', `${declarations}; background-color: #dfe6f0`)

export const padding: Lesson = {
  module: 'box-model',
  slug: 'padding',
  title: 'padding',
  code: true,
  tier: 'full',
  facts: [
    'property:padding',
    'property:padding-top',
    'property:padding-right',
    'property:padding-bottom',
    'property:padding-left',
  ],
  summary: 'Makes room inside an element, between its edge and its content.',
  why: 'Text that touches the edge of a coloured box is hard to read, and a button that is only as big as its label is hard to press. Padding belongs to the box: the background fills it, and a press on it counts.',
  predict: {
    text: 'The padding grows from 20px to 40px, and the width in the code stays 280px. What happens to the width on screen?',
    css: card('width: 280px; padding: 40px'),
    what: 'width',
    why: 'The width sets the content, and padding comes on top. 20px more on the left and on the right make the box 40px wider. With box-sizing: border-box it would keep its width.',
  },
  visual:
    'Turn on X-Ray: padding is the striped area around the content. Switch off “Same on every side” and change one side at a time.',
  examples: [
    {
      experiment: 'easy-button',
      note: 'Padding makes a button big enough for a thumb, whatever its label says.',
    },
    {
      experiment: 'form-field',
      note: 'A field has more padding at its sides, so the typed text does not touch the edge.',
    },
  ],
  related: [
    { id: 'property:margin', note: 'The space on the other side of the edge.' },
    { id: 'property:box-sizing', note: 'Decides whether padding makes the box bigger.' },
    { id: 'property:gap', note: 'Makes space between the items of a flex or grid container.' },
    {
      id: 'property:padding-inline',
      note: 'Sets the two sides where lines of text start and end, in any language.',
    },
  ],
  mistakes: [
    {
      title: 'Mixing up the order of two values',
      text: 'The first value is for above and below, the second for left and right. With padding: 40px 8px the text has a lot of room above it and almost none beside it.',
      css: card('width: 280px; padding: 40px 8px'),
    },
    {
      title: 'Using padding to keep two boxes apart',
      text: 'Padding is inside, so the box grows and its colour comes along. For space between boxes, use margin or gap.',
      css: card('width: 280px; padding: 20px 20px 60px'),
    },
  ],
  comparison: {
    text: 'The same width and the same text. A has 20px of padding on every side, B has 8px above and below and 32px at the sides.',
    a: card('width: 240px; padding: 20px'),
    b: card('width: 240px; padding: 8px 32px'),
  },
  advanced: [
    {
      title: 'A percentage counts from the width, also above and below',
      text: 'padding: 10% is a tenth of the width that the parent offers, on all four sides.',
      css: card('width: 240px; padding: 10%'),
    },
    {
      title: 'Padding cannot be negative',
      text: 'The browser ignores a negative value completely. Only margin can pull things closer.',
      css: card('width: 280px; padding: -10px'),
    },
  ],
  practice: {
    task: 'The card must be 300px wide on screen, and its content exactly 240px. Find the padding that makes both true.',
    css: card('width: 240px; padding: 8px'),
    goals: [
      { what: 'width', is: 'exactly', value: 300 },
      { what: 'content-width', is: 'exactly', value: 240 },
    ],
    hint: 'There are 60px left over, and two sides to put them on.',
  },
  remember: [
    'Padding is inside the box, so the background fills it.',
    'Two values: above and below, then left and right. Four values go clockwise from the top.',
    'It adds to the width, unless box-sizing is border-box.',
  ],
  experiment: 'padding',
  keywords: [
    'inner space',
    'inset',
    'button size',
    'shorthand',
    'order of values',
    'top right bottom left',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
