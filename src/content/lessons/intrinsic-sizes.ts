import { rule } from './css'
import type { Lesson } from './schema'

const notice = (declarations: string) =>
  rule('.notice', `${declarations}; padding: 12px; background-color: #dfe6f0`)

export const intrinsicSizes: Lesson = {
  module: 'box-model',
  slug: 'intrinsic-sizes',
  title: 'Sizes that come from the content',
  code: false,
  tier: 'full',
  facts: [],
  summary: 'min-content, max-content and fit-content make a box as wide as what is in it.',
  why: 'The browser can lay out a text in two extreme ways. If it breaks the line wherever it can, the box is as wide as the longest word: min-content. If it never breaks the line, the box is as wide as the whole text: max-content. fit-content is the useful one in between. It is max-content as long as there is room, and wraps when there is not.',
  predict: {
    text: 'The width goes from fit-content to min-content. What happens to the height?',
    css: notice('width: min-content'),
    what: 'height',
    why: 'The notice is now only as wide as its longest word. Most words get a line of their own, so it becomes much taller.',
  },
  visual:
    'Choose the three keywords one after the other and compare the width with what the parent offers. max-content goes past the edge of the page if the text is long enough, and fit-content stops there.',
  examples: [
    {
      experiment: 'status-label',
      note: 'A coloured label should be as wide as its word. A normal block would fill the row.',
    },
    {
      experiment: 'easy-button',
      note: 'Buttons do this by themselves. With width: auto they are as wide as their label.',
    },
  ],
  related: [
    { id: 'property:width', note: 'The property that usually takes these keywords.' },
    { id: 'property:max-width', note: 'Takes them as well, and so do the other limits.' },
    {
      id: 'property:margin',
      note: 'Auto margins centre a box with fit-content, because it leaves space over.',
    },
    {
      id: 'property:display',
      note: 'inline-block, floats and buttons fit their content with width: auto.',
    },
    { id: 'property:interpolate-size', note: 'Lets a transition move to one of these sizes.' },
  ],
  mistakes: [
    {
      title: 'Using max-content for a text of any length',
      text: 'It never breaks a line, so a long text leaves the page. fit-content looks the same for a short text and wraps a long one.',
      css: notice('width: max-content'),
    },
    {
      title: 'Using inline-block only to make a box smaller',
      text: 'It does fit its content, but it now sits in a line of text. Auto margins no longer centre it.',
      css: notice('display: inline-block; max-width: 200px; margin: 0 auto'),
    },
  ],
  comparison: {
    text: 'The same words. A is as narrow as the longest word allows, B is as wide as the text without a line break.',
    a: notice('width: min-content'),
    b: notice('width: max-content'),
  },
  advanced: [
    {
      title: 'As a limit',
      text: 'The notice asks for 20px, but min-width: min-content stops it at its longest word. Nothing sticks out.',
      css: notice('width: 20px; min-width: min-content'),
    },
    {
      title: 'Heights already work like this',
      text: 'A height of auto comes from the content, so the three keywords give this box the same height as auto.',
      css: notice('width: 280px; height: min-content'),
    },
  ],
  practice: {
    task: 'This notice moves into a narrow column. Make it as narrow as it can be without a word sticking out: at most 110px on screen.',
    css: notice('width: 30px'),
    goals: [
      { what: 'width', is: 'at-most', value: 110 },
      { what: 'overflow', is: 'exactly', value: 0 },
    ],
    hint: 'You do not have to know how long the longest word is. One of the keywords does.',
  },
  remember: [
    'min-content: as wide as the longest word.',
    'max-content: as wide as the text without a line break.',
    'fit-content: like max-content, but never wider than the parent offers.',
  ],
  experiment: 'intrinsic-sizes',
  keywords: [
    'min-content',
    'max-content',
    'fit-content',
    'intrinsic',
    'shrink to fit',
    'as wide as text',
    'content size',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
