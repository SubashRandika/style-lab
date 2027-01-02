import type { Lesson } from './schema'

const card = (...lines: string[]) => `.card {\n${lines.map((line) => `  ${line}\n`).join('')}}`
const rest = ['padding: 20px 20px 20px 20px;', 'background-color: #DFE6F0;']

export const cssom: Lesson = {
  module: 'fundamentals',
  slug: 'the-copy-in-the-browser',
  title: 'The browser’s own copy of your CSS',
  code: false,
  tier: 'compact',
  facts: [],
  language: 'kept',
  summary:
    'The browser turns your text into a list of rules, and works with that list only. Developer tools and scripts read the list, not your file.',
  why: 'Searching through text would be slow, so the browser reads it once and builds objects from it: style sheets, in them rules, and in those declarations. This is called the CSSOM, the CSS Object Model. Each value is stored in one fixed way of writing. So what you get back can look different from what you wrote, and it means the same.',
  tries: [
    {
      title: 'A short colour',
      text: '#abc is short for #aabbcc. The browser stores every colour like this as rgb() with three numbers.',
      css: card('WIDTH: 15em;', 'background-color: #abc;'),
    },
    {
      title: 'A zero without a unit',
      text: '0 is a length here, so the browser adds the unit.',
      css: card('WIDTH: 15em;', 'padding: 0;', rest[1]!),
    },
    {
      title: 'A comment and a typing mistake',
      text: 'The comment and the line with the mistake are in your file only. The browser has no record of them.',
      css: card('WIDTH: 15em; /* as wide as 15 letters are high */', 'paddin: 20px;', rest[1]!),
    },
  ],
  visual:
    'Compare the two sides of the list below. The capitals are gone, four equal sides became one, and the colour has another form.',
  explained: [
    {
      title: 'Reading and changing the copy',
      text: 'A script can go through the style sheets of a page and their rules. The change shows at once, and your file stays as it is.',
      code: "const rule = document.styleSheets[0].cssRules[0]\n\nrule.style.width // '15em'\nrule.style.width = '300px'",
      in: 'js',
    },
    {
      title: 'Changing one element',
      text: 'This writes into the style attribute of the element. So it beats normal rules, as if it stood in the HTML.',
      code: "const card = document.querySelector('.card')\n\ncard.style.padding = '8px'",
      in: 'js',
    },
  ],
  examples: [
    {
      experiment: 'notice-without-a-unit',
      note: 'A height is in the code and not in the copy, because its unit is missing. A script would find no height there.',
    },
  ],
  related: [
    {
      id: 'lesson:fundamentals/when-css-is-not-understood',
      note: 'What never gets into the copy.',
    },
    {
      id: 'lesson:fundamentals/from-the-code-to-the-screen',
      note: 'What happens to a value after that.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting a change in the developer tools to last',
      text: 'The tools change the copy. When you load the page again, the browser reads your file again, and the change is gone. Write it into the file.',
    },
    {
      title: 'Comparing a value with the text you wrote',
      text: 'A script that looks for #DFE6F0 does not find it, because the browser answers rgb(223, 230, 240).',
      css: card('WIDTH: 15em;', ...rest),
    },
  ],
  remember: [
    'The browser works with its own copy of your CSS, not with the text.',
    'A value can be written differently there and mean the same.',
    'Comments and skipped lines are not in it.',
  ],
  experiment: 'the-copy',
  keywords: ['cssom', 'object model', 'stylesheets', 'javascript', 'devtools', 'developer tools'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
