import { rule } from './css'
import type { Lesson } from './schema'

const grid = (declarations: string, more?: [selector: string, declarations: string]) =>
  [
    rule(
      '.products',
      `display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-rows: 80px; ${declarations}; gap: 8px`,
    ),
    ...(more ? [rule(...more)] : []),
  ].join('\n\n')

export const aligningInCells: Lesson = {
  module: 'grid',
  slug: 'aligning-in-cells',
  title: 'Aligning items in their cells',
  code: false,
  tier: 'full',
  facts: [
    'property:justify-items',
    'property:justify-self',
    'property:place-items',
    'property:place-self',
  ],
  summary:
    'justify-items and align-items place every item inside its own cell: the first from left to right, the second from top to bottom.',
  why: 'An item normally fills its cell, because the value is stretch. With any other value it becomes only as large as its content, and then there is space in the cell to move in. The properties that end in items go on the container and are for all items. Those that end in self go on one item and win. The ones with place set both directions: first down, then across.',
  predict: {
    text: 'Every product fills its cell. Now justify-items is start. What happens to the width of the first product?',
    css: grid('justify-items: start'),
    what: 'item-width',
    why: 'Only stretch makes an item as wide as its cell. With start it is as wide as its name and stays on the left.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The lines show the cells. Try center: the columns stay the same and only the items move.',
  examples: [
    {
      experiment: 'label-on-picture',
      note: 'A label and a picture share one cell, and the label goes to a corner.',
    },
    {
      experiment: 'centre-with-place-items',
      note: 'The shortest way to put a message in the middle of a box.',
    },
  ],
  related: [
    { id: 'property:align-items', note: 'Does the same from top to bottom.' },
    { id: 'property:align-self', note: 'Is the same for one item.' },
    {
      id: 'lesson:grid/aligning-the-grid',
      note: 'Moves the columns and rows, not the items in them.',
    },
    { id: 'property:text-align', note: 'Moves the text inside an item.' },
  ],
  mistakes: [
    {
      title: 'Mixing up items and content',
      text: 'justify-content moves whole columns. These columns share the full width, so there is nothing to move, and the products still fill their cells. justify-items is what moves them.',
      css: grid('justify-content: center'),
    },
    {
      title: 'Items that already fill their cell',
      text: 'The products are 100% wide. They are as wide as their cells, so center has nothing to do.',
      css: grid('justify-items: center', ['li', 'box-sizing: border-box; width: 100%']),
    },
  ],
  comparison: {
    text: 'Both lists have three columns of 80px. In A place-items puts each product in the middle of its cell. In B place-content moves the whole grid to the middle of the list, and the products fill their cells.',
    a: rule(
      '.products',
      'display: grid; height: 200px; grid-template-columns: repeat(3, 80px); place-items: center; gap: 8px',
    ),
    b: rule(
      '.products',
      'display: grid; height: 200px; grid-template-columns: repeat(3, 80px); place-content: center; gap: 8px',
    ),
  },
  advanced: [
    {
      title: 'One item in another place',
      text: 'The container puts all products at the start. Ridge has its own value for both directions, so it sits at the bottom right of its cell.',
      css: grid('place-items: start', ['li:nth-child(2)', 'place-self: end']),
    },
    {
      title: 'Auto margins win',
      text: 'An auto margin takes the free space of the cell. Field moves to the right, although justify-items says start.',
      css: grid('justify-items: start', ['li:first-child', 'margin-left: auto']),
    },
  ],
  practice: {
    task: 'Put every product in the middle of its cell, both across and down. The products may not fill their cells.',
    css: grid('justify-items: start'),
    goals: [
      { what: 'off-cell-centre', is: 'exactly', value: 0 },
      { what: 'room-in-cell', is: 'at-least', value: 4 },
    ],
    hint: 'One property is for across and one for down. A third one sets both.',
  },
  remember: [
    'stretch fills the cell. Every other value makes the item as small as its content.',
    'justify is across, align is down, and place is both.',
    'items goes on the container, self on one item.',
  ],
  experiment: 'justify-items',
  keywords: ['align', 'centre', 'center', 'middle', 'cell', 'place-items', 'stretch'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
