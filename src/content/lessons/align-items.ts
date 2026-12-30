import { rule } from './css'
import type { Lesson } from './schema'

const line = (declarations: string, ...more: string[]) =>
  [rule('.line', `display: flex; ${declarations}; gap: 12px`), ...more].join('\n\n')

export const alignItems: Lesson = {
  module: 'flexbox',
  slug: 'align-items',
  title: 'Aligning across the line',
  code: false,
  tier: 'full',
  facts: ['property:align-items', 'property:align-self'],
  summary:
    'align-items decides where all items sit across their line, and align-self gives one item a place of its own.',
  why: 'The items on a line are rarely equally tall. The line is as tall as the tallest one, unless the container has a height, and the others have space left. By default they are stretched to fill it. align-items can also put them at the start, in the middle, at the end or on a common line of text.',
  predict: {
    text: 'The photo is the tallest item, and the others are stretched to its height. Now the container gets align-items: center. What happens to the height of the container?',
    css: line('align-items: center'),
    what: 'height',
    why: 'The line is still as tall as the photo. Only the other items change: they get their own height back and move to the middle.',
  },
  visual:
    'Look at the X-Ray. The solid line around the items shows how tall the line is, and the X-Ray tab lists the space before and after each item. Choose center: the two numbers become equal.',
  examples: [
    {
      experiment: 'align-self',
      note: 'The same row, but only the price moves. align-self belongs on the item.',
    },
    {
      experiment: 'empty-bag',
      note: 'A message in the middle of an empty page, in both directions.',
    },
  ],
  related: [
    {
      id: 'property:justify-content',
      note: 'Does the same along the line: from left to right in a row.',
    },
    {
      id: 'property:align-content',
      note: 'Moves whole lines, when the items are on more than one.',
    },
    {
      id: 'property:flex-direction',
      note: 'In a column the cross axis runs sideways, and so does align-items.',
    },
    {
      id: 'property:place-items',
      note: 'Sets align-items and justify-items together. The second has no effect in Flexbox.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting the tallest item to move',
      text: 'The value is flex-end, but the photo stays where it is. It is the tallest item and fills the line, so there is no space above or below it. A container that is taller than its items has space for all of them.',
      css: line('align-items: flex-end'),
    },
    {
      title: 'Wondering why an item is not stretched',
      text: 'stretch only works on an item whose size across the line is auto. The button has a height of 32px here, so it keeps it.',
      css: line('align-items: stretch', rule('.edit', 'height: 32px')),
    },
  ],
  comparison: {
    text: 'The price has larger letters than the name. In A the boxes are centred, so the letters stand at slightly different heights. In B the letters of all items stand on one line.',
    a: line('align-items: center'),
    b: line('align-items: baseline'),
  },
  advanced: [
    {
      title: 'One item on its own',
      text: 'align-self overrules the container for a single item. All items are centred here, except the price, which sits at the bottom.',
      css: line('align-items: center', rule('.price', 'align-self: flex-end')),
    },
    {
      title: 'More room than the items need',
      text: 'With a height of 160px, the line is taller than the photo. Now the photo moves to the middle too.',
      css: line('align-items: center; height: 160px'),
    },
  ],
  practice: {
    task: 'Everything in this row should sit in the middle of the line, and nothing may be stretched.',
    css: line('align-items: flex-start'),
    goals: [
      { what: 'off-line', is: 'exactly', value: 0 },
      { what: 'height', is: 'at-most', value: 90 },
    ],
    hint: 'You need one property on the container. Its name says that it aligns the items.',
  },
  remember: [
    'align-items works across the line, justify-content along it.',
    'A line is as tall as its tallest item, unless the container has a height.',
    'align-self on one item wins over align-items on the container.',
  ],
  experiment: 'align-items',
  keywords: [
    'flex',
    'centre',
    'vertical',
    'middle',
    'same height',
    'baseline',
    'stretch',
    'cross axis',
    'align-self',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
