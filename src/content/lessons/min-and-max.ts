import { rule } from './css'
import type { Lesson } from './schema'

const story = (declarations: string) =>
  rule('.story', `${declarations}; padding: 16px; background-color: #dfe6f0`)

export const minAndMax: Lesson = {
  module: 'box-model',
  slug: 'min-and-max',
  title: 'Minimum and maximum sizes',
  code: false,
  tier: 'full',
  facts: ['property:max-width', 'property:min-width', 'property:max-height', 'property:min-height'],
  summary: 'Let a size change freely, but only between two limits.',
  why: 'A box has to work on a phone and on a wide screen, with two words in it and with two hundred. One fixed size is wrong for some of them. With limits you say only what must never happen, such as lines too long to read. The browser works out the normal size first, then applies the maximum, and the minimum last.',
  predict: {
    text: 'min-width becomes 400px, and max-width stays 360px. What happens to the width?',
    css: story('width: 90%; min-width: 400px; max-width: 360px'),
    what: 'width',
    why: 'The two limits contradict each other, and then the minimum wins. The article is now wider than its own maximum.',
  },
  visual:
    'Drag the width from 10 to 100%. The article follows until it reaches one of its limits, and stays there.',
  examples: [
    {
      experiment: 'centred-column',
      note: 'max-width keeps lines short enough to read. On a phone, the column simply follows the screen.',
    },
    {
      experiment: 'notice-height',
      note: 'min-height leaves room for a longer text, where a fixed height does not.',
    },
  ],
  related: [
    { id: 'property:width', note: 'The size you would like. The limits come after it.' },
    { id: 'property:height', note: 'Often better left away in favour of min-height.' },
    {
      id: 'property:box-sizing',
      note: 'Limits measure the same thing as width does: the content, or the whole box.',
    },
    {
      id: 'lesson:box-model/intrinsic-sizes',
      note: 'min-content and max-content work as limits, too.',
    },
    { id: 'property:overflow', note: 'Decides what happens to content beyond a maximum height.' },
  ],
  mistakes: [
    {
      title: 'A maximum beside a fixed width of the same size',
      text: 'The width is never larger than the maximum, so the maximum has nothing to do. The article is still too wide for a smaller screen. Leave the width away.',
      css: story('width: 900px; max-width: 900px'),
    },
    {
      title: 'Expecting max-height to cut the text off',
      text: 'It limits the box and not the text, which sticks out below. overflow decides whether it is hidden or can be scrolled.',
      css: story('width: 280px; max-height: 60px'),
    },
  ],
  comparison: {
    text: 'A asks for 900px. B asks for at most 900px. On a page with less room than that, only B gives way.',
    a: story('width: 900px'),
    b: story('max-width: 900px'),
  },
  advanced: [
    {
      title: 'All three in one line',
      text: 'clamp() takes the minimum, the size you would like and the maximum. This article behaves like the one at the start.',
      css: story('width: clamp(200px, 90%, 360px)'),
    },
    {
      title: 'A height that can only grow',
      text: 'With min-height: 240px, a short text still gets a tall box, and a long one makes it taller.',
      css: story('width: 280px; min-height: 240px'),
    },
  ],
  practice: {
    task: 'The article may be at most 320px wide on screen and must be at least 240px tall. All of its text has to fit, also when it gets longer.',
    css: story('width: 500px; height: 60px'),
    goals: [
      { what: 'width', is: 'at-most', value: 320 },
      { what: 'height', is: 'at-least', value: 240 },
      { what: 'overflow', is: 'exactly', value: 0 },
    ],
    hint: 'Use a limit for each: a maximum for the width and a minimum for the height. The fixed height has to go, and padding counts too.',
  },
  remember: [
    'Use max-width for columns and min-height for anything with text in it.',
    'If the two limits disagree, the minimum wins.',
    'Limits follow box-sizing, like width and height.',
  ],
  experiment: 'min-and-max',
  keywords: [
    'limit',
    'clamp',
    'responsive',
    'readable line length',
    'min-width',
    'max-width',
    'min-height',
    'max-height',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
