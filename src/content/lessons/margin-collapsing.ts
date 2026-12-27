import { rule } from './css'
import type { Lesson } from './schema'

const intro = (margin: string) =>
  rule('.intro', `margin-bottom: ${margin}; background-color: #dfe6f0`)

export const marginCollapsing: Lesson = {
  module: 'box-model',
  slug: 'margin-collapsing',
  title: 'Margins that collapse',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'When a margin below meets a margin above, they share one space. The larger one decides how big it is.',
  why: 'The reason is text. Every paragraph and heading asks for some space around itself without knowing what comes next. If those margins were added up, the space between two paragraphs would be twice as large as each of them asked for. Sharing keeps it even. It happens only in normal page flow, and only above and below, never at the sides.',
  predict: {
    text: 'The margin below the introduction grows from 8px to 16px. The paragraph after it already asks for 16px above. What happens to the space between them?',
    css: intro('16px'),
    what: 'gap',
    why: 'The two margins share one space, and the larger one decides. That was 16px before, and it still is.',
  },
  visual:
    'Raise margin-bottom slowly from 0. Nothing moves until it passes 16px, the margin of the next paragraph. From there on, every pixel counts.',
  examples: [
    {
      experiment: 'escaping-margin',
      note: 'The margin of a heading ends up outside the coloured box around it.',
    },
  ],
  related: [
    { id: 'property:margin', note: 'The property itself, with auto and negative values.' },
    { id: 'property:gap', note: 'Is never shared with a margin. Both spaces count.' },
    {
      id: 'property:display',
      note: 'flow-root keeps the margins of children inside. The items of flex and grid containers never collapse.',
    },
    {
      id: 'property:padding',
      note: 'Any padding or border between a parent and its child keeps their margins apart.',
    },
    { id: 'property:margin-trim', note: 'Removes the margins at the ends of a box altogether.' },
  ],
  mistakes: [
    {
      title: 'Adding the two margins up',
      text: '24px below and 16px above make 24px, not 40px. If you set margins only below, there is never a second one to think about.',
      css: intro('24px'),
    },
    {
      title: 'Changing the smaller of the two',
      text: 'Nothing happens, because the larger one decides. If a margin seems to do nothing, look at its neighbour.',
      css: intro('4px'),
    },
  ],
  comparison: {
    text: 'The margins are the same: 24px below, 16px above. In B the article is a grid, and the margins of grid items never collapse.',
    a: intro('24px'),
    b: `${intro('24px')}\n\n${rule('.story', 'display: grid')}`,
  },
  advanced: [
    {
      title: 'With a negative margin it is a sum',
      text: 'When one margin is positive and the other negative, they are added: 16px and -10px leave 6px.',
      css: intro('-10px'),
    },
    {
      title: 'A parent and its first child',
      text: 'Without padding or a border between them, the margin of the child ends up above its parent. Here the coloured article starts at its heading, although the heading asks for 40px above.',
      css: `${intro('8px')}\n\n${rule('.story', 'background-color: #dfe6f0')}\n\n${rule('h1', 'margin-top: 40px')}`,
    },
  ],
  practice: {
    task: 'The design wants 32px between the introduction and the next paragraph. That paragraph keeps its 16px above.',
    css: intro('16px'),
    goals: [{ what: 'gap', is: 'exactly', value: 32 }],
    hint: 'The 16px are already part of the space. You do not have to take them off.',
  },
  remember: [
    'Margins that meet above and below share one space.',
    'The larger one decides its size.',
    'Padding, a border, flow-root, flex and grid keep margins apart.',
  ],
  experiment: 'margin-collapsing',
  keywords: [
    'collapse',
    'collapsing',
    'margins disappear',
    'margin does nothing',
    'flow-root',
    'space between paragraphs',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
