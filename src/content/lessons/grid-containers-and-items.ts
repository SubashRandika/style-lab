import { rule } from './css'
import type { Lesson } from './schema'

const list = (declarations: string, more?: [selector: string, declarations: string]) =>
  [rule('.services', declarations), ...(more ? [rule(...more)] : [])].join('\n\n')
const THREE = 'display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px'

export const gridContainersAndItems: Lesson = {
  module: 'grid',
  slug: 'grid-containers-and-items',
  title: 'Grid containers and items',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'display: grid makes an element a grid container. Its direct children become items and are placed in cells.',
  why: 'A grid belongs to the container. It decides how many columns there are and how wide they are, and the items fill the cells. In a Flexbox row it is the other way round: the items have their sizes, and the row follows. That is why a grid is good for anything that has to line up in two directions.',
  predict: {
    text: 'The list is a grid with three columns. Now display changes to block, and the columns stay in the code. What happens to the height of the list?',
    css: list('display: block; grid-template-columns: 1fr 1fr 1fr; gap: 8px'),
    what: 'height',
    why: 'A block does not know columns or gaps, so the browser ignores both. The three services are below each other again.',
  },
  visual:
    'Next to the X-Ray switch, choose Grid. Each item has a cell of its own, and the word auto with a number says that the browser chose that cell.',
  examples: [
    {
      experiment: 'page-with-menu',
      note: 'A page with a menu is a grid with two items. Each of them can hold anything.',
    },
    {
      experiment: 'centre-with-place-items',
      note: 'A grid with a single item is the shortest way to put something in the middle.',
    },
  ],
  related: [
    {
      id: 'lesson:flexbox/containers-and-items',
      note: 'The same idea for a single row or column.',
    },
    { id: 'property:display', note: 'Has all the other ways to lay out an element.' },
    { id: 'property:grid-template-columns', note: 'Makes the columns.' },
    { id: 'property:gap', note: 'Makes room between the cells.' },
  ],
  mistakes: [
    {
      title: 'Expecting columns from display: grid alone',
      text: 'Without a template there is one column, so the services are still below each other. Only the gap shows that this is a grid.',
      css: list('display: grid; gap: 8px'),
    },
    {
      title: 'Expecting it to reach deeper than the children',
      text: 'Only the three services are items. The name and the price inside a service are not, so they stay below each other. The style on the price has no effect, because the price is not in a cell.',
      css: list(THREE, ['.service p', 'grid-column: 2']),
    },
  ],
  comparison: {
    text: 'A is a Flexbox row: each service is as wide as its own text, and the rest stays empty. B is a grid: the list has three equal columns, and each service fills its cell.',
    a: list('display: flex; gap: 8px'),
    b: list(THREE),
  },
  advanced: [
    {
      title: 'A grid inside a grid',
      text: 'An item can be a grid as well. Here every service has two columns for its name and its price. The inner grids do not know about each other.',
      css: list(THREE, ['.service', 'display: grid; grid-template-columns: 1fr auto']),
    },
    {
      title: 'A grid as wide as its content',
      text: 'inline-grid makes the same cells, but the list no longer fills the row. It is only as wide as its columns need.',
      css: list('display: inline-grid; grid-template-columns: auto auto auto; gap: 8px'),
    },
  ],
  practice: {
    task: 'Put the services beside each other in three equal columns, with 16px between them.',
    css: list('display: block'),
    goals: [
      { what: 'columns', is: 'exactly', value: 3 },
      { what: 'column-difference', is: 'exactly', value: 0 },
      { what: 'space-between-columns', is: 'exactly', value: 16 },
    ],
    hint: 'You need three declarations: one makes the grid, one lists its columns and one sets the space.',
  },
  remember: [
    'display: grid goes on the parent. Its direct children become the items.',
    'The container has the columns. The items fill the cells.',
    'Without a template there is one column.',
  ],
  experiment: 'grid-container',
  keywords: ['grid', 'container', 'item', 'cell', 'display grid', 'nested grid', 'inline-grid'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
