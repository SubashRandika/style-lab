import type { Lesson } from './schema'

/** Written out line by line, because here the semicolons are what matters. */
const card = (...lines: string[]) =>
  `.card {\n${[...lines, 'background-color: #dfe6f0;'].map((line) => `  ${line}\n`).join('')}}`
const right = card('width: 240px;', 'padding: 20px;')

export const invalidCss: Lesson = {
  module: 'fundamentals',
  slug: 'when-css-is-not-understood',
  title: 'When the browser does not understand you',
  code: false,
  tier: 'full',
  facts: [],
  language: 'kept',
  summary:
    'The browser skips what it cannot read and carries on with the next line. It shows no error on the page.',
  why: 'CSS keeps growing, and an old browser has to cope with pages that use newer CSS. So the rule is: skip what you do not know, and use the rest. The same happens to a typing mistake. Nothing breaks, but the page does not tell you that a line is missing.',
  predict: {
    text: 'Two letters of width change places, so the line says widht: 240px. Padding and colour stay as they are. What happens to the width on screen?',
    css: card('widht: 240px;', 'padding: 20px;'),
    what: 'width',
    why: 'No property is called widht, so the browser skips that line. Without a width, the card fills the whole row, as if the line had never been written.',
  },
  tries: [
    {
      title: 'A letter is missing',
      text: 'The property is called paddin. Only this line is lost, and the width stays.',
      css: card('width: 240px;', 'paddin: 20px;'),
    },
    {
      title: 'The unit is missing',
      text: 'The width is 240 and not 240px. The browser does not guess which unit you meant.',
      css: card('width: 240;', 'padding: 20px;'),
    },
    {
      title: 'The semicolon is missing',
      text: 'The first line never ends, so the browser reads two lines as one value. Both are lost.',
      css: card('width: 240px', 'padding: 20px;'),
    },
  ],
  visual:
    'The list below shows each line as you wrote it and as the browser stored it, or why it was skipped.',
  examples: [
    {
      experiment: 'button-without-padding',
      note: 'Padding and round corners are both in the code, and the button has neither. One character is missing.',
    },
    {
      experiment: 'notice-without-a-unit',
      note: 'The notice should be at least 200px tall. Its number has no unit, so it is only as tall as its text.',
    },
  ],
  related: [
    {
      id: 'at-rule:supports',
      note: 'Asks the browser whether it understands a declaration, and uses a group of rules only if it does.',
    },
    {
      id: 'lesson:box-model/width-and-height',
      note: 'Which values a width can have, and what happens when it has none.',
    },
  ],
  mistakes: [
    {
      title: 'A space before the unit',
      text: '240 px looks tidy, but a number and its unit are one word. With a space between them the browser skips the line.',
      css: card('width: 240 px;', 'padding: 20px;'),
    },
    {
      title: 'A note after two slashes',
      text: 'In CSS only /* and */ mark a note. Two slashes do not, so the browser reads on to the next semicolon and skips the padding together with the note.',
      css: card('width: 240px;', '// room around the text', 'padding: 20px;'),
    },
    {
      title: 'Looking for the mistake in the line that does nothing',
      text: 'When a semicolon is missing, the line after it stops working too, although it is correct. Look at the end of the line above it.',
    },
  ],
  comparison: {
    text: 'The code of both cards is the same, except for one semicolon after the width.',
    a: card('width: 240px', 'padding: 20px;'),
    b: right,
  },
  advanced: [
    {
      title: 'Two lines for old and new browsers',
      text: 'Because a browser skips what it does not know, you can write a safe value first and a newer one below it. A browser that knows the second uses it. Any other keeps the first. Here 15new stands for a value that no browser knows yet.',
      css: card('width: 240px;', 'width: 15new;', 'padding: 20px;'),
    },
    {
      title: 'One wrong selector takes its whole rule with it',
      text: 'The second rule is for the heading and the link. Its second selector ends in :hovver, which does not exist, so the heading does not get its size either. Write such selectors as rules of their own.',
      css: `${right}

.card h2,
.card a:hovver {
  font-size: 32px;
}`,
    },
    {
      title: 'A brace that is not closed',
      text: 'Without the closing brace, the browser takes the rules that follow as a part of this one. They then apply only inside its element, or not at all. If everything after a certain place stops working, look for a missing brace there.',
    },
  ],
  practice: {
    task: 'The card should have 240px of room for its content and 20px of padding on every side. The code seems to say so, but the page does not show it. Find out what the browser skipped, and make it work.',
    css: card('widht: 240px;', 'padding: 20 px;'),
    goals: [
      { what: 'content-width', is: 'exactly', value: 240 },
      { what: 'padding', is: 'exactly', value: 20 },
    ],
    hint: 'Look at the list of what the browser kept. Two lines were skipped. You can correct them in the code, or set both values with the controls.',
  },
  remember: [
    'The browser skips what it does not understand and uses the rest.',
    'A wrong property or value costs one line. A missing semicolon costs the next line as well.',
    'A wrong selector costs the whole rule.',
  ],
  experiment: 'invalid-css',
  keywords: ['syntax', 'error', 'typo', 'invalid', 'semicolon', 'ignored', 'parsing', 'fallback'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
