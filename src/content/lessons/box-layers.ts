import { rule } from './css'
import type { Lesson } from './schema'

const card = (declarations: string) =>
  rule('.card', `width: 240px; ${declarations}; background-color: #dfe6f0`)

export const boxLayers: Lesson = {
  module: 'box-model',
  slug: 'the-box',
  title: 'The box and its layers',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'Every element is a rectangle with four layers: the content, then padding, a border and margin around it.',
  why: 'Text and pictures sit in the content area. Padding keeps them away from the edge, the border draws that edge, and margin keeps other elements away. Because these are separate layers, you can change the space inside a box without changing the space around it.',
  predict: {
    text: 'The margin grows from 16px to 40px on every side. What happens to the width of the card itself?',
    css: card('padding: 20px; border-width: 4px; border-style: solid; margin: 40px'),
    what: 'width',
    why: 'Margin is outside the border. It moves the card and keeps other things away from it, but the card itself stays as it is.',
  },
  visual:
    'Turn on X-Ray. It draws the layers from the outside in: margin, border, padding and content, each with its own pattern and its size in pixels. The background fills everything up to the border, but never the margin.',
  examples: [
    {
      experiment: 'easy-button',
      note: 'A button without padding is hard to press. The layers decide how big it is.',
    },
    {
      experiment: 'form-field',
      note: 'A text field has the same layers, and has to fit into its form with all of them.',
    },
  ],
  related: [
    { id: 'property:padding', note: 'The space inside the edge.' },
    {
      id: 'property:border-width',
      note: 'How thick the edge is. It needs a border-style as well.',
    },
    { id: 'property:margin', note: 'The space outside the edge.' },
    {
      id: 'property:box-sizing',
      note: 'Decides whether a width covers only the content, or the padding and border too.',
    },
    { id: 'property:outline', note: 'Looks like a border, but is not a layer and takes no space.' },
  ],
  mistakes: [
    {
      title: 'Using margin to make a button bigger',
      text: 'Margin is outside the edge. The coloured area does not grow, and a press there misses. Padding is inside and makes the box itself bigger.',
      css: card('padding: 0; border-width: 4px; border-style: solid; margin: 40px'),
    },
    {
      title: 'A border that does not show',
      text: 'A border needs a style. Without one it is not drawn and takes no space, however wide you ask for.',
      css: card('padding: 20px; border-width: 12px; margin: 16px'),
    },
  ],
  comparison: {
    text: 'Each card gives away 40px on every side: A as padding, B as margin. The text has the same room around it, but only A became a bigger box.',
    a: card('padding: 40px; border-width: 4px; border-style: solid; margin: 0'),
    b: card('padding: 0; border-width: 4px; border-style: solid; margin: 40px'),
  },
  advanced: [
    {
      title: 'An outline is not a layer',
      text: 'It is drawn around the border but takes no space, so nothing moves when it appears. That is why browsers use it to show which element has the focus.',
      css: card(
        'padding: 20px; border-width: 4px; border-style: solid; margin: 16px; outline: 8px solid #4f46e5',
      ),
    },
    {
      title: 'The background reaches under the border',
      text: 'A dashed border shows it: the colour of the card continues between the dashes, up to the outer edge.',
      css: card('padding: 20px; border-width: 8px; border-style: dashed; margin: 16px'),
    },
  ],
  practice: {
    task: 'The design asks for 24px of padding, a border of 2px and a margin of 32px, on every side. Set all three.',
    css: card('padding: 4px; border-width: 4px; border-style: solid; margin: 0'),
    goals: [
      { what: 'padding', is: 'exactly', value: 24 },
      { what: 'border', is: 'exactly', value: 2 },
      { what: 'margin', is: 'exactly', value: 32 },
    ],
    hint: 'Each layer has a property of its own. Turn on X-Ray to see which one you are changing.',
  },
  remember: [
    'From the inside out: content, padding, border, margin.',
    'Padding and border belong to the box. Margin is the space around it.',
    'The background fills everything up to the outer edge of the border.',
  ],
  experiment: 'box-layers',
  keywords: ['box model', 'content', 'padding', 'border', 'margin', 'layers', 'x-ray', 'space'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
