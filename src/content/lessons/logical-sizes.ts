import { rule } from './css'
import type { Lesson } from './schema'

const quote = (declarations: string) => rule('.quote', `${declarations}; background-color: #dfe6f0`)

export const logicalSizes: Lesson = {
  module: 'box-model',
  slug: 'logical-sizes',
  title: 'Logical sizes and spacing',
  code: false,
  tier: 'full',
  facts: [
    'property:inline-size',
    'property:block-size',
    'property:min-inline-size',
    'property:max-inline-size',
    'property:min-block-size',
    'property:max-block-size',
    'property:padding-inline',
    'property:padding-inline-start',
    'property:padding-inline-end',
    'property:padding-block',
    'property:padding-block-start',
    'property:padding-block-end',
    'property:margin-inline',
    'property:margin-inline-start',
    'property:margin-inline-end',
    'property:margin-block',
    'property:margin-block-start',
    'property:margin-block-end',
  ],
  summary:
    'Name the sides of a box by how its text runs, not by left and right, and the same CSS works in every language.',
  why: 'Arabic and Hebrew run from right to left, and Japanese can run from top to bottom. Space on the left is then on the wrong side. CSS has two words for this. Inline is the direction in which a line of text runs. Block is the direction in which the lines follow each other. Start and end depend on the language.',
  predict: {
    text: 'direction changes from ltr to rtl, so the lines now start on the right. What happens to the padding on the left?',
    css: quote('direction: rtl; inline-size: 240px; padding-inline-start: 24px'),
    what: 'padding-left',
    why: 'padding-inline-start is the space where a line starts. That is now the right side, so the padding moved there. The rest of the CSS stayed the same.',
  },
  visual:
    'Turn on X-Ray and change the direction: the padding and the dark line move to the other side. With writing-mode: vertical-rl the lines run downwards, so they start at the top.',
  examples: [
    {
      experiment: 'two-languages',
      note: 'One rule styles an Arabic and an English notice, and each has its space on the correct side.',
    },
  ],
  related: [
    { id: 'property:padding', note: 'Its four sides are fixed: top, right, bottom and left.' },
    { id: 'property:margin', note: 'Has logical names as well, such as margin-inline.' },
    {
      id: 'property:width',
      note: 'In horizontal text, inline-size is the width and block-size the height.',
    },
    { id: 'property:direction', note: 'Whether lines start on the left or on the right.' },
    { id: 'property:writing-mode', note: 'Whether lines run across the page or down.' },
    { id: 'property:border-inline-start', note: 'The dark line beside this quote.' },
  ],
  mistakes: [
    {
      title: 'Mixing left with start',
      text: 'In English they are the same side, so the later one wins. In Arabic they are two different sides, and the quote gets both.',
      css: quote(
        'direction: rtl; inline-size: 240px; padding-left: 40px; padding-inline-start: 8px',
      ),
    },
    {
      title: 'Setting the direction of a real page in CSS',
      text: 'The direction belongs to the language of the text. Write dir="rtl" in the HTML, and it holds even where your CSS does not load. Here it is in the CSS only so that you can try it.',
    },
  ],
  comparison: {
    text: 'Both quotes run from right to left. A sets padding-left, B sets padding-inline-start. Only B has its space where the lines start.',
    a: quote('direction: rtl; inline-size: 240px; padding-left: 24px'),
    b: quote('direction: rtl; inline-size: 240px; padding-inline-start: 24px'),
  },
  advanced: [
    {
      title: 'Both ends in one line',
      text: 'padding-inline: 24px 8px sets the start and then the end. padding-block, margin-inline and margin-block work in the same way.',
      css: quote('direction: rtl; inline-size: 240px; padding-inline: 24px 8px'),
    },
    {
      title: 'Sizes turn with the text',
      text: 'In vertical text, inline-size is the height. The limits have logical names too, such as max-inline-size and min-block-size.',
      css: quote('writing-mode: vertical-rl; inline-size: 160px; padding-inline-start: 24px'),
    },
  ],
  practice: {
    task: 'This quote runs from right to left. Give it 32px of padding where its lines start and 8px where they end.',
    css: quote('direction: rtl; inline-size: 240px; padding-left: 32px; padding-right: 8px'),
    goals: [
      { what: 'padding-right', is: 'exactly', value: 32 },
      { what: 'padding-left', is: 'exactly', value: 8 },
    ],
    hint: 'The lines start on the right. The properties that end in inline-start and inline-end say this without naming a side.',
  },
  remember: [
    'Inline is along a line of text. Block is from one line to the next.',
    'Start and end follow the language. Left and right never do.',
    'In horizontal text, inline-size is the width and block-size the height.',
  ],
  experiment: 'logical-spacing',
  keywords: [
    'rtl',
    'right to left',
    'arabic',
    'hebrew',
    'inline',
    'block',
    'start',
    'end',
    'vertical text',
    'internationalisation',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
