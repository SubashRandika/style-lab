import type { Experiment } from './schema'

const card = `.card {
  width: 280px;
  padding: 20px;
  background-color: #dfe6f0;
}`
const nav = `.site-nav {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}`

const rule = (selector: string, ...declarations: string[]) =>
  `${selector} {\n${declarations.map((one) => `  ${one};\n`).join('')}}`
const blue = 'background-color: #dfe6f0'

/** Checked in curriculum.ts, which every page that shows an experiment is built from. */
export const experiments: Experiment[] = [
  {
    id: 'background-color',
    property: 'background-color',
    summary: 'Fills the area behind an element, out to the edge of its border.',
    scene: 'product-card',
    css: card,
    also: ['color', 'padding', 'border-radius'],
  },
  {
    id: 'width',
    property: 'width',
    summary:
      'Sets how wide the content is. Padding and border are added to it, unless you say otherwise.',
    scene: 'product-card',
    css: card,
    also: ['height', 'box-sizing', 'padding', 'display'],
    basics: ['height'],
  },
  {
    id: 'height',
    property: 'height',
    summary: 'Sets how tall the content area is, whether or not the content fits in it.',
    scene: 'product-card',
    css: card.replace('  padding', '  height: 160px;\n  padding'),
    also: ['box-sizing', 'padding', 'display'],
  },
  {
    id: 'padding',
    property: 'padding',
    summary: 'Makes room inside an element, between its edge and its content.',
    scene: 'product-card',
    css: card,
    also: ['box-sizing', 'width', 'display'],
  },
  {
    id: 'margin',
    property: 'margin',
    summary: 'Makes room outside an element, between it and its neighbours.',
    scene: 'product-card',
    css: card.replace('  padding', '  margin: 0 0 24px 0;\n  padding'),
    also: ['width', 'display'],
  },
  {
    id: 'box-sizing',
    property: 'box-sizing',
    summary:
      'Decides what width and height measure: only the content, or everything up to the outer edge of the border.',
    scene: 'product-card',
    css: `.card {
  box-sizing: content-box;
  width: 240px;
  padding: 20px;
  border-width: 4px;
  border-style: solid;
  background-color: #dfe6f0;
}`,
    also: ['width', 'padding', 'border-width'],
  },
  {
    id: 'form-field',
    title: 'A field that fills its form',
    property: 'box-sizing',
    summary: 'The field is 100% wide and has padding. Which box-sizing keeps it inside the form?',
    scene: 'sign-up-form',
    css: `.field {
  box-sizing: content-box;
  width: 100%;
  padding: 10px 14px;
  border-width: 2px;
  border-style: solid;
}`,
    also: ['width', 'padding', 'border-width'],
  },
  {
    id: 'plan-picker',
    title: 'Three choices in one row',
    property: 'box-sizing',
    summary:
      'Each choice is a third of the row. They fit side by side only when padding and border are part of that third.',
    scene: 'plan-picker',
    css: `.plan {
  box-sizing: content-box;
  width: 33.33%;
  padding: 12px;
  border-width: 2px;
  border-style: solid;
}`,
    also: ['width', 'padding', 'border-width'],
  },
  {
    id: 'border-radius',
    property: 'border-radius',
    summary: 'Rounds the corners of an element. Its size and its neighbours stay where they are.',
    scene: 'product-card',
    css: `${card.slice(0, -2)}\n  border-radius: 12px;\n}`,
    also: ['width', 'height', 'padding'],
  },
  {
    id: 'display',
    property: 'display',
    summary: 'Decides how an element joins the page around it, and how its children are laid out.',
    scene: 'site-nav',
    css: '.site-nav {\n  display: block;\n}',
    also: ['gap', 'flex-direction', 'justify-content'],
  },
  {
    id: 'justify-content',
    property: 'justify-content',
    summary:
      'Decides where the leftover space goes along the main axis. If nothing is left over, it has nothing to do.',
    scene: 'site-nav',
    css: nav,
    also: ['gap', 'display', 'flex-direction', 'align-items', 'width', 'height'],
  },
  {
    id: 'flex-grow',
    property: 'flex-grow',
    summary: 'Lets a flex item take a share of the space that is left over on its line.',
    scene: 'search-bar',
    css: rule('.search', 'flex-grow: 1'),
    also: ['width', 'max-width'],
  },
  {
    id: 'flex-direction',
    property: 'flex-direction',
    summary:
      'Decides whether the items sit side by side or below each other, and at which end they start.',
    scene: 'site-nav',
    css: rule('.site-nav', 'display: flex', 'flex-direction: row', 'gap: 8px'),
    also: ['justify-content', 'align-items', 'gap', 'height', 'display'],
  },
  {
    id: 'align-items',
    property: 'align-items',
    summary:
      'Decides where items sit across their line: up and down in a row, sideways in a column.',
    scene: 'bag-line',
    css: rule('.line', 'display: flex', 'align-items: stretch', 'gap: 12px'),
    also: ['height', 'flex-direction', 'justify-content', 'gap', 'display'],
    basics: ['height'],
  },
  {
    id: 'align-self',
    property: 'align-self',
    summary:
      'Gives one item its own place across the line, whatever the container says for the others.',
    scene: 'bag-price',
    css: rule('.price', 'align-self: auto'),
    also: ['margin-left'],
  },
  {
    id: 'gap',
    property: 'gap',
    summary:
      'Keeps a distance between items and between lines, and adds nothing at the outer edges.',
    scene: 'categories',
    css: rule('.tags', 'display: flex', 'flex-wrap: wrap', 'gap: 8px'),
    also: ['row-gap', 'column-gap', 'flex-wrap', 'justify-content', 'padding', 'display'],
    basics: ['row-gap', 'column-gap'],
  },
  {
    id: 'flex-wrap',
    property: 'flex-wrap',
    summary: 'Decides whether items that do not fit may move to a new line.',
    scene: 'categories',
    css: rule('.tags', 'display: flex', 'flex-wrap: nowrap', 'gap: 8px'),
    also: ['gap', 'justify-content', 'align-content', 'height', 'width', 'display'],
    basics: ['width'],
  },
  {
    id: 'align-content',
    property: 'align-content',
    summary: 'Decides where whole lines go when the container is taller than all of them together.',
    scene: 'categories',
    css: rule(
      '.tags',
      'display: flex',
      'flex-wrap: wrap',
      'align-content: flex-start',
      'gap: 8px',
      'height: 240px',
    ),
    also: ['height', 'align-items', 'flex-wrap', 'gap', 'justify-content', 'display'],
    basics: ['height', 'align-items'],
  },
  {
    id: 'flex-line-count',
    property: 'flex-line-count',
    summary: 'Asks for at least this many lines when items are balanced over them.',
    scene: 'categories',
    css: rule('.tags', 'display: flex', 'flex-wrap: balance', 'flex-line-count: 1', 'gap: 8px'),
    also: ['flex-wrap', 'gap', 'width'],
    basics: ['flex-wrap'],
  },
  {
    id: 'flex-shrink',
    property: 'flex-shrink',
    summary:
      'Decides how much an item gives up when the items on its line need more space than there is.',
    scene: 'customer',
    css: rule('.face', 'flex-shrink: 1', 'width: 64px', 'height: 64px'),
    also: ['width', 'min-width', 'height'],
  },
  {
    id: 'flex-basis',
    property: 'flex-basis',
    summary: 'Sets the size an item starts from, before it grows or shrinks.',
    scene: 'shop-filters',
    css: rule('.side', 'flex-basis: 160px'),
    also: ['width', 'flex-grow', 'flex-shrink', 'min-width', 'max-width'],
    basics: ['width'],
  },
  {
    id: 'flex',
    property: 'flex',
    summary: 'Sets how an item grows, how it shrinks and where it starts, in one declaration.',
    scene: 'promises',
    css: rule('.fact', 'flex: auto'),
    also: ['flex-grow', 'flex-shrink', 'flex-basis', 'min-width'],
  },
  {
    id: 'minimum-size',
    title: 'A name that will not shrink',
    property: 'min-width',
    summary:
      'The file name could be cut off with dots, but it pushes the button out of the box instead. The reason is a smallest size that nobody wrote down.',
    scene: 'download',
    css: rule('.about', 'min-width: auto'),
    also: ['flex-shrink', 'max-width', 'width'],
    basics: ['flex-shrink'],
  },
  {
    id: 'auto-margins',
    title: 'Margins that take the free space',
    property: 'margin-left',
    summary: 'An auto margin takes all the space that is left over on the line.',
    scene: 'nav-bag',
    css: rule('.bag', 'margin-left: auto'),
    also: ['margin-right'],
    basics: ['margin-right'],
  },
  {
    id: 'order',
    property: 'order',
    summary: 'Changes where an item is placed, but not where it is in the HTML.',
    scene: 'story-card',
    css: rule('.photo', 'order: 0'),
    also: ['align-self', 'width'],
  },
  {
    id: 'question-buttons',
    title: 'Buttons at the end of a question',
    property: 'justify-content',
    summary: 'The buttons belong at the end of the box, where the eye arrives after reading.',
    scene: 'question',
    css: rule('.actions', 'display: flex', 'justify-content: flex-start', 'gap: 8px'),
    also: ['gap', 'flex-direction', 'flex-wrap'],
  },
  {
    id: 'stacked-buttons',
    title: 'Buttons for a small screen',
    property: 'flex-direction',
    summary: 'In a column both buttons get the full width, so they are easy to press with a thumb.',
    scene: 'question',
    css: rule('.actions', 'display: flex', 'flex-direction: row', 'gap: 8px'),
    also: ['gap', 'align-items', 'justify-content'],
  },
  {
    id: 'empty-bag',
    title: 'A message in the middle',
    property: 'align-items',
    summary:
      'justify-content works along the line and align-items across it. Together they put the message in the middle.',
    scene: 'empty-bag',
    css: rule(
      '.empty',
      'display: flex',
      'justify-content: flex-start',
      'align-items: flex-start',
      'min-height: 240px',
    ),
    also: ['justify-content', 'min-height', 'flex-direction'],
    basics: ['justify-content', 'min-height'],
  },
  {
    id: 'middle-of-a-block',
    title: 'The middle without Flexbox',
    property: 'align-content',
    summary: 'In browsers since 2024, align-content also moves the content of an ordinary block.',
    scene: 'empty-bag',
    css: rule('.empty', 'display: block', 'align-content: flex-start', 'min-height: 240px'),
    also: ['min-height', 'display'],
  },
  {
    id: 'toolbar-end',
    title: 'One button at the far end',
    property: 'margin-left',
    summary: 'Three buttons belong together, and Done belongs at the other end of the toolbar.',
    scene: 'toolbar',
    css: rule('.done', 'margin-left: 0px'),
    also: ['margin-right', 'order'],
  },
  {
    id: 'toolbar-order',
    title: 'Placed first, reached last',
    property: 'order',
    summary:
      'With order: -1 the Done button is placed first. Click into the preview and press Tab: it is still the last one you reach.',
    scene: 'toolbar',
    css: rule('.done', 'order: -1'),
    also: ['margin-left'],
  },
  {
    id: 'last-row',
    title: 'A last row that stretches',
    property: 'flex',
    summary:
      'Every colour starts at 120px and grows to fill its line. The last line has fewer colours, so they become wider than the others.',
    scene: 'colours',
    css: rule('.colour', 'flex: 1 1 120px'),
    also: ['flex-grow', 'flex-basis', 'max-width'],
    basics: ['flex-grow'],
  },
  {
    id: 'form-row',
    title: 'A field beside its button',
    property: 'flex-grow',
    summary:
      'The button stays as wide as its word. The field can take everything that is left of the row.',
    scene: 'newsletter',
    css: rule('.email', 'flex-grow: 0'),
    also: ['width', 'max-width'],
  },
  {
    id: 'card-buttons',
    title: 'Card buttons at one height',
    property: 'flex-grow',
    summary:
      'The texts differ in length, so the buttons sit at different heights. Let the text grow, and it pushes each button to the bottom of its card.',
    scene: 'jacket-cards',
    css: rule('.about', 'flex-grow: 0'),
    also: ['margin'],
  },
  {
    id: 'box-layers',
    title: 'The layers of a card',
    property: 'border-width',
    summary:
      'Change the border, the padding and the margin, and see which of them makes the box bigger.',
    scene: 'product-card',
    css: rule(
      '.card',
      'width: 240px',
      'padding: 20px',
      'border-width: 4px',
      'border-style: solid',
      'margin: 16px',
      blue,
    ),
    also: ['padding', 'margin', 'width'],
    basics: ['padding', 'margin'],
  },
  {
    id: 'easy-button',
    title: 'A button that is easy to press',
    property: 'padding',
    summary:
      'This button is only as big as its words. Give it padding until it is 44px tall, a comfortable size for a thumb.',
    scene: 'buy-button',
    css: rule('.buy', 'padding: 2px 4px'),
    also: ['border-radius', 'width'],
  },
  {
    id: 'notice-height',
    title: 'A notice with a longer text',
    property: 'height',
    summary:
      'The notice was designed for one short sentence, and its height is fixed. What does it need instead?',
    scene: 'notice',
    css: rule('.notice', 'width: 260px', 'height: 48px', 'padding: 12px', blue),
    also: ['min-height', 'width', 'padding', 'box-sizing'],
    basics: ['min-height'],
  },
  {
    id: 'centred-column',
    title: 'A column in the middle of the page',
    property: 'max-width',
    summary:
      'The column is as wide as the page allows, up to a limit. Auto margins share out the space that is left.',
    scene: 'article',
    css: rule('.story', 'max-width: 360px', 'padding: 16px', 'margin: 0 auto', blue),
    also: ['margin', 'padding', 'box-sizing'],
  },
  {
    id: 'far-end',
    title: 'One link at the far end',
    property: 'margin',
    summary: 'An auto margin on the left takes all the free space, and pushes the link to the end.',
    scene: 'nav-bag',
    css: rule('.bag', 'margin: 0 0 0 auto'),
    also: [],
  },
  {
    id: 'margin-collapsing',
    title: 'Two margins that become one',
    property: 'margin-bottom',
    summary:
      'The paragraph after this introduction has a margin of 16px above. Change the margin below the introduction and watch the space between them.',
    scene: 'paragraphs',
    css: rule('.intro', 'margin-bottom: 8px', blue),
    also: ['padding', 'display'],
  },
  {
    id: 'escaping-margin',
    title: 'A margin that leaves its box',
    property: 'display',
    summary:
      'The heading has 16px of space above it, but that space ends up above the coloured box. flow-root, padding or a border keeps it inside.',
    scene: 'tip',
    css: rule('.tip', 'display: block', blue),
    also: ['padding', 'border-width'],
    basics: ['padding'],
  },
  {
    id: 'percentage-sizes',
    title: 'A bar that takes a share',
    property: 'width',
    summary: 'The bar fills a share of the white track around it, however wide the track is.',
    scene: 'repair',
    css: rule('.bar', 'width: 60%', 'padding: 4px 8px', 'background-color: #aab4c2'),
    also: ['height', 'padding', 'box-sizing'],
    basics: ['height'],
  },
  {
    id: 'min-and-max',
    title: 'Room to move, within limits',
    property: 'max-width',
    summary:
      'The article wants 90% of the page, but never less than 200px and never more than 360px.',
    scene: 'article',
    css: rule(
      '.story',
      'width: 90%',
      'min-width: 200px',
      'max-width: 360px',
      'padding: 16px',
      blue,
    ),
    also: ['min-width', 'width', 'min-height', 'max-height', 'box-sizing'],
    basics: ['min-width', 'width'],
  },
  {
    id: 'intrinsic-sizes',
    title: 'A notice as wide as its words',
    property: 'width',
    summary: 'min-content, max-content and fit-content take the width from the text.',
    scene: 'notice',
    css: rule('.notice', 'width: fit-content', 'padding: 12px', blue),
    also: ['max-width', 'margin', 'padding'],
  },
  {
    id: 'status-label',
    title: 'A label as wide as its word',
    property: 'width',
    summary:
      'A paragraph fills its row. With fit-content the coloured label is only as wide as the word in it.',
    scene: 'status',
    css: rule('.tag', 'width: fit-content', 'padding: 2px 10px', blue),
    also: ['padding', 'border-radius'],
  },
  {
    id: 'aspect-ratio',
    property: 'aspect-ratio',
    summary: 'Gives a box a shape. You set one size, and the browser works out the other.',
    scene: 'image-card',
    css: rule('.photo', 'width: 100%', 'aspect-ratio: 16 / 9', 'object-fit: cover'),
    also: ['width', 'height', 'object-fit'],
    basics: ['width', 'height'],
  },
  {
    id: 'round-portrait',
    title: 'A round portrait',
    property: 'aspect-ratio',
    summary:
      'The photo is wider than it is tall. A square box and a radius of 50% make it a circle.',
    scene: 'review',
    css: rule(
      '.face',
      'width: 80px',
      'aspect-ratio: 1 / 1',
      'border-radius: 50%',
      'object-fit: cover',
    ),
    also: ['width', 'object-fit', 'border-radius'],
  },
  {
    id: 'logical-spacing',
    title: 'Space that follows the text',
    property: 'padding-inline-start',
    summary:
      'The padding belongs to the side where lines start. Change the direction and it moves along.',
    scene: 'quote',
    css: rule('.quote', 'direction: ltr', 'inline-size: 240px', 'padding-inline-start: 24px', blue),
    also: ['direction', 'writing-mode', 'inline-size', 'padding-inline-end'],
    basics: ['direction', 'writing-mode'],
  },
  {
    id: 'two-languages',
    title: 'One rule for two languages',
    property: 'padding-inline-start',
    summary:
      'The same rule styles an Arabic and an English notice. Each has its space where its lines start.',
    scene: 'two-languages',
    css: rule('.note', 'padding-inline-start: 24px', 'padding-inline-end: 8px', blue),
    also: ['padding-inline-end', 'inline-size'],
  },
  {
    id: 'margin-trim',
    property: 'margin-trim',
    summary:
      'Takes away the margins of the first and last child where they meet the padding of their box.',
    scene: 'tip',
    css: rule('.tip', 'margin-trim: none', 'padding: 16px', blue),
    also: ['padding'],
  },
  {
    id: 'interpolate-size',
    property: 'interpolate-size',
    summary: 'Lets a height or a width move smoothly to and from auto.',
    scene: 'answer',
    css: rule(
      '.answer',
      'interpolate-size: allow-keywords',
      'height: 24px',
      'overflow: hidden',
      'transition: height 400ms',
      blue,
    ),
    also: ['height'],
    basics: ['height'],
  },
  {
    id: 'grid-template-columns',
    property: 'grid-template-columns',
    summary: 'Lists the columns of a grid. Every size you add makes one more column.',
    scene: 'products',
    css: rule('.products', 'display: grid', 'grid-template-columns: 64px 64px 64px', 'gap: 8px'),
    also: ['grid-template-rows', 'gap', 'width', 'height', 'display'],
    basics: ['grid-template-rows'],
  },
  {
    id: 'form-labels',
    title: 'Labels beside their fields',
    property: 'grid-template-columns',
    summary:
      'Both columns are equally wide now. With max-content the first is only as wide as the longest label.',
    scene: 'delivery-form',
    css: rule('.delivery', 'display: grid', 'grid-template-columns: 1fr 1fr', 'gap: 8px'),
    also: ['gap', 'grid-template-rows'],
  },
  {
    id: 'product-grid',
    title: 'Products beside each other',
    property: 'grid-template-columns',
    summary:
      'Without columns every product gets a row of its own. Columns of 1fr share the width equally.',
    scene: 'product-pictures',
    css: rule('.shelf', 'display: grid', 'gap: 16px'),
    also: ['gap', 'grid-template-rows'],
  },
]
