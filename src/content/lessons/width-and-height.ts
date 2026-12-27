import { rule } from './css'
import type { Lesson } from './schema'

const card = (declarations: string) => rule('.card', `${declarations}; background-color: #dfe6f0`)

export const widthAndHeight: Lesson = {
  module: 'box-model',
  slug: 'width-and-height',
  title: 'Width and height',
  code: false,
  tier: 'full',
  facts: ['property:width', 'property:height'],
  summary:
    'Set the size of a box yourself, or leave it to the browser: as wide as the parent allows, and as tall as the content needs.',
  why: 'A page has a fixed width, the one of the window, but no fixed end. So the browser starts with the width: a block takes what its parent offers. Then it wraps the text and adds up the lines, and that gives the height. A width you set yourself is usually safe, because text wraps. A height is not, because text cannot become shorter.',
  predict: {
    text: 'The width goes from 280px to 160px. What happens to the height?',
    css: card('width: 160px; padding: 20px'),
    what: 'height',
    why: 'The same words need more lines in a narrower box. No height is set, so the card grows until all of them fit.',
  },
  visual:
    'Drag the width and watch the lines wrap: a narrower card becomes a taller one. Then set a height of 60px. The card obeys, and the text sticks out below it.',
  examples: [
    {
      experiment: 'notice-height',
      note: 'A notice with a fixed height got a longer text than it was designed for.',
    },
    {
      experiment: 'centred-column',
      note: 'A page column has a limited width and no height at all.',
    },
  ],
  related: [
    {
      id: 'property:box-sizing',
      note: 'Decides whether the size you set includes padding and border.',
    },
    { id: 'property:max-width', note: 'Limits a width without fixing it.' },
    { id: 'property:min-height', note: 'Gives a box a height that can still grow.' },
    {
      id: 'property:display',
      note: 'Decides whether they count at all. On an inline element they do nothing.',
    },
    { id: 'property:overflow', note: 'Decides what happens to content that does not fit.' },
  ],
  mistakes: [
    {
      title: 'Fixing the height of something with text in it',
      text: 'The text becomes longer in another language, in a larger font or on a narrow screen. A fixed height does not follow, so the text sticks out. Leave the height to the browser, or set only a minimum.',
      css: card('width: 200px; height: 60px; padding: 20px'),
    },
    {
      title: 'Setting a width on a link in a sentence',
      text: 'Links are inline: as wide as their text, whatever you ask for. With display: inline-block they take a width and still stay in the line.',
    },
  ],
  comparison: {
    text: 'The same text, and no height in either card. A takes the width that the page offers, B is 200px wide.',
    a: card('width: auto; padding: 20px'),
    b: card('width: 200px; padding: 20px'),
  },
  advanced: [
    {
      title: 'auto is not the same as 100%',
      text: 'With auto, the browser takes margin, border and padding off first, so the card always fits. With 100% the content alone gets the whole width, and the rest comes on top.',
      css: card('width: 100%; padding: 20px; margin: 0 20px'),
    },
    {
      title: 'A word that is wider than its box',
      text: 'Text wraps between words, not inside them. When a single word needs more than the width, it sticks out.',
      css: card('width: 30px; padding: 20px'),
    },
  ],
  practice: {
    task: 'The card should be exactly 260px wide on screen and show all of its text. Nothing may stick out.',
    css: card('width: 260px; height: 60px; padding: 20px'),
    goals: [
      { what: 'width', is: 'exactly', value: 260 },
      { what: 'overflow', is: 'exactly', value: 0 },
    ],
    hint: 'Two things are wrong. The padding comes on top of the width, and the height does not follow the text.',
  },
  remember: [
    'Without a width, a block takes all the space its parent offers.',
    'Without a height, a box is as tall as its content.',
    'Be careful with a fixed height: text does not shrink to fit.',
  ],
  experiment: 'width',
  keywords: ['size', 'auto', '100%', 'dimensions', 'too tall', 'too wide', 'text sticks out'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
