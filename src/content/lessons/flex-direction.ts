import { rule } from './css'
import type { Lesson } from './schema'

const nav = (declarations: string, ...more: string[]) =>
  [rule('.site-nav', `display: flex; ${declarations}`), ...more].join('\n\n')

export const flexDirection: Lesson = {
  module: 'flexbox',
  slug: 'flex-direction',
  title: 'flex-direction',
  code: true,
  tier: 'full',
  facts: ['property:flex-direction'],
  summary:
    'Decides whether the items sit side by side or below each other, and at which end they start.',
  why: 'A flex container has two directions. Items follow each other along the main axis, and the cross axis runs at a right angle to it. flex-direction turns the main axis. Everything else in Flexbox is described with these two axes, so it turns as well.',
  predict: {
    text: 'The links sit side by side. Now the navigation gets flex-direction: column. What happens to its height?',
    css: nav('flex-direction: column; gap: 8px'),
    what: 'height',
    why: 'The main axis now runs down the page, so the links and the gaps are stacked. Look at their width as well: across a column the items are stretched to the full width.',
  },
  visual:
    'Turn on X-Ray and find the arrows named main axis and cross axis. Switch between row and column: the arrows change places. With row-reverse, the main axis points the other way.',
  examples: [
    {
      experiment: 'stacked-buttons',
      note: 'Two buttons sit side by side. On a small screen a column gives each of them the full width.',
    },
    {
      experiment: 'card-buttons',
      note: 'The cards sit in a row, and the parts of each card in a column.',
    },
  ],
  related: [
    {
      id: 'property:justify-content',
      note: 'Works along the main axis, so in a column it moves items up and down.',
    },
    {
      id: 'property:align-items',
      note: 'Works along the cross axis, so in a column it moves items sideways.',
    },
    { id: 'property:flex-flow', note: 'Sets flex-direction and flex-wrap in one declaration.' },
    { id: 'property:order', note: 'Moves single items instead of turning all of them around.' },
    {
      id: 'property:writing-mode',
      note: 'Decides which way a line of text runs, and a row follows it.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting justify-content to centre sideways in a column',
      text: 'In a column justify-content works from top to bottom. This navigation is only as tall as its links, so there is no free space and nothing moves. To centre the links sideways, use align-items: center.',
      css: nav('flex-direction: column; justify-content: center; gap: 8px'),
    },
    {
      title: 'Reversing the order that people read',
      text: 'row-reverse only changes what you see. The Tab key and screen readers still start with Northwind, which is now on the right. Use it for looks, and keep the HTML in the order that makes sense.',
      css: nav('flex-direction: row-reverse; gap: 8px'),
    },
  ],
  comparison: {
    text: 'The same four links. In A the main axis runs sideways and the links keep their own width. In B it runs down, and the links are stretched across.',
    a: nav('flex-direction: row; gap: 8px'),
    b: nav('flex-direction: column; gap: 8px'),
  },
  advanced: [
    {
      title: 'A row follows the language',
      text: 'row does not mean from left to right. It means the way a line of text runs. In Arabic and Hebrew text runs from right to left, and so does the row.',
      css: nav('direction: rtl; flex-direction: row; gap: 8px'),
    },
    {
      title: 'Free space in a column',
      text: 'A column has free space only when the container is taller than its items. With a height of 240px, justify-content has something to share out.',
      css: nav('flex-direction: column; justify-content: space-between; gap: 4px; height: 240px'),
    },
  ],
  practice: {
    task: 'On a phone this navigation should be a list: every link below the one before, with 4px between them.',
    css: nav('flex-direction: row; gap: 8px'),
    goals: [
      { what: 'height', is: 'at-least', value: 120 },
      { what: 'between', is: 'exactly', value: 4 },
    ],
    hint: 'Turn the main axis so that it runs down the page. The gap follows it.',
  },
  remember: [
    'Items follow the main axis. The cross axis runs at a right angle to it.',
    'row follows the text, column runs down the page.',
    'The reverse values change what you see, not the order in the HTML.',
  ],
  experiment: 'flex-direction',
  keywords: [
    'flex',
    'row',
    'column',
    'vertical',
    'horizontal',
    'stack',
    'main axis',
    'cross axis',
    'reverse',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
