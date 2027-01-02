import { rule } from './css'
import type { Lesson } from './schema'

const list = (...more: string[]) =>
  rule('.checks', ['background-color: #dfe6f0', ...more].join('; '))

export const browserStyles: Lesson = {
  module: 'fundamentals',
  slug: 'styles-from-the-browser',
  title: 'Styles the browser brings along',
  code: false,
  tier: 'full',
  facts: [],
  summary:
    'Headings are large and lists stand further in before you write any CSS. Those styles come from the browser, and every rule of yours can replace them.',
  why: 'A page without CSS still has to be readable. So every browser has a style sheet of its own, with spaces around paragraphs, large headings, dots for lists and blue links. It is the weakest of all: any normal declaration of yours wins against it, whatever its selector is.',
  predict: {
    text: 'The rule for the list only sets a colour. Now it also says padding: 0. Nobody has ever given this list a padding. What happens to the padding on the left?',
    css: list('padding: 0'),
    what: 'padding-left',
    why: 'The browser had given the list 40px on the left, as room for the dots. Your 0 replaces them, and the dots now hang outside the coloured area.',
  },
  tries: [
    {
      title: 'Take the margin away',
      text: 'The space above and below the list was a margin from the browser. What is left above and below belongs to the heading and the paragraph.',
      css: list('margin: 0'),
    },
    {
      title: 'Take the dots away',
      text: 'The dots are gone, and the 40px that were made for them are still there.',
      css: list('list-style: none'),
    },
    {
      title: 'Take all of it away',
      text: 'No dots, no margin and no padding: the list is now a plain box.',
      css: list('margin: 0', 'padding: 0', 'list-style: none'),
    },
  ],
  visual:
    'The X-Ray draws a margin above and below the list and a padding on its left. Your rule sets none of them.',
  examples: [
    {
      experiment: 'button-with-its-own-font',
      note: 'The text of the page has 20px, and the button next to it does not follow. Browsers give buttons a font of their own.',
    },
  ],
  related: [
    {
      id: 'lesson:fundamentals/resets-and-normalising',
      note: 'How to replace these styles for a whole page at once.',
    },
    {
      id: 'lesson:box-model/margin-collapsing',
      note: 'Why the margins of a heading and a list share one space.',
    },
    { id: 'property:list-style', note: 'Chooses the marks of a list, or removes them.' },
  ],
  mistakes: [
    {
      title: 'Looking for a space in your own code',
      text: 'When there is a space that none of your rules explains, it often comes from the browser. The developer tools list those styles as “user agent stylesheet”. Set the property yourself, and your value wins.',
    },
    {
      title: 'Choosing a heading by its size',
      text: 'h3 is not “a smaller h2”. People who listen to a page use the levels to find their way. Choose the level by what it means, and then set the size you want, as here.',
      css: `${list()}\n\n${rule('h2', 'font-size: 16px')}`,
    },
    {
      title: 'Expecting the same in every browser',
      text: 'Lists and headings look nearly the same everywhere. Form fields, such as a list to choose from or a date, do not. Look at them in more than one browser.',
    },
  ],
  comparison: {
    text: 'The same list. A has the margin and the padding of the browser. In B the rule sets both to 0.',
    a: list(),
    b: list('margin: 0', 'padding: 0'),
  },
  advanced: [
    {
      title: 'revert brings them back',
      text: 'The first line takes the padding away, and the second goes back to what the browser would do. The list has its 40px again.',
      css: list('padding: 0', 'padding: revert'),
    },
    {
      title: 'initial is something else',
      text: 'Every property has a starting value that is the same for all elements. For padding that is 0, so initial does not bring back the 40px of a list.',
      css: list('padding: initial'),
    },
    {
      title: 'The person in front of the screen has a say',
      text: 'The size of normal text is a setting of the browser, usually 16px. Somebody who needs larger letters can raise it, and sizes in rem and em follow. Sizes in px do not.',
    },
  ],
  practice: {
    task: 'This list should look like plain lines of text, with no dots and without the space that the browser adds around and inside it. The dots are gone already.',
    css: list('list-style: none'),
    goals: [
      { what: 'padding', is: 'exactly', value: 0 },
      { what: 'margin', is: 'exactly', value: 0 },
    ],
    hint: 'The space on the left is padding. The space above and below is margin. Set both to 0.',
  },
  remember: [
    'Every browser has a style sheet of its own, and any normal rule of yours beats it.',
    'A space that you did not write often comes from there.',
    'revert goes back to the style of the browser.',
  ],
  experiment: 'list-from-the-browser',
  keywords: [
    'default styles',
    'user agent stylesheet',
    'bullets',
    'dots',
    'list indent',
    'space I did not set',
    'revert',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
