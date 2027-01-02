import { rule } from './css'
import type { Lesson } from './schema'

const list = rule('.checks', 'padding: 0 0 0 24px; background-color: #dfe6f0')
const reset = (selector = '*') => rule(selector, 'margin: 0; padding: 0')
const spaces = `${rule('h2', 'margin-bottom: 8px')}\n\n${rule('.story p', 'margin-top: 16px')}`
const then = (...rules: string[]) => [list, ...rules].join('\n\n')

export const resets: Lesson = {
  module: 'fundamentals',
  slug: 'resets-and-normalising',
  title: 'Resets and normalising',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'A reset takes the styles of the browser away from every element, so that you start from nothing. Normalising keeps them, and only corrects where browsers differ.',
  why: 'Margins that nobody asked for get in the way of a design, and for a long time every browser had other ones. A few rules at the start of a style sheet put an end to that: from there on, each space on the page is one that you wrote. Their selectors are as weak as possible, so that every other rule of yours still wins.',
  predict: {
    text: 'Below the rule for the list, a reset sets margin and padding to 0 for every element. The star means “all of them”. The list asks for 24px of padding on the left. What happens to that padding?',
    css: then(reset()),
    what: 'padding-left',
    why: 'The reset comes later, but the star is the weakest selector there is. The class of the list is more exact, so its 24px stay. The margins of the list are gone, because no rule of yours sets those.',
  },
  tries: [
    {
      title: 'Reset the space',
      text: 'Every margin is 0 now, so the heading, the list and the paragraph touch each other.',
      css: then(reset()),
    },
    {
      title: 'Reset the heading too',
      text: 'The heading looks like ordinary text. It is still a heading in the HTML, and you decide how it looks.',
      css: then(reset(), rule('h2', 'font: inherit')),
    },
    {
      title: 'Keep the styles and choose the numbers',
      text: 'Nothing is taken away here. Each element gets the one value that it should have in every browser.',
      css: then(rule('h2', 'margin: 20px 0; font-size: 24px'), rule('.story p', 'margin: 16px 0')),
    },
  ],
  visual:
    'Watch the margins above and below the list in the X-Ray. With a reset they are gone, and the padding of the list stays.',
  examples: [
    {
      experiment: 'button-that-follows-the-page',
      note: 'font: inherit is a part of many resets. The button uses the letters of the page and no longer its own.',
    },
  ],
  related: [
    {
      id: 'lesson:fundamentals/styles-from-the-browser',
      note: 'The styles that a reset takes away.',
    },
    {
      id: 'lesson:box-model/box-sizing',
      note: 'Many resets also set border-box for every element.',
    },
    { id: 'property:all', note: 'Resets every property of one element.' },
    { id: 'at-rule:layer', note: 'Keeps a reset weaker than all other rules.' },
  ],
  mistakes: [
    {
      title: 'Stopping after the reset',
      text: 'Without any space, nobody sees what belongs together. A reset is only the start: you now have to write the spaces that the page needs.',
      css: then(reset()),
    },
    {
      title: 'A reset with a selector that is too strong',
      text: '.story * contains a class, so it is as exact as the rule for the list. It also comes later, and now it takes the 24px away.',
      css: then(reset('.story *')),
    },
    {
      title: 'Removing the outline of everything',
      text: 'Some old resets set outline to 0. People who use a keyboard then cannot see where they are on the page. Leave the outline alone, or replace it with another clear mark.',
    },
  ],
  comparison: {
    text: 'Both have the same reset. A stops there. B goes on and sets the spaces that this text needs.',
    a: then(reset()),
    b: then(reset(), spaces).replace('padding: 0 0 0 24px', 'padding: 8px 8px 8px 32px'),
  },
  advanced: [
    {
      title: 'A reset in a layer',
      text: 'Rules in a layer lose against all your rules outside of one, however exact their selectors are. So even the strong selector cannot take the 24px away here.',
      css: `${list}\n\n@layer reset {\n  .story * {\n    margin: 0;\n    padding: 0;\n  }\n}`,
    },
    {
      title: 'What the star leaves out',
      text: 'The star finds elements. It does not find ::before and ::after, which CSS adds itself. Resets that should reach them too name all three, separated by commas.',
    },
    {
      title: 'One element only',
      text: 'all: unset clears nearly every property of one element, for example of a button that should look like text. It also removes the outline that shows the keyboard focus, so give it a new one.',
    },
  ],
  practice: {
    task: 'After the reset, the dots hang outside the coloured area, and the list sticks to the next paragraph. Give the list 24px of padding on the left, and 16px of space before the paragraph.',
    css: `${rule('.checks', 'background-color: #dfe6f0')}\n\n${reset()}`,
    goals: [
      { what: 'padding-left', is: 'exactly', value: 24 },
      { what: 'gap', is: 'exactly', value: 16 },
    ],
    hint: 'You can leave the reset as it is. Set the padding and the margin in the rule for the list, which is stronger.',
  },
  remember: [
    'A reset removes the styles of the browser, and normalising only evens them out.',
    'The star is the weakest selector, so your other rules win wherever they stand.',
    'After a reset, you write the spaces yourself. Never take away the focus outline.',
  ],
  experiment: 'list-after-a-reset',
  keywords: [
    'reset',
    'normalize',
    'normalise',
    'star',
    'universal',
    'remove default margin',
    'base',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
