import { rule } from './css'
import type { Lesson } from './schema'

const tags = (declarations: string, ...more: string[]) =>
  [rule('.tags', `display: flex; ${declarations}; gap: 8px`), ...more].join('\n\n')

export const flexWrap: Lesson = {
  module: 'flexbox',
  slug: 'flex-wrap',
  title: 'Wrapping onto new lines',
  code: false,
  tier: 'full',
  facts: ['property:flex-wrap', 'property:flex-flow'],
  summary:
    'flex-wrap decides whether items that do not fit may move to a new line. Without it, they all stay on one.',
  why: 'A flex container keeps its items on one line unless you allow more. Items then shrink, and stick out when they cannot get any smaller. With flex-wrap: wrap the browser fills a line until the next item does not fit, and starts a new one. Each line then shares out its own free space, as if it were a small container.',
  predict: {
    text: 'Eight categories have to stay on one line, and part of them sticks out of the list. Now the list gets flex-wrap: wrap. What happens to the content that sticks out?',
    css: tags('flex-wrap: wrap'),
    what: 'overflow',
    why: 'Nothing sticks out any more. What does not fit on the first line starts a new one, and the list becomes as tall as its lines.',
  },
  visual:
    'Choose wrap and turn on X-Ray. Every line has its own frame and number, and the panel lists what is left over on each of them.',
  examples: [
    {
      experiment: 'last-row',
      note: 'The colours wrap and grow. The last line has fewer of them, so they become wider.',
    },
    {
      experiment: 'plan-picker',
      note: 'Three choices of a third each. When they are a little too wide, the last one wraps.',
    },
  ],
  related: [
    { id: 'property:gap', note: 'Keeps the lines apart as well as the items.' },
    {
      id: 'property:align-content',
      note: 'Decides where the lines go when the container is taller than they are.',
    },
    {
      id: 'property:flex-basis',
      note: 'The size an item wraps with. The browser fills a line before it shrinks anything.',
    },
    {
      id: 'property:flex-line-count',
      note: 'Asks for a number of lines. New, and not in every browser.',
    },
    {
      id: 'property:grid-template-columns',
      note: 'Is better when items have to line up from one line to the next.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting the last line to look like the others',
      text: 'All items grow here. Each line shares out its own free space, so the items on one line can become much wider than those on another. When they have to line up in columns, use CSS Grid.',
      css: tags('flex-wrap: wrap', rule('.tags li', 'flex-grow: 1')),
    },
    {
      title: 'Expecting a column to wrap by itself',
      text: 'A column wraps too, but only at the bottom of a container with a height. This one is as tall as its items, so they always fit and there is one line.',
      css: tags('flex-direction: column; flex-wrap: wrap'),
    },
  ],
  comparison: {
    text: 'Both wrap at the same places. In A new lines go below the first one. In B, with wrap-reverse, they go above it, so the list starts at the bottom.',
    a: tags('flex-wrap: wrap'),
    b: tags('flex-wrap: wrap-reverse'),
  },
  advanced: [
    {
      title: 'Wrapping comes before shrinking',
      text: 'The browser fills each line with the sizes that items start from. Every item asks for 200px here. Two of them would fit side by side if they shrank a little, but in this narrow list each one gets its own line instead.',
      css: tags(
        'flex-wrap: wrap; width: 380px; max-width: 100%',
        rule('.tags li', 'box-sizing: border-box; flex: 0 1 200px'),
      ),
    },
    {
      title: 'Direction and wrapping together',
      text: 'flex-flow sets flex-direction and flex-wrap in one declaration. Leave one out and it goes back to its normal value, row or nowrap.',
      css: rule('.tags', 'display: flex; flex-flow: row wrap; gap: 8px'),
    },
    {
      title: 'Lines of similar length',
      text: 'balance is a new value that spreads the items evenly over the lines, so that no line is left with one item. Browsers without it ignore the declaration, so write flex-wrap: wrap on the line before.',
      css: tags('flex-wrap: wrap; flex-wrap: balance'),
    },
  ],
  practice: {
    task: 'Nothing may stick out of the list, on a phone or on a wide screen, and the items keep 8px between them.',
    css: tags('flex-wrap: nowrap'),
    goals: [
      { what: 'overflow', is: 'exactly', value: 0 },
      { what: 'between', is: 'exactly', value: 8 },
    ],
    hint: 'The items need more than one line. The container has to allow that.',
  },
  remember: [
    'Without flex-wrap, everything stays on one line, even when it does not fit.',
    'A line is filled with the sizes items start from. Growing and shrinking come after that.',
    'Every line shares out its own free space.',
  ],
  experiment: 'flex-wrap',
  keywords: [
    'flex',
    'wrap',
    'new line',
    'next row',
    'responsive',
    'overflow',
    'last row',
    'flex-flow',
    'balance',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
