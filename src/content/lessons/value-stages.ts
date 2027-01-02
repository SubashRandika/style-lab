import { rule } from './css'
import type { Lesson } from './schema'

const card = (width: string, ...more: string[]) =>
  rule(
    '.card',
    [`width: ${width}`, ...more, 'padding: 20px', 'background-color: #dfe6f0'].join('; '),
  )

export const valueStages: Lesson = {
  module: 'fundamentals',
  slug: 'from-the-code-to-the-screen',
  title: 'From the code to the screen',
  code: false,
  tier: 'full',
  facts: [],
  language: 'stages',
  summary:
    'A value goes through four stages: specified, computed, used and actual. What you wrote is only the first of them.',
  why: 'You write 50%, and a screen needs a number of dots. The browser gets there in steps, because it does not know everything at once. It can work out 12em as soon as it knows the size of the letters. For 50% it has to wait until the layout has found out how wide the space around it is. If you know the stages, you know at which one a number changed.',
  predict: {
    text: 'The width stays 50%, and a new line says max-width: 120px. What happens to the width on screen?',
    css: card('50%', 'max-width: 120px'),
    what: 'width',
    why: 'Half of the row is more than 120px here, so the limit holds. The computed width is still 50%. Only the used width became 120px.',
  },
  tries: [
    {
      title: 'A width in em',
      text: '12em is 12 times the size of the letters, here 16px. So it is computed as 192px.',
      css: card('12em'),
    },
    {
      title: 'A sum with a percentage',
      text: 'This sum needs the layout, so the sum itself is the computed value.',
      css: card('calc(50% + 20px)'),
    },
    {
      title: 'The word auto',
      text: 'auto stays a word until the layout, and then becomes a number.',
      css: card('auto'),
    },
  ],
  visual: 'The table below follows the width of the card.',
  examples: [
    {
      experiment: 'percentage-sizes',
      note: 'The bar stays at 60% in the code, and it has another number of pixels on every screen.',
    },
  ],
  related: [
    {
      id: 'lesson:box-model/percentages',
      note: 'What a percentage is a part of.',
    },
    {
      id: 'lesson:box-model/min-and-max',
      note: 'The limits that change a width during the layout.',
    },
    {
      id: 'lesson:fundamentals/when-css-is-not-understood',
      note: 'Why a line may not even reach the first stage.',
    },
  ],
  mistakes: [
    {
      title: 'Reading a size from the code',
      text: 'The code says 400px, and the card is 160px wide. The code is where a value starts, not where it ends. Look at the used value in the developer tools.',
      css: card('400px', 'max-width: 160px'),
    },
    {
      title: 'Asking for a width that nobody uses',
      text: 'An inline element is as wide as its text. Its width is still computed as 50%, and the layout never uses it.',
      css: card('50%', 'display: inline'),
    },
    {
      title: 'Trusting the name getComputedStyle',
      text: 'This function of JavaScript is older than the exact words. For a width it gives the used value in pixels. For many other properties it gives the computed one.',
    },
  ],
  comparison: {
    text: 'A asks for half of the row, and B for 12 times the size of the letters. In a narrow preview A shrinks, and B stays at 192px.',
    a: card('50%'),
    b: card('12em'),
  },
  advanced: [
    {
      title: 'Children inherit the computed value',
      text: 'For line-height, 150% is computed at the card: 150% of 16px are 24px. The heading inherits these 24px, which is too little for its large letters. Write 1.5 instead. The number itself is inherited, and the heading gets 48px.',
      css: `${card('50%', 'line-height: 150%')}\n\n${rule('.card h2', 'font-size: 32px')}`,
    },
    {
      title: 'Every property has a value',
      text: 'When no rule sets a property, the element inherits it, as with color, or takes its starting value, as with width. So there is always a specified value, even if nobody wrote one.',
    },
  ],
  practice: {
    task: 'The card should have 240px of room for its content. The code says width: 240px, and the used value is another one. Find the line that changes it.',
    css: card('240px', 'max-width: 160px'),
    goals: [{ what: 'content-width', is: 'exactly', value: 240 }],
    hint: 'The computed width is 240px, so the code was read correctly. Something holds it back during the layout: the line below it.',
  },
  remember: [
    'Specified is what the code asks for, and computed is what can be worked out without the layout.',
    'Used is the size after the layout, and actual is what the screen can draw.',
    'A percentage becomes a length only in the layout.',
  ],
  experiment: 'value-stages',
  keywords: [
    'specified value',
    'computed value',
    'used value',
    'actual value',
    'resolved',
    'getComputedStyle',
    'percentage',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
