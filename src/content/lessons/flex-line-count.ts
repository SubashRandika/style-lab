import { rule } from './css'
import type { Lesson } from './schema'

export const flexLineCount: Lesson = {
  module: 'flexbox',
  slug: 'flex-line-count',
  title: 'flex-line-count',
  code: true,
  tier: 'compact',
  facts: ['property:flex-line-count'],
  summary: 'Asks for at least this many lines when items are balanced over them.',
  why: 'flex-wrap: wrap fills each line before it starts the next, so the last one is often short. flex-wrap: balance spreads the items evenly over as many lines as they need. With flex-line-count you can ask for more lines than that.',
  visual:
    'Count the frames that the X-Ray draws. In a browser that has this property, 3 gives three lines of similar length. When the items need more lines than you ask for, they get them.',
  examples: [
    {
      experiment: 'flex-wrap',
      note: 'The same list. Compare wrap, which fills the lines one after the other.',
    },
  ],
  related: [
    { id: 'property:flex-wrap', note: 'Has to be balance, otherwise the number is ignored.' },
    {
      id: 'property:grid-template-columns',
      note: 'Works in every browser when you want a fixed number of columns.',
    },
  ],
  mistakes: [
    {
      title: 'Using it with an ordinary wrap',
      text: 'The value 5 does nothing here, because the browser only counts lines when it balances them.',
      css: rule('.tags', 'display: flex; flex-wrap: wrap; flex-line-count: 5; gap: 8px'),
    },
    {
      title: 'Relying on it in every browser',
      text: 'Where it is missing, items wrap as they always did, as long as flex-wrap: wrap comes before balance. Make sure that the page works both ways.',
      css: rule(
        '.tags',
        'display: flex; flex-wrap: wrap; flex-wrap: balance; flex-line-count: 3; gap: 8px',
      ),
    },
  ],
  experiment: 'flex-line-count',
  keywords: ['flex', 'balance', 'number of lines', 'number of rows', 'even lines', 'orphan'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
