import { rule } from './css'
import type { Lesson } from './schema'

const card = (declarations: string) =>
  rule(
    '.card',
    `${declarations}; border-width: 4px; border-style: solid; background-color: #dfe6f0`,
  )

export const boxSizing: Lesson = {
  module: 'box-model',
  slug: 'box-sizing',
  title: 'box-sizing',
  code: true,
  tier: 'full',
  facts: ['property:box-sizing'],
  summary:
    'Decides what width and height measure: only the content, or everything up to the outer edge of the border.',
  why: 'Every box has content, then padding, then a border. A width has to stop somewhere, and CSS lets you choose where. It starts at the content, so padding and border come on top. With border-box it stops at the border, so padding and border come out of the width you set.',
  predict: {
    text: 'box-sizing changes from content-box to border-box. The width in the code stays 240px. What happens to the width on screen?',
    css: card('box-sizing: border-box; width: 240px; padding: 20px'),
    what: 'width',
    why: 'The 240px now have to hold the padding and the border as well. Before, those 48px came on top.',
  },
  visual:
    'Turn on X-Ray, then switch between the two values. With content-box the blue content area keeps the width from the CSS and the box grows around it. With border-box the outer edge keeps that width and the content area shrinks.',
  examples: [
    {
      experiment: 'form-field',
      note: 'A text field should be as wide as its form. With content-box, its own padding pushes it out on the right.',
    },
    {
      experiment: 'plan-picker',
      note: 'Three choices share a row, a third each. With content-box they need more than the whole row, so one drops to the next line.',
    },
  ],
  related: [
    {
      id: 'property:width',
      note: 'Sets the size that box-sizing gives a meaning to. With width: auto, both values usually look the same.',
    },
    {
      id: 'property:padding',
      note: 'Makes the box bigger with content-box, and the content smaller with border-box.',
    },
    {
      id: 'property:border-width',
      note: 'Counts in the same way as padding.',
    },
    {
      id: 'property:max-width',
      note: 'Follows box-sizing too, and so do the other minimum and maximum sizes.',
    },
    {
      id: 'property:margin',
      note: 'Is outside the border, so neither value ever includes it.',
    },
  ],
  mistakes: [
    {
      title: 'Adding padding to something that is 100% wide',
      text: 'The content alone already fills the parent. Padding and border come on top, so the box sticks out. Leave the width away, or use border-box.',
      css: card('box-sizing: content-box; width: 100%; padding: 20px'),
    },
    {
      title: 'Setting it on a parent and expecting the children to follow',
      text: 'box-sizing is not inherited. Each element uses its own value, and content-box if it has none.',
    },
  ],
  comparison: {
    text: 'Both cards ask for the same width, padding and border. Only box-sizing differs.',
    a: card('box-sizing: content-box; width: 240px; padding: 20px'),
    b: card('box-sizing: border-box; width: 240px; padding: 20px'),
  },
  advanced: [
    {
      title: 'Using border-box everywhere',
      text: 'Many projects start with this rule. The selector names every element, because the value is not inherited. ::before and ::after are listed because * does not match them.',
      css: `${card('width: 240px; padding: 20px')}

*,
::before,
::after {
  box-sizing: border-box;
}`,
    },
    {
      title: 'When padding and border do not fit',
      text: 'Content cannot be narrower than nothing. If padding and border need more than the width you set, border-box gives them what they need and the box ends up wider.',
      css: card('box-sizing: border-box; width: 30px; padding: 20px'),
    },
    {
      title: 'Limits count the same way',
      text: 'With content-box, max-width limits the content. This card has max-width: 200px and still ends up wider than that.',
      css: card('box-sizing: content-box; width: 240px; max-width: 200px; padding: 20px'),
    },
  ],
  practice: {
    task: 'The design says the card is 300px wide on screen and has 24px of padding on every side. The border stays 4px. Make it fit, in any way that works.',
    css: card('box-sizing: content-box; width: 300px; padding: 8px'),
    goals: [
      { what: 'width', is: 'exactly', value: 300 },
      { what: 'padding', is: 'at-least', value: 24 },
      { what: 'border', is: 'exactly', value: 4 },
    ],
    hint: 'There are two ways. Either let the width cover the whole box, or take padding and border off the width yourself.',
  },
  remember: [
    'content-box: the width is for the content, and the box grows around it.',
    'border-box: the width is for the whole box, and the content gets what is left.',
    'Margin is outside in both.',
  ],
  experiment: 'box-sizing',
  keywords: ['box model', 'border-box', 'content-box', 'width', 'padding', 'overflow', 'reset'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
