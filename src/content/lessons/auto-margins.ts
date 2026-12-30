import { rule } from './css'
import type { Lesson } from './schema'

const bag = (declarations: string, ...more: string[]) =>
  [rule('.bag', declarations), ...more].join('\n\n')

export const autoMargins: Lesson = {
  module: 'flexbox',
  slug: 'auto-margins',
  title: 'Auto margins',
  code: false,
  tier: 'full',
  facts: [],
  summary: 'An auto margin on a flex item takes all the space that is left over on its line.',
  why: 'justify-content treats all items the same. Often one of them should be apart: a bag at the end of a navigation, or a button at the bottom of a card. An auto margin on that item takes the free space before justify-content gets any, and pushes everything on that side away.',
  predict: {
    text: 'The bag has an auto margin on its left, which takes all the free space. Now it gets one on the right as well. What happens to the margin on the left?',
    css: bag('margin-left: auto; margin-right: auto'),
    what: 'margin-left',
    why: 'Auto margins on a line share the free space equally. With two of them, each gets half, so the bag sits in the middle of the space it has.',
  },
  visual:
    'Look at the X-Ray. There are no dots for free space, because the margin took all of it. Its table says how much.',
  examples: [
    {
      experiment: 'toolbar-end',
      note: 'Three buttons stay together and the fourth goes to the other end. Choose auto for margin-left.',
    },
    {
      experiment: 'far-end',
      note: 'The same idea with the margin shorthand.',
    },
  ],
  related: [
    { id: 'property:justify-content', note: 'Has nothing left to share out after an auto margin.' },
    {
      id: 'property:margin-left',
      note: 'An ordinary margin keeps its size. auto takes what is left.',
    },
    {
      id: 'property:align-self',
      note: 'Moves one item across the line. Auto margins can do that too.',
    },
    { id: 'property:gap', note: 'Stays between the items, in addition to the margin.' },
  ],
  mistakes: [
    {
      title: 'Combining it with justify-content',
      text: 'The container has justify-content: center, but nothing is centred. The auto margin already took all the free space.',
      css: bag('margin-left: auto', rule('.links', 'justify-content: center')),
    },
    {
      title: 'Putting it on the wrong side',
      text: 'The margin pushes away what is on its side of the item. On the right of the bag it only fills the end of the line, and the bag stays beside the other links.',
      css: bag('margin-right: auto'),
    },
  ],
  comparison: {
    text: 'In A the free space goes before the bag, so the other links stay together. In B justify-content puts it between all items.',
    a: bag('margin-left: auto'),
    b: bag('margin-left: 0px', rule('.links', 'justify-content: space-between')),
  },
  advanced: [
    {
      title: 'Up and down as well',
      text: 'In Flexbox auto margins work in both directions. The container is 120px tall here. margin-top: auto pushes the bag to the bottom, and margin-left: auto to the end.',
      css: bag('margin-top: auto; margin-left: auto', rule('.links', 'height: 120px')),
    },
    {
      title: 'When there is no free space',
      text: 'An auto margin never pushes items out of the container. Here the container is as wide as its items, so the margin is 0.',
      css: bag('margin-left: auto', rule('.links', 'width: max-content')),
    },
  ],
  practice: {
    task: 'The bag belongs at the far end of the navigation. The other two links stay where they are, and the bag stays as wide as its word.',
    css: bag('margin-left: 24px'),
    goals: [
      { what: 'left-over', is: 'exactly', value: 0 },
      { what: 'width', is: 'at-most', value: 70 },
      { what: 'margin-left', is: 'at-least', value: 30 },
    ],
    hint: 'A margin in pixels fits one screen only. Which value takes whatever is left?',
  },
  remember: [
    'An auto margin takes the free space on its line, before justify-content.',
    'Several auto margins on a line share it equally.',
    'The item goes to the side opposite the margin.',
  ],
  experiment: 'auto-margins',
  keywords: [
    'flex',
    'margin auto',
    'push to the right',
    'far end',
    'last item right',
    'push to the bottom',
    'margin-left auto',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
