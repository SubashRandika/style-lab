import { rule } from './css'
import type { Lesson } from './schema'

const tags = (declarations: string) =>
  rule('.tags', `display: flex; ${declarations}; gap: 8px; height: 240px`)

export const alignContent: Lesson = {
  module: 'flexbox',
  slug: 'align-content',
  title: 'Aligning whole lines',
  code: false,
  tier: 'full',
  facts: ['property:align-content', 'property:place-content'],
  summary:
    'align-content decides where the lines go when the container is taller than all of them together.',
  why: 'When items wrap, the lines can leave space across the container, just as items can leave space along a line. align-content shares out that space between the lines. By default the lines become taller until nothing is left.',
  predict: {
    text: 'The list is taller than its lines, and they stay together at the top. Now it gets align-content: space-between. What happens to the space between the lines?',
    css: tags('flex-wrap: wrap; align-content: space-between'),
    what: 'between-lines',
    why: 'The first line stays at the top and the last one goes to the bottom. The free space ends up between them, on top of the gap.',
  },
  visual:
    'Look at the X-Ray. Each line has its own frame. With stretch the frames grow until they fill the list, and with center they stay small and move to the middle.',
  examples: [
    {
      experiment: 'middle-of-a-block',
      note: 'In newer browsers it also moves the content of an ordinary block, without a flex container.',
    },
    {
      experiment: 'empty-bag',
      note: 'With a single item on a single line, align-items does the same job.',
    },
  ],
  related: [
    { id: 'property:align-items', note: 'Moves each item within its own line.' },
    {
      id: 'property:justify-content',
      note: 'Shares out the space along each line instead of between the lines.',
    },
    { id: 'property:flex-wrap', note: 'Has to allow more than one line first.' },
    { id: 'property:row-gap', note: 'The smallest distance between two lines.' },
  ],
  mistakes: [
    {
      title: 'Using it without wrapping',
      text: 'With nowrap there is a single line, and it already fills the container from top to bottom. align-content has nothing to move. To move items within that line, use align-items.',
      css: tags('flex-wrap: nowrap; align-content: center'),
    },
    {
      title: 'Using it on a container without extra height',
      text: 'This list is as tall as its lines. Nothing is left over, so center looks the same as flex-start.',
      css: rule('.tags', 'display: flex; flex-wrap: wrap; align-content: center; gap: 8px'),
    },
  ],
  comparison: {
    text: 'In both the items are not stretched. In A the lines are stretched and each item is centred in its own line. In B the lines stay small, and are centred together.',
    a: tags('flex-wrap: wrap; align-content: stretch; align-items: center'),
    b: tags('flex-wrap: wrap; align-content: center; align-items: center'),
  },
  advanced: [
    {
      title: 'Both directions at once',
      text: 'place-content sets align-content and justify-content together, in this order. Here the lines are centred from top to bottom, and the free space of each line goes between its items.',
      css: tags('flex-wrap: wrap; place-content: center space-between'),
    },
    {
      title: 'With one value',
      text: 'place-content: center uses the value for both directions, so the whole group sits in the middle.',
      css: tags('flex-wrap: wrap; place-content: center'),
    },
  ],
  practice: {
    task: 'Put the first line at the top of the list and the last line at the bottom. The items keep their own height.',
    css: tags('flex-wrap: wrap; align-content: center'),
    goals: [
      { what: 'above-lines', is: 'exactly', value: 0 },
      { what: 'below-lines', is: 'exactly', value: 0 },
      { what: 'between-lines', is: 'at-least', value: 12 },
    ],
    hint: 'All the free space has to go between the lines, and none of it to the outer edges.',
  },
  remember: [
    'align-content moves lines, align-items moves items within a line.',
    'It needs more than one line, and a container that is taller than its lines.',
    'place-content: center sets it together with justify-content.',
  ],
  experiment: 'align-content',
  keywords: ['flex', 'lines', 'rows', 'vertical', 'centre', 'wrapped', 'place-content'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
