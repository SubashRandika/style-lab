import { rule } from './css'
import type { Lesson } from './schema'

const tags = (declarations: string, ...more: string[]) =>
  [rule('.tags', `display: flex; flex-wrap: wrap; ${declarations}`), ...more].join('\n\n')

export const gap: Lesson = {
  module: 'flexbox',
  slug: 'gap',
  title: 'gap',
  code: true,
  tier: 'full',
  facts: ['property:gap', 'property:row-gap', 'property:column-gap'],
  summary: 'Keeps a distance between items and between lines, and adds nothing at the outer edges.',
  why: 'Space between items belongs to the group, not to one of its members. With gap the container sets it once, and it stays right when items are added, removed or moved to another line. row-gap is the distance between lines that are stacked, column-gap the distance between items side by side, and gap sets both.',
  predict: {
    text: 'The gap between the categories is 8px. Now it becomes 24px. What happens to the space between the edge of the list and the first category?',
    css: tags('gap: 24px'),
    what: 'before',
    why: 'A gap only goes between items. The space at the edge is the padding of the list, and that has not changed.',
  },
  visual:
    'Look at the X-Ray. The striped areas are the gaps: upright ones between the items, and flat ones between the lines. There are none at the outer edges.',
  examples: [
    {
      experiment: 'question-buttons',
      note: 'One gap keeps the two buttons apart, and there is nothing to undo on the last one.',
    },
    {
      experiment: 'last-row',
      note: 'The same distance between the colours and between their lines.',
    },
  ],
  related: [
    {
      id: 'property:justify-content',
      note: 'Can add free space on top of the gap, but never takes any of it away.',
    },
    {
      id: 'property:margin',
      note: 'Belongs to one item, and also counts at the edge of the container.',
    },
    {
      id: 'property:padding',
      note: 'Is the space between the edge of the container and the items.',
    },
    { id: 'property:flex-wrap', note: 'Creates the lines that row-gap keeps apart.' },
  ],
  mistakes: [
    {
      title: 'Using margins on the items instead',
      text: 'Every item has a margin of 4px, which adds up to 8px between two items. But the outer items have it too, so the first one no longer starts at the padding of the list.',
      css: tags('gap: 0px', rule('.tags li', 'margin: 4px')),
    },
    {
      title: 'Forgetting the gap in the widths',
      text: 'Two items of 50% fill the line completely, so there is no room for the gap and each one gets its own line. Start from a smaller size and let the items grow: flex: 1 1 40%.',
      css: tags('gap: 8px', rule('.tags li', 'box-sizing: border-box; width: 50%')),
    },
  ],
  comparison: {
    text: 'A has the same gap everywhere. In B the first number is the gap between lines and the second the gap between items, so the lines are further apart than the items.',
    a: tags('gap: 8px'),
    b: tags('gap: 24px 8px'),
  },
  advanced: [
    {
      title: 'In a column',
      text: 'row-gap and column-gap are named after the page, not after the main axis. When the items are stacked, it is row-gap that keeps them apart. The column-gap of 40px does nothing here.',
      css: rule('.tags', 'display: flex; flex-direction: column; row-gap: 4px; column-gap: 40px'),
    },
    {
      title: 'A percentage',
      text: 'A percentage in column-gap is a part of the width of the container, without its padding. This gap of 5% is therefore smaller on a small screen.',
      css: tags('row-gap: 8px; column-gap: 5%'),
    },
  ],
  practice: {
    task: 'The lines are too close together. Keep 8px between the items, and put 16px between the lines.',
    css: tags('gap: 8px'),
    goals: [
      { what: 'between', is: 'exactly', value: 8 },
      { what: 'between-lines', is: 'exactly', value: 16 },
    ],
    hint: 'gap can take two numbers, and the one for the lines comes first. Or set row-gap on its own.',
  },
  remember: [
    'gap goes between items, never at the outer edges.',
    'With two values, the first is between lines and the second between items side by side.',
    'It is the smallest distance. Free space can add to it.',
  ],
  experiment: 'gap',
  keywords: ['flex', 'space', 'spacing', 'distance', 'between', 'gutter', 'row-gap', 'column-gap'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
