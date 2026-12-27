import { rule } from './css'
import type { Lesson } from './schema'

export const marginTrim: Lesson = {
  module: 'box-model',
  slug: 'margin-trim',
  title: 'margin-trim',
  code: true,
  tier: 'compact',
  facts: ['property:margin-trim'],
  summary:
    'Takes away the margins of the first and last child where they meet the padding of their box.',
  why: 'Headings and paragraphs bring margins of their own. In a box with padding those come on top, so there is more space above and below the text than beside it. margin-trim: block takes off the two outer margins and leaves the ones between the children alone.',
  visual:
    'Turn on X-Ray and compare the space above the heading with the space beside it. In a browser that has margin-trim, the value block makes them equal.',
  examples: [
    {
      experiment: 'escaping-margin',
      note: 'The same box without padding. Now those margins leave it altogether.',
    },
  ],
  related: [
    { id: 'property:margin', note: 'What the children set, and what is taken off.' },
    {
      id: 'lesson:box-model/margin-collapsing',
      note: 'Why the same margins disappear when the box has no padding.',
    },
    { id: 'property:padding', note: 'The space that should be the same on every side.' },
  ],
  mistakes: [
    {
      title: 'Relying on it in every browser',
      text: 'Where it is missing, the extra space stays. If that matters, take the margins off yourself. This works everywhere.',
      css: `${rule('.tip', 'padding: 16px; background-color: #dfe6f0')}\n\n${rule('.tip > :first-child', 'margin-top: 0')}\n\n${rule('.tip > :last-child', 'margin-bottom: 0')}`,
    },
  ],
  experiment: 'margin-trim',
  keywords: ['last-child', 'extra space', 'uneven padding', 'margin at the end'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
