import { rule } from './css'
import type { Lesson } from './schema'

const blue = 'background-color: #dfe6f0'
const start = rule('.card', `width: 280px; padding: 20px; ${blue}`)
const noted = `.card {
  width: 280px;
  /* padding: 20px; */
  ${blue};
}`

export const rulesAndDeclarations: Lesson = {
  module: 'fundamentals',
  slug: 'rules-and-declarations',
  title: 'Rules and declarations',
  code: false,
  tier: 'full',
  facts: [],
  language: 'kept',
  summary:
    'A rule says which elements it is about, and then lists what should change. Each line in it is a declaration: a property, a colon, a value and a semicolon.',
  why: 'HTML says what is on a page, and CSS says how it looks. Keeping the two apart means that one rule can style a hundred elements, and that you change all of them in one place. The selector before the braces finds the elements. The declarations between the braces apply to every one it finds.',
  predict: {
    text: 'The rule now sets the padding twice: first to 20px, and one line below to 8px. What happens to the padding on the left?',
    css: rule('.card', `width: 280px; padding: 20px; padding: 8px; ${blue}`),
    what: 'padding-left',
    why: 'Both lines are correct, but a card can have only one padding on each side. Within a rule the later line counts, so 8px replaces 20px.',
  },
  tries: [
    {
      title: 'Switch a line off',
      text: 'The padding now stands between /* and */. That makes it a comment: a note for people, which the browser skips.',
      css: noted,
    },
    {
      title: 'Write a second rule',
      text: 'Two rules can be about the same element. The card takes the padding from the first and the width from the second.',
      css: `${rule('.card', `padding: 20px; ${blue}`)}\n\n${rule('.card', 'width: 200px')}`,
    },
    {
      title: 'Style two elements at once',
      text: 'The comma in the second rule means “and also”. It is about the heading in the card and about the link.',
      css: `${start}\n\n${rule('.card h2,\n.card a', 'font-size: 24px')}`,
    },
  ],
  visual:
    'The list below shows every rule with its selector and its declarations. A line that is a comment is not in it.',
  examples: [
    {
      experiment: 'one-rule-for-three-buttons',
      note: 'Each button has the same class, so one rule changes all three.',
    },
  ],
  related: [
    {
      id: 'lesson:fundamentals/when-css-is-not-understood',
      note: 'What the browser does with a line that is not written correctly.',
    },
    { id: 'lesson:box-model/padding', note: 'The property that the rule on this page changes.' },
    { id: 'at-rule:media', note: 'A block around rules that apply only under a condition.' },
  ],
  mistakes: [
    {
      title: 'An equals sign instead of the colon',
      text: 'HTML writes class="card", but CSS writes width: 280px. With an equals sign the line is not a declaration, and the browser skips it.',
      css: `.card {\n  width = 280px;\n  padding: 20px;\n  ${blue};\n}`,
    },
    {
      title: 'The dot is missing',
      text: 'A dot before the name means a class. Without it, the second rule looks for an element called card. There is none, so the rule is correct and changes nothing.',
      css: `${start}\n\n${rule('card', 'padding: 40px')}`,
    },
    {
      title: 'A comment inside a comment',
      text: 'The first */ ends the comment, whatever came before it. The second one is then left over, and it spoils the line after it: here the background.',
      css: `.card {\n  /* width: 280px; /* as before */\n  padding: 20px; */\n  ${blue};\n}`,
    },
  ],
  comparison: {
    text: 'Both rules contain the same three declarations. In B the padding is inside a comment.',
    a: start,
    b: noted,
  },
  advanced: [
    {
      title: 'Capital letters',
      text: 'Properties, units and words such as AUTO can have capitals. The names of classes cannot be changed like that: .Card and .card are two different classes, so the second rule finds nothing.',
      css: `.card {\n  WIDTH: 200PX;\n  padding: 20px;\n  ${blue};\n}\n\n${rule('.Card', 'padding: 40px')}`,
    },
    {
      title: 'Rules that start with @',
      text: 'An at-rule tells the browser something about other rules. This one uses the rule inside it only while the page is at least 400px wide.',
      css: `${start}\n\n@media (min-width: 400px) {\n  .card {\n    padding: 40px;\n  }\n}`,
    },
    {
      title: 'A rule inside a rule',
      text: 'The inner rule is about headings inside the card. It means the same as a rule for .card h2 below it.',
      css: `.card {\n  width: 280px;\n  padding: 20px;\n  ${blue};\n\n  h2 {\n    font-size: 28px;\n  }\n}`,
    },
  ],
  practice: {
    task: 'Somebody tried things out and left the rule untidy. The card should have 240px of room for its content and 16px of padding on every side.',
    css: `.card {\n  /* width: 240px; */\n  padding: 16px;\n  padding: 32px;\n  ${blue};\n}`,
    goals: [
      { what: 'content-width', is: 'exactly', value: 240 },
      { what: 'padding', is: 'exactly', value: 16 },
    ],
    hint: 'One line is switched off, and one is replaced by the line below it. You can correct the code, or set both values with the controls.',
  },
  remember: [
    'A selector picks elements, and the declarations in braces apply to all of them.',
    'Within a rule, the later of two lines for the same property counts.',
    'The browser skips everything between /* and */.',
  ],
  experiment: 'rule-parts',
  keywords: ['syntax', 'selector', 'property', 'value', 'comment', 'braces', 'colon', 'semicolon'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
