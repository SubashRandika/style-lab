import { rule } from './css'
import type { Lesson } from './schema'

const nav = (declarations: string, ...more: string[]) =>
  [rule('.site-nav', declarations), ...more].join('\n\n')

export const containersAndItems: Lesson = {
  module: 'flexbox',
  slug: 'containers-and-items',
  title: 'Flex containers and items',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'display: flex turns an element into a flex container. Its direct children become items that share one line.',
  why: 'Flexbox is an agreement between a parent and its children. The parent, the container, decides the direction and what happens to free space. Each child, an item, can say how much it wants to grow or shrink. Elements deeper inside take no part in it.',
  predict: {
    text: 'The navigation is a block, and its links flow like words in a sentence. Now it gets display: flex. What happens to its height?',
    css: nav('display: flex'),
    what: 'height',
    why: 'Words in a sentence do not push the line apart, so the padding above and below the links did not count. As flex items the links are real boxes, and the container is as tall as the tallest one, padding included.',
  },
  visual:
    'Choose flex and turn on X-Ray. Next to that switch, change Box to Flex: each link has its own frame, and the arrows show the two directions a flex container works in.',
  examples: [
    {
      experiment: 'card-buttons',
      note: 'An item can be a container as well. Each card is an item of the row, and lays out its own title, text and button in a column.',
    },
    {
      experiment: 'empty-bag',
      note: 'One child is enough. The container puts a single message in the middle.',
    },
  ],
  related: [
    {
      id: 'property:display',
      note: 'Creates the container. inline-flex does the same inside a line of text.',
    },
    {
      id: 'property:flex-direction',
      note: 'Decides whether the items sit side by side or below each other.',
    },
    { id: 'property:gap', note: 'Keeps a distance between the items.' },
    { id: 'property:flex', note: 'Is for the items: how each one grows and shrinks.' },
  ],
  mistakes: [
    {
      title: 'Expecting it to reach deeper than the children',
      text: 'Here the whole page is the flex container. The navigation, the heading and the text become items and sit side by side, but the links are children of the navigation, so they stay as they were.',
      css: nav('display: block', rule('body', 'display: flex; gap: 12px')),
    },
    {
      title: 'Using float to move an item',
      text: 'float does nothing on a flex item, and neither do clear and vertical-align. The last link stays where it was. An auto margin does what is meant here.',
      css: nav('display: flex; gap: 8px', rule('.site-nav a:last-child', 'float: right')),
    },
  ],
  comparison: {
    text: 'Both lay out their links the same way. A is flex and takes the full width, like a block. B is inline-flex and is only as wide as its links.',
    a: nav('display: flex; gap: 8px; background-color: #dfe6f0'),
    b: nav('display: inline-flex; gap: 8px; background-color: #dfe6f0'),
  },
  advanced: [
    {
      title: 'Text and generated content are items too',
      text: 'Text directly inside a container becomes an item of its own, and so does ::before. Here the word Menu is the first item, with the same gap after it.',
      css: nav(
        'display: flex; align-items: center; gap: 8px',
        rule('.site-nav::before', "content: 'Menu'"),
      ),
    },
    {
      title: 'Items become blocks',
      text: 'An item with display: inline is turned into a block, so width and height work on it. Here each link is 72px wide, which does nothing on a link in a sentence.',
      css: nav(
        'display: flex; gap: 8px',
        rule('.site-nav a', 'display: inline; box-sizing: border-box; width: 72px'),
      ),
    },
  ],
  practice: {
    task: 'Put the four links in a row with 12px between them.',
    css: nav('display: block'),
    goals: [
      { what: 'lines', is: 'exactly', value: 1 },
      { what: 'between', is: 'exactly', value: 12 },
    ],
    hint: 'Make the navigation a flex container first. Then one more property keeps its items apart.',
  },
  remember: [
    'display: flex goes on the parent. It changes how its direct children are laid out.',
    'An item can be a flex container for its own children.',
    'Items are boxes, whatever they were before.',
  ],
  experiment: 'display',
  keywords: [
    'flex',
    'container',
    'item',
    'side by side',
    'in a row',
    'parent',
    'children',
    'inline-flex',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
