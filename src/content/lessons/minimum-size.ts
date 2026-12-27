import { rule } from './css'
import type { Lesson } from './schema'

const about = (declarations: string, ...more: string[]) =>
  [rule('.about', declarations), ...more].join('\n\n')

export const minimumSize: Lesson = {
  module: 'flexbox',
  slug: 'minimum-size',
  title: 'Items that refuse to shrink',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'A flex item does not get smaller than its content needs, unless you say that it may. min-width: 0 says so.',
  why: 'For most elements the smallest width is 0. For a flex item it is auto, which means: at least as wide as the content needs. That protects words from being squashed. But a long file name, a wide table or a line that must not break then keeps the item wide, and it pushes its neighbours out of the container.',
  predict: {
    text: 'The file name is long, and the button is pushed out of the box. Now the white part gets min-width: 0. What happens to its width?',
    css: about('min-width: 0'),
    what: 'width',
    why: 'Now it may get smaller than its content, so it shrinks until the button fits. The name was ready to be cut off with dots all the time, but its parent never gave it a reason.',
  },
  visual:
    'Turn on X-Ray. The table in the panel says “Cannot get smaller” beside the item that refuses. Set min-width to 0px and the note disappears.',
  examples: [
    {
      experiment: 'flex-shrink',
      note: 'A circle that does shrink, because its two letters need so little.',
    },
    {
      experiment: 'min-and-max',
      note: 'What minimum and maximum widths do outside Flexbox.',
    },
  ],
  related: [
    { id: 'property:min-width', note: 'Set it to 0 on the item, not on the text inside it.' },
    {
      id: 'property:flex-shrink',
      note: 'Decides how much an item gives up, but only above its smallest size.',
    },
    {
      id: 'property:overflow',
      note: 'With hidden, scroll or auto on the item, its smallest size is 0 as well.',
    },
    { id: 'property:text-overflow', note: 'Shows the dots where a text is cut off.' },
    {
      id: 'property:min-height',
      note: 'Does the same in a column, for a part that should scroll.',
    },
  ],
  mistakes: [
    {
      title: 'Raising flex-shrink',
      text: 'flex-shrink: 10 changes nothing. The item has already reached its smallest size, and the number only counts above that.',
      css: about('flex-shrink: 10; min-width: auto'),
    },
    {
      title: 'Setting min-width on the text',
      text: 'The limit belongs to the flex item, which is the white part. The name inside it is not an item of this container, so min-width: 0 does nothing there.',
      css: about('min-width: auto', rule('.name', 'min-width: 0')),
    },
  ],
  comparison: {
    text: 'In A the item may not get smaller than its content, and the button sticks out. In B it may, and everything fits.',
    a: about('min-width: auto'),
    b: about('min-width: 0'),
  },
  advanced: [
    {
      title: 'Other ways to allow it',
      text: 'An item that hides or scrolls its own content has no smallest size either. overflow: hidden on the item does the same as min-width: 0, but it also cuts off shadows and focus rings.',
      css: about('overflow: hidden'),
    },
    {
      title: 'In a column it is the height',
      text: 'The same rule applies along the main axis of a column. The white part is taller than the 100px of the container and refuses to shrink. min-height: 0 together with overflow: auto turns it into a part that scrolls.',
      css: about(
        'line-height: 40px; min-height: auto',
        rule('.file', 'flex-direction: column; height: 100px'),
      ),
    },
  ],
  practice: {
    task: 'Somebody tried to solve it with flex-shrink. The button should end inside the box, and the name should be cut off with dots.',
    css: about('flex-shrink: 5; min-width: auto'),
    goals: [{ what: 'left-over', is: 'exactly', value: 0 }],
    hint: 'The item has a smallest size that nobody wrote down. Which property sets it?',
  },
  remember: [
    'The smallest size of a flex item is auto: what its content needs.',
    'min-width: 0 on the item lets it shrink further. In a column it is min-height: 0.',
    'A higher flex-shrink does not help below the smallest size.',
  ],
  experiment: 'minimum-size',
  keywords: [
    'min-width 0',
    'will not shrink',
    'overflow',
    'ellipsis',
    'truncate',
    'long text',
    'pushed out',
    'automatic minimum size',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
