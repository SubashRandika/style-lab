import { rule } from './css'
import type { Lesson } from './schema'

const card = (declarations: string, more?: [selector: string, declarations: string]) =>
  [rule('.card', `display: grid; ${declarations}`), ...(more ? [rule(...more)] : [])].join('\n\n')
const SHARED = 'grid-row: span 3; grid-template-rows: subgrid'

export const subgrid: Lesson = {
  module: 'grid',
  slug: 'subgrid',
  title: 'subgrid',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'With subgrid, an item that is a grid itself uses the rows or columns of the grid around it.',
  why: 'Grids inside each other normally know nothing about each other, so the parts of two cards do not line up. With subgrid the card has no rows of its own. Its heading, text and price are placed in rows of the outer grid. If one heading needs two lines, the row gets taller for every card beside it.',
  predict: {
    text: 'The two cards share their rows. The heading of the second card needs two lines. Now each card gets three rows of its own. What happens to the first row of the first card?',
    css: card('grid-row: span 3; grid-template-rows: auto auto auto'),
    what: 'first-row',
    why: 'The first card no longer knows that its neighbour has a longer heading, so its first row only has to fit its own.',
  },
  visual:
    'Turn on X-Ray and choose Grid. With subgrid the row lines of the card are those of the outer grid. Choose div.cards in the list of elements to see the outer grid.',
  examples: [
    {
      experiment: 'form-rows',
      note: 'Every row of the form has a box of its own, and still all the fields start at the same place.',
    },
  ],
  related: [
    { id: 'property:grid-template-rows', note: 'subgrid is a value of it, and of the columns.' },
    { id: 'property:grid-row', note: 'Decides how many rows of the outer grid the card covers.' },
    {
      id: 'lesson:grid/grid-containers-and-items',
      note: 'Shows a grid inside a grid without subgrid.',
    },
  ],
  mistakes: [
    {
      title: 'Not covering enough rows',
      text: 'The card covers one row of the outer grid, so it has one row to share. All three parts end up in it, on top of each other. A card with three parts needs grid-row: span 3.',
      css: card('grid-template-rows: subgrid'),
    },
    {
      title: 'Using it without a grid around it',
      text: 'The list is a Flexbox container now. There are no rows to share, so the browser treats the card as if it had no template.',
      css: card(SHARED, ['.cards', 'display: flex']),
    },
  ],
  comparison: {
    text: 'In A every card has three rows of its own, so texts and prices start at different heights. In B the cards share the rows of the outer grid, and everything lines up.',
    a: card('grid-row: span 3; grid-template-rows: auto auto auto'),
    b: card(SHARED),
  },
  advanced: [
    {
      title: 'A gap of its own',
      text: 'A subgrid takes over the gap of the outer grid. It can also have its own: here it is 0 inside the cards, and the rows still line up.',
      css: card(`${SHARED}; row-gap: 0`),
    },
    {
      title: 'Only one direction',
      text: 'The rows are shared, but the card has two columns of its own. The heading covers both. The text and the price are beside each other in the second row.',
      css: card('grid-row: span 2; grid-template-rows: subgrid; grid-template-columns: 1fr auto', [
        '.card h2',
        'grid-column: 1 / -1',
      ]),
    },
  ],
  practice: {
    task: 'Let the cards use three rows of the grid around them, so that headings, texts and prices line up.',
    css: card('grid-template-rows: auto auto auto'),
    goals: [{ what: 'shared-rows', is: 'exactly', value: 3 }],
    hint: 'The card has to cover three rows, and then take its rows from the outer grid.',
  },
  remember: [
    'subgrid takes rows or columns from the grid around it.',
    'The item must cover as many of them as it needs.',
    'It works for rows, for columns or for both.',
  ],
  experiment: 'subgrid',
  keywords: ['subgrid', 'nested grid', 'line up cards', 'same height', 'align across cards'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
