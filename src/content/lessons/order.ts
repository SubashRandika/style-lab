import { rule } from './css'
import type { Lesson } from './schema'

const photo = (declarations: string, ...more: string[]) =>
  [rule('.photo', declarations), ...more].join('\n\n')

export const order: Lesson = {
  module: 'flexbox',
  slug: 'order',
  title: 'order',
  code: true,
  tier: 'full',
  facts: ['property:order'],
  summary: 'Changes where an item is placed, but not where it is in the HTML.',
  why: 'Every item has order: 0, and items with the same number keep the order of the HTML. An item with a lower number is placed before them, and one with a higher number after them. Only the picture changes. The Tab key and screen readers follow the HTML, so someone who uses them meets the items in another order than the one on screen.',
  predict: {
    text: 'In the HTML the photo comes after the heading and the text. Now it gets order: -1. What happens to its distance from the top of the card?',
    css: photo('order: -1'),
    what: 'from-top',
    why: 'The other items have order 0, so -1 comes before them and the photo moves to the top. In the HTML the heading still comes first, which is good here: a screen reader starts with it.',
  },
  visual:
    'Turn on X-Ray. The table in the panel lists the items in the order they are placed. Change the number and the photo changes rows.',
  examples: [
    {
      experiment: 'toolbar-order',
      note: 'The risk. The button is placed first, but the Tab key reaches it last.',
    },
    {
      experiment: 'toolbar-end',
      note: 'Often an auto margin is all you need. The order stays the same for everyone.',
    },
  ],
  related: [
    {
      id: 'property:flex-direction',
      note: 'The reverse values turn all items around, with the same risk.',
    },
    {
      id: 'lesson:flexbox/auto-margins',
      note: 'Moves an item to the far end without changing the order.',
    },
    {
      id: 'property:grid-area',
      note: 'Places an item anywhere in a grid. The same warning applies.',
    },
  ],
  mistakes: [
    {
      title: 'Changing the order of things people use',
      text: 'Someone who presses Tab expects to move along the screen. When buttons, links or fields are placed in another order, the focus jumps back and forth. Change the HTML instead. A picture like this one is safe, because nobody can focus it.',
    },
    {
      title: 'Thinking that 1 means first',
      text: 'The number is compared with those of the other items, and they all have 0. So 1 comes after them, and the photo stays last.',
      css: photo('order: 1'),
    },
  ],
  comparison: {
    text: 'In A the photo has order 0 like the others and stays where the HTML has it. In B it has -1 and comes first.',
    a: photo('order: 0'),
    b: photo('order: -1'),
  },
  advanced: [
    {
      title: 'Between two items',
      text: 'To put the photo in the middle, the text needs a higher number as well. The heading keeps 0, the photo has 1 and the text has 2.',
      css: photo('order: 1', rule('.post p', 'order: 2')),
    },
    {
      title: 'Equal numbers',
      text: 'Items with the same number keep the order of the HTML. Both the heading and the photo have -1 here, so the heading still comes before the photo, and the text comes last.',
      css: photo('order: -1', rule('.post h2', 'order: -1')),
    },
  ],
  practice: {
    task: 'The photo belongs at the top of the card. Leave the HTML alone, so that screen readers still start with the heading.',
    css: photo('order: 2'),
    goals: [{ what: 'from-top', is: 'exactly', value: 0 }],
    hint: 'The other items have order 0. Which numbers come before that?',
  },
  remember: [
    'Lower numbers are placed first, and every item starts with 0.',
    'It changes the picture only. Keyboards and screen readers follow the HTML.',
    'Never use it to repair the order of things people can press or fill in.',
  ],
  experiment: 'order',
  keywords: ['flex', 'order', 'first', 'last', 'move', 'reorder', 'swap', 'position', 'tab order'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
