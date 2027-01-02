import { rule } from './css'
import type { Lesson } from './schema'

const notice = (more = '', width = '240px') =>
  rule('.notice', `width: ${width}; background-color: #dfe6f0${more && `; ${more}`}`)

export const whereCssLives: Lesson = {
  module: 'fundamentals',
  slug: 'where-css-lives',
  title: 'Where CSS lives',
  code: false,
  tier: 'full',
  facts: ['at-rule:import', 'at-rule:charset'],
  language: 'kept',
  summary:
    'CSS can be in a file of its own, in the page, or on a single element. All of it works together, and a declaration on the element itself comes first.',
  why: 'A file is the usual place: every page can use it, and the browser has to load it only once. A style element holds rules for one page. The style attribute holds declarations for one element, without a selector, because it is already clear which element is meant. That is also why it beats the rules: nothing can be more exact than the element itself.',
  predict: {
    text: 'In the HTML, the notice has style="padding: 24px". The rule for the notice now says padding: 4px. What happens to the padding on the left?',
    css: notice('padding: 4px'),
    what: 'padding-left',
    why: 'The style attribute sets the same property, and it beats every normal rule. The rule is correct, but it has no say about the padding.',
  },
  tries: [
    {
      title: 'Set the width',
      text: 'Only the rule sets a width, so the notice follows it.',
      css: notice('', '180px'),
    },
    {
      title: 'Set the padding',
      text: 'The style attribute sets the padding too, and it wins. The page looks as before.',
      css: notice('padding: 4px'),
    },
    {
      title: 'Set the space below',
      text: 'The styles of the page give every paragraph 16px below. This rule is about the notice only, so its 40px win. Rules from different places are weighed against each other as if they stood in one.',
      css: notice('margin-bottom: 40px'),
    },
  ],
  visual:
    'Choose “Show code” and then HTML to see the style attribute. A line that the browser kept, as in the list below, can still lose against it.',
  explained: [
    {
      title: 'A file of its own',
      text: 'The HTML of each page names the file. This is the usual way.',
      code: '<link rel="stylesheet" href="shop.css">',
      in: 'html',
    },
    {
      title: 'In the page',
      text: 'Rules for this page only. They have to be repeated in every other page that needs them.',
      code: '<style>\n  .notice {\n    padding: 16px;\n  }\n</style>',
      in: 'html',
    },
    {
      title: 'A file that loads another file',
      text: '@import has to come before the rules of its file, otherwise the browser ignores it. The browser finds the second file only after it has loaded the first, so two links in the HTML are usually faster.',
      code: '@import "buttons.css";\n\n.notice {\n  padding: 16px;\n}',
      in: 'css',
    },
    {
      title: 'How the letters of a file are stored',
      text: '@charset names the encoding. It works only as the very first thing in a file, written exactly like this. When the page and the file are both saved as UTF-8, and the page says so, you do not need it.',
      code: '@charset "utf-8";',
      in: 'css',
    },
  ],
  examples: [
    {
      experiment: 'progress-from-the-html',
      note: 'How far the repair is differs for every customer, so the width is in the HTML. How a bar looks is the same for all, so it is in the rule.',
    },
  ],
  related: [
    {
      id: 'lesson:fundamentals/rules-and-declarations',
      note: 'What a rule consists of, wherever it is.',
    },
    {
      id: 'at-rule:layer',
      note: 'Puts rules in groups, and lets you say which group is stronger.',
    },
    { id: 'at-rule:media', note: 'Can also be a condition after @import or in a link.' },
  ],
  mistakes: [
    {
      title: 'Styling everything with the attribute',
      text: 'It looks quick, but the same declarations then stand on every element, and a rule can hardly change them later. Keep it for values that only this one element has.',
    },
    {
      title: 'Writing a whole rule into the attribute',
      text: 'style=".notice { padding: 4px }" does nothing. The attribute takes declarations only, without a selector and without braces.',
    },
    {
      title: 'Changing the rule when the attribute wins',
      text: 'The padding in the rule can be anything, and the page stays the same. When a correct line does nothing, look for a style attribute in the HTML.',
      css: notice('padding: 60px'),
    },
  ],
  comparison: {
    text: 'Each version adds one declaration to the same rule. A sets the width, which nobody else sets. B sets the padding, which the style attribute sets as well.',
    a: notice('', '160px'),
    b: notice('padding: 4px'),
  },
  advanced: [
    {
      title: '!important is stronger than the attribute',
      text: 'A rule can win with !important. Use it when you cannot change the HTML, for example with a widget from somebody else. Everywhere else it makes the next change harder.',
      css: notice('padding: 4px !important'),
    },
    {
      title: 'The order of the files matters',
      text: 'The browser reads the styles in the order in which the page names them, as if they were one long file. When two selectors are equally exact, the later rule wins. So load general styles first.',
    },
  ],
  practice: {
    task: 'The notice should be 200px wide on screen, with everything included. The code asks for 200px and for no padding, and the notice is wider. Make it fit, and leave the HTML as it is.',
    css: notice('padding: 0', '200px'),
    goals: [{ what: 'width', is: 'exactly', value: 200 }],
    hint: 'The padding comes from the style attribute and stays 24px. So either the width leaves room for it, or box-sizing counts it in.',
  },
  remember: [
    'A file of its own is the usual place for CSS.',
    'The style attribute is for one element, and it beats normal rules.',
    '@import belongs at the top of a file, and @charset before everything else.',
  ],
  experiment: 'styles-in-two-places',
  keywords: [
    'inline',
    'internal',
    'external',
    'stylesheet',
    'style attribute',
    'style element',
    'link',
    'import',
    'charset',
    'encoding',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
