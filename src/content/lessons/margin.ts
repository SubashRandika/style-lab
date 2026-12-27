import { rule } from './css'
import type { Lesson } from './schema'

const card = (declarations: string) => rule('.card', `${declarations}; background-color: #dfe6f0`)

export const margin: Lesson = {
  module: 'box-model',
  slug: 'margin',
  title: 'margin',
  code: true,
  tier: 'full',
  facts: [
    'property:margin',
    'property:margin-top',
    'property:margin-right',
    'property:margin-bottom',
    'property:margin-left',
  ],
  summary: 'Makes room outside an element, between it and its neighbours.',
  why: 'Margin is not part of the box but a distance that the box asks for. So it has no colour, and it can do two things that padding cannot. It can be auto, which means whatever is left over. And it can be negative, which pulls neighbours closer instead of pushing them away.',
  predict: {
    text: 'The margin below goes from 24px to -24px. What happens to the height of the card?',
    css: card('width: 280px; margin: 0 0 -24px 0; padding: 20px'),
    what: 'height',
    why: 'The card keeps its height. It only takes up less room on the page than it needs, so the next text moves up and overlaps it.',
  },
  visual:
    'Turn on X-Ray: margin is the outermost striped area, and the next text starts where it ends. Make one side negative, and its line moves inside the card.',
  examples: [
    {
      experiment: 'centred-column',
      note: 'Auto margins on both sides put a column in the middle of the page.',
    },
    {
      experiment: 'far-end',
      note: 'An auto margin on one side takes all the free space of a navigation bar.',
    },
  ],
  related: [
    { id: 'property:padding', note: 'The space on the other side of the edge.' },
    {
      id: 'lesson:box-model/margin-collapsing',
      note: 'Above and below, two margins often become one.',
    },
    {
      id: 'property:gap',
      note: 'Spaces the items of a flex or grid container, with nothing before the first or after the last.',
    },
    {
      id: 'property:width',
      note: 'Auto margins need a box that is narrower than its parent. Otherwise nothing is left over.',
    },
  ],
  mistakes: [
    {
      title: 'Centring something that has no width',
      text: 'A block without a width already fills its parent. Nothing is left over, so both auto margins are 0.',
      css: card('margin: 0 auto; padding: 20px'),
    },
    {
      title: 'Expecting auto to centre up and down',
      text: 'In normal page flow, auto above and below counts as 0. Flexbox and Grid can centre in that direction.',
      css: card('width: 240px; height: 200px; margin: auto; padding: 20px'),
    },
  ],
  comparison: {
    text: 'In both, the next text is 40px further away than it would be. A does it with margin, B with padding below the text.',
    a: card('width: 280px; margin: 0 0 40px; padding: 20px'),
    b: card('width: 280px; margin: 0; padding: 20px 20px 60px'),
  },
  advanced: [
    {
      title: 'Negative margins at the sides make a box wider',
      text: 'Without a width, a block is as wide as its parent minus its margins. With -12px on both sides it is 24px wider than its parent. A picture can reach the edges of a padded column this way.',
      css: card('margin: 0 -12px; padding: 20px'),
    },
    {
      title: 'auto on one side only',
      text: 'margin-left: auto takes everything that is left over, so the card moves to the right edge.',
      css: card('width: 240px; margin-left: auto; padding: 20px'),
    },
  ],
  practice: {
    task: 'Put the card in the middle of the page and let the next text start exactly 40px below it. The card stays 280px wide on screen.',
    css: card('width: 240px; margin: 0; padding: 20px'),
    goals: [
      { what: 'off-centre', is: 'exactly', value: 0 },
      { what: 'gap', is: 'exactly', value: 40 },
      { what: 'width', is: 'exactly', value: 280 },
    ],
    hint: 'Type a value for margin: 0 auto 40px sets nothing above, auto at the sides and 40px below.',
  },
  remember: [
    'Margin is outside the box, so it never has a colour.',
    'auto takes the space that is left over, but in normal flow only sideways.',
    'A negative margin pulls neighbours closer.',
  ],
  experiment: 'margin',
  keywords: ['outer space', 'centre a block', 'center', 'auto', 'negative', 'distance'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
