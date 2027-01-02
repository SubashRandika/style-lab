import { rule } from './css'
import type { Lesson } from './schema'

const card = rule('.card', 'padding: 16px')
/** The card, and one rule that colours what its selector picks. */
const pick = (selector: string, color = '#ffe08a') =>
  `${card}\n\n${rule(selector, `background-color: ${color}`)}`

export const descendantAndChild: Lesson = {
  module: 'selectors',
  slug: 'inside-and-directly-inside',
  title: 'Inside, and directly inside',
  code: false,
  tier: 'full',
  facts: ['selector:descendant', 'selector:child'],
  language: 'matches',
  summary:
    'A space between two selectors means “anywhere inside”. A > between them means “directly inside”.',
  why: 'Elements stand inside each other, like boxes in boxes. With only the name of an element, a rule reaches every one on the page. So a selector can also say where the element has to be. A space asks for any box around it, however far out. A > asks for the box right around it, and nothing in between.',
  predict: {
    text: 'The rule .card p colours the sentences in the card. Now a > goes between the two names, so the selector says .card > p. How many elements does it pick?',
    css: pick('.card > p'),
    what: 'picked',
    why: 'Two of the sentences stand in a note, and the note stands in the card. They are inside the card, but not directly inside it. So .card > p leaves them out.',
  },
  visual:
    'The list below has every element of the page. Each step to the right means one box further inside: the two sentences in the note stand one step further right than the others. The marked ones are those that the browser picked.',
  examples: [
    {
      experiment: 'menu-inside-a-menu',
      note: 'Only the main entries get a line. The small menu inside has entries too, and > leaves them alone.',
    },
    {
      experiment: 'article-with-an-offer',
      note: 'The sentences of the article get larger. The offer in the middle of it keeps its own size.',
    },
  ],
  related: [
    {
      id: 'lesson:fundamentals/rules-and-declarations',
      note: 'What a selector is, and how a rule is written.',
    },
    {
      id: 'selector:next-sibling',
      note: 'Picks by what stands beside an element, not around it.',
    },
    {
      id: 'selector:has',
      note: 'Looks the other way: it picks an element by what is inside it.',
    },
  ],
  mistakes: [
    {
      title: 'The space is missing',
      text: 'Without the space, .card.note asks for one element with both classes. There is none here: the note is inside the card. With a space the selector picks the note.',
      css: pick('.card.note'),
    },
    {
      title: 'The names are the wrong way round',
      text: 'The element that gets the styles stands last. This selector asks for a card inside a note, and here the note is inside the card.',
      css: pick('.note .card'),
    },
    {
      title: 'Writing down every step on the way',
      text: 'This picks the two sentences in the note. But it needs exactly this HTML: one more box around them, and it picks nothing. The short .note p does the same today and still works then.',
      css: pick('.card > .note > p'),
    },
  ],
  comparison: {
    text: 'The same card twice. A has a space between the names, and B has a >.',
    a: pick('.card p'),
    b: pick('.card > p'),
  },
  advanced: [
    {
      title: 'Exactly one box in between',
      text: 'The * stands for any element. So .card > * > p picks the sentences that are two steps inside the card, whatever the box around them is called.',
      css: pick('.card > * > p'),
    },
    {
      title: 'A > does not make a selector stronger',
      text: 'Both rules set the same colour property, and the first one has the >. Still the second wins everywhere, because both are equally strong and it comes later.',
      css: `${pick('.card > p', '#bfe3c6')}\n\n${rule('.card p', 'background-color: #ffe08a')}`,
    },
  ],
  practice: {
    task: 'The shop wants the colour on the two sentences in the note, and on nothing else. Now it is on the sentences around the note. Change the selector, with the buttons below the preview or in the code.',
    css: pick('.card > p'),
    goals: [
      { what: 'wanted', is: 'exactly', value: 2, of: ['0.2.0', '0.2.1'] },
      { what: 'unwanted', is: 'exactly', value: 0, of: ['0.2.0', '0.2.1'] },
    ],
    hint: 'The box around the two sentences has the class note. Ask for sentences inside that box.',
  },
  remember: [
    'A space means inside, at any depth.',
    'A > means directly inside, one step and no more.',
    'The last name in the selector is the element that gets the styles.',
  ],
  experiment: 'sentences-in-a-card',
  keywords: ['descendant', 'child', 'combinator', 'nested', 'parent', 'greater than', 'space'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
