import { rule } from './css'
import type { Lesson } from './schema'

const nav = (declarations: string) => rule('.site-nav', `display: flex; ${declarations}`)

export const justifyContent: Lesson = {
  module: 'flexbox',
  slug: 'justify-content',
  title: 'justify-content',
  code: true,
  tier: 'full',
  facts: ['property:justify-content'],
  summary:
    'Decides where the leftover space goes along the main axis. If nothing is left over, it has nothing to do.',
  why: 'The browser first gives every item its size and sets aside the gaps. Whatever remains is free space, and justify-content decides how to share it out.',
  predict: {
    text: 'The free space is shared between the links, and there is a gap of 8px. Now the gap becomes 16px. What happens to the space you see between two links?',
    css: nav('gap: 16px; justify-content: space-between'),
    what: 'between',
    why: 'With space-between the first and the last link stay at the edges, so everything that is not a link ends up between them. A larger gap only means that less of it counts as free. The gap still matters: the links can never come closer than that.',
  },
  visual:
    'Look at the X-Ray. The dotted areas are free space and the striped areas are gaps. Go through the values: the dots move around, but their total stays the same.',
  examples: [
    {
      experiment: 'question-buttons',
      note: 'The two buttons start on the left. In this design they belong at the end of the box.',
    },
    {
      experiment: 'empty-bag',
      note: 'Together with align-items it puts something in the middle in both directions.',
    },
  ],
  related: [
    {
      id: 'property:gap',
      note: 'Is set aside first. It is added to whatever justify-content puts between items.',
    },
    {
      id: 'property:flex-direction',
      note: 'Turns the main axis. With column, justify-content works from top to bottom.',
    },
    {
      id: 'property:flex-grow',
      note: 'Lets items take the free space, which can leave none to share out.',
    },
    {
      id: 'lesson:flexbox/auto-margins',
      note: 'An auto margin takes the free space before justify-content sees it.',
    },
    {
      id: 'property:align-items',
      note: 'Works across the other axis: up and down in a row.',
    },
  ],
  mistakes: [
    {
      title: 'Using it to centre something vertically in a row',
      text: 'The navigation is 120px tall, and justify-content: center moves the links to the middle from left to right only. In a row the main axis runs sideways, so align-items is the property you need.',
      css: nav('justify-content: center; align-items: flex-start; gap: 8px; height: 120px'),
    },
    {
      title: 'Using it when nothing is left over',
      text: 'This navigation is exactly as wide as its links and gaps. There is no free space, so every value of justify-content looks the same.',
      css: nav('justify-content: center; gap: 8px; width: max-content'),
    },
  ],
  comparison: {
    text: 'Both share the space equally, but count differently. In A every link has the same space on both sides, so the outer edges get half of what is between two links. In B all spaces are equal.',
    a: nav('justify-content: space-around'),
    b: nav('justify-content: space-evenly'),
  },
  advanced: [
    {
      title: 'When the items do not fit',
      text: 'This navigation is narrower than its links. Centred items stick out on both sides, and what leaves the page on the left cannot be scrolled to. Write safe center instead: then the browser starts at the beginning when there is not enough space.',
      css: nav('justify-content: center; gap: 8px; width: 120px'),
    },
    {
      title: 'The other name for flex-start',
      text: 'In the Computed tab, Chrome and Edge write flow-start for flex-start, and flow-end for flex-end. It means the same. Keep writing flex-start: other browsers do not know the new word yet.',
      css: nav('justify-content: flex-start; gap: 8px'),
    },
  ],
  practice: {
    task: 'The four links belong together in the middle of the navigation, 16px apart.',
    css: nav('justify-content: space-evenly; gap: 16px'),
    goals: [
      { what: 'items-off-centre', is: 'exactly', value: 0 },
      { what: 'between', is: 'exactly', value: 16 },
    ],
    hint: 'space-evenly puts free space between the links as well. Which value leaves only the gap there?',
  },
  remember: [
    'It shares out free space along the main axis. Without free space it does nothing.',
    'gap is the least there can be between two items. justify-content only adds to it.',
    'In a column it works from top to bottom.',
  ],
  experiment: 'justify-content',
  keywords: ['flex', 'align', 'centre', 'spacing', 'main axis'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
