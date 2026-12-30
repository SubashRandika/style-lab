import { rule } from './css'
import type { Lesson } from './schema'

const bar = (search: string, more?: [selector: string, declarations: string]) =>
  [rule('.search', search), ...(more ? [rule(...more)] : [])].join('\n\n')

export const flexGrow: Lesson = {
  module: 'flexbox',
  slug: 'flex-grow',
  title: 'flex-grow',
  code: true,
  tier: 'full',
  facts: ['property:flex-grow'],
  summary: 'Lets a flex item take a share of the space that is left over on its line.',
  why: 'The browser first gives every item its starting size and sets aside the gaps. If space remains, it adds up the flex-grow numbers of all items on the line and hands out the space in that proportion. An item with 0, which is the normal value, gets nothing.',
  predict: {
    text: 'The search field has flex-grow: 1 and is the only item that grows. Now it gets flex-grow: 2. What happens to its width?',
    css: bar('flex-grow: 2'),
    what: 'width',
    why: 'The number is a share, not a size. The field already had the only share, so it took all the space before and still does. The numbers matter when several items grow.',
  },
  visual:
    'Look at the X-Ray. The number under an item is its width, and in brackets you see how much of that it gained. Set flex-grow to 0: the dotted area is the space that the field no longer takes.',
  examples: [
    {
      experiment: 'form-row',
      note: 'A field and a button share a row. Only the field should use the rest of the width.',
    },
    {
      experiment: 'card-buttons',
      note: 'Items in a column grow in height. When the text of each card grows, the buttons line up at the bottom.',
    },
  ],
  related: [
    {
      id: 'property:flex-basis',
      note: 'Sets the size an item starts from. What it gains comes on top.',
    },
    {
      id: 'property:flex-shrink',
      note: 'Is for the opposite case: the items need more space than there is.',
    },
    {
      id: 'property:flex',
      note: 'Sets flex-grow, flex-shrink and flex-basis together. flex: 1 also sets the starting size to 0.',
    },
    {
      id: 'property:justify-content',
      note: 'Shares out what is left after growing. Usually that is nothing.',
    },
    {
      id: 'property:max-width',
      note: 'Stops an item from growing further.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting equal numbers to give equal widths',
      text: 'Here all three items have flex-grow: 1. Each gains the same amount, but they started at different widths, so they end at different widths. With flex: 1 every item starts from 0 instead, plus its padding and border. The widths are then almost equal, as long as the content fits.',
      css: bar('flex-grow: 1', ['.shop, .go', 'flex-grow: 1']),
    },
    {
      title: 'Setting it on the container',
      text: 'flex-grow belongs on the item that should grow. The bar has it here, but the bar is not inside a flex container, so nothing happens.',
      css: bar('flex-grow: 0', ['.bar', 'flex-grow: 1']),
    },
  ],
  comparison: {
    text: 'In both, the name and the field grow. In A they have the same number, so each takes half of the free space. In B the field has 3 and the name has 1, so the field takes three quarters.',
    a: bar('flex-grow: 1', ['.shop', 'flex-grow: 1']),
    b: bar('flex-grow: 3', ['.shop', 'flex-grow: 1']),
  },
  advanced: [
    {
      title: 'Numbers below 1',
      text: 'When the numbers on a line add up to less than 1, they are parts of the free space. With 0.5 the field takes half of it, and the other half stays empty.',
      css: bar('flex-grow: 0.5'),
    },
    {
      title: 'When an item reaches its limit',
      text: 'The field stops at its max-width. What it cannot take goes to the other items that grow, so the name gets more than its half.',
      css: bar('flex-grow: 1; max-width: 100px', ['.shop', 'flex-grow: 1']),
    },
    {
      title: 'Growing in a column',
      text: 'Items grow along the main axis. In a column that is the height, and there is only space to share if the container is taller than its items.',
      css: bar('flex-grow: 1', ['.bar', 'flex-direction: column; height: 240px']),
    },
  ],
  practice: {
    task: 'The name and the field share the free space equally now. The design gives the field three quarters of it, and nothing may stay empty.',
    css: bar('flex-grow: 1', ['.shop', 'flex-grow: 1']),
    goals: [
      { what: 'grown', is: 'exactly', value: 75 },
      { what: 'left-over', is: 'exactly', value: 0 },
    ],
    hint: 'The name has 1 share. How many does the field need, so that it has three out of every four?',
  },
  remember: [
    'flex-grow shares out free space. Without free space it does nothing.',
    'The number is a share compared with the other items on the line, not a size.',
    'What an item gains is added to the size it started with.',
  ],
  experiment: 'flex-grow',
  keywords: ['flex', 'grow', 'fill', 'remaining space', 'stretch', 'free space', 'share'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
