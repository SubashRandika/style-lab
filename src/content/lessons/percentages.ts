import { rule } from './css'
import type { Lesson } from './schema'

const bar = (declarations: string) => rule('.bar', `${declarations}; background-color: #aab4c2`)

export const percentages: Lesson = {
  module: 'box-model',
  slug: 'percentages',
  title: 'Percentage sizes',
  code: false,
  tier: 'full',
  facts: [],
  summary: 'A percentage is a share of the parent, so a box changes its size together with it.',
  why: 'The browser knows how wide a parent is before it looks at the children, so a percentage width always has something to count from. Heights go the other way. A parent is usually as tall as its children, and a child cannot take half of a height that depends on the child itself.',
  predict: {
    text: 'The bar gets height: 50%. The white track around it has no height of its own. What happens to the height of the bar?',
    css: bar('width: 60%; height: 50%; padding: 4px 8px'),
    what: 'height',
    why: 'The track is only as tall as the bar in it, so there is nothing to take half of. The browser uses auto instead.',
  },
  visual:
    'Drag the width from 0 to 100%. The bar takes that share of the white track, and its padding comes on top. Then give it a height in %: nothing changes, and StyleLab tells you why.',
  examples: [
    { experiment: 'form-field', note: 'Fields are often 100% wide, so they follow their form.' },
    { experiment: 'plan-picker', note: 'Three choices, each a third of the row.' },
  ],
  related: [
    { id: 'property:width', note: 'Takes a share of the width that the parent offers.' },
    { id: 'property:height', note: 'Takes a share only if the parent has a height of its own.' },
    {
      id: 'property:box-sizing',
      note: 'Decides whether padding and border come on top of the share.',
    },
    { id: 'property:max-width', note: 'Stops a share from growing too large on a wide screen.' },
    {
      id: 'property:padding',
      note: 'Takes percentages as well. They count from the width, also above and below.',
    },
  ],
  mistakes: [
    {
      title: 'A percentage height with nothing to count from',
      text: 'The parent needs a height that does not come from its content. Give it one, or let Flexbox or Grid stretch the child.',
      css: bar('width: 60%; height: 50%; padding: 4px 8px'),
    },
    {
      title: 'Taking 50% for half of the window',
      text: 'It is half of the parent, and here the parent is only half of its own parent. For a share of the window there are the units vw and vh.',
      css: `${bar('width: 50%; padding: 4px 0')}\n\n${rule('.track', 'width: 50%')}`,
    },
  ],
  comparison: {
    text: 'The bar asks for a height of 50% in both. In B the track is 80px tall, so there is something to count from.',
    a: bar('width: 60%; height: 50%; padding: 4px 8px'),
    b: `${bar('width: 60%; height: 50%; padding: 4px 8px')}\n\n${rule('.track', 'height: 80px')}`,
  },
  advanced: [
    {
      title: 'The padding of the parent does not count',
      text: 'A percentage is taken from the content area of the parent. A child with 100% stays inside its padding.',
      css: `${bar('box-sizing: border-box; width: 100%; padding: 4px 8px')}\n\n${rule('.track', 'padding: 8px')}`,
    },
    {
      title: 'A share minus something fixed',
      text: 'calc() mixes units. This bar leaves 80px free, however wide the track is.',
      css: bar('width: calc(100% - 80px); padding: 4px 0'),
    },
  ],
  practice: {
    task: 'Three of four repairs are done. Make the bar exactly three quarters of the track on screen, padding included.',
    css: bar('width: 60%; padding: 4px 8px'),
    goals: [{ what: 'share', is: 'exactly', value: 75 }],
    hint: '75% is the right width. What comes on top of it, and which property puts it inside?',
  },
  remember: [
    'A percentage width is a share of the content area of the parent.',
    'A percentage height needs a parent with a height of its own.',
    'Padding and border come on top of the share, unless box-sizing is border-box.',
  ],
  experiment: 'percentage-sizes',
  keywords: ['percent', '100%', 'height 100% not working', 'full height', 'fluid', 'relative size'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
