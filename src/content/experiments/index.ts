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
  {
    id: 'grid-container',
    title: 'From a block to a grid',
    property: 'display',
    summary:
      'A block puts its children below each other. A grid puts them in columns, which the same rule lists.',
    scene: 'services',
    css: rule('.services', 'display: grid', 'grid-template-columns: 1fr 1fr 1fr', 'gap: 8px'),
    also: ['grid-template-columns', 'gap', 'width'],
    values: [
      {
        value: 'block',
        note: 'The services are below each other, and the columns do nothing.',
        recommended: true,
      },
      { value: 'grid', note: 'The services are in the columns of the list.', recommended: true },
      {
        value: 'inline-grid',
        note: 'Also a grid, but only as wide as its content needs.',
        recommended: true,
      },
    ],
  },
  {
    id: 'fr-unit',
    title: 'Shares of the space',
    property: 'grid-template-columns',
    summary: 'One fr is one share of the space that is left after the fixed columns and the gaps.',
    scene: 'products',
    css: rule('.products', 'display: grid', 'grid-template-columns: 1fr 1fr 1fr', 'gap: 8px'),
    also: ['gap', 'width'],
    values: [
      { value: '1fr 1fr 1fr', note: 'Three equal shares.', recommended: true },
      {
        value: '2fr 1fr 1fr',
        note: 'Four shares, and the first column gets two of them.',
        recommended: true,
      },
      {
        value: '64px 1fr 1fr',
        note: '64px is taken off first. The other two share the rest.',
        recommended: true,
      },
      {
        value: 'auto 1fr',
        note: 'The first column follows its content. The second takes the rest.',
        recommended: true,
      },
    ],
  },
  {
    id: 'repeat-and-minmax',
    title: 'Shorter lists and flexible limits',
    property: 'grid-template-columns',
    summary:
      'repeat() writes a list of columns for you. minmax() gives a column a smallest and a largest size.',
    scene: 'products',
    css: rule('.products', 'display: grid', 'grid-template-columns: repeat(3, 1fr)', 'gap: 8px'),
    also: ['gap', 'width'],
    values: [
      { value: 'repeat(3, 1fr)', note: 'The same as 1fr 1fr 1fr.', recommended: true },
      {
        value: 'repeat(2, 48px 1fr)',
        note: 'Repeats the pair, so this makes four columns.',
        recommended: true,
      },
      {
        value: 'repeat(3, minmax(100px, 1fr))',
        note: 'Equal shares, but never less than 100px.',
        recommended: true,
      },
      {
        value: 'repeat(3, minmax(48px, 80px))',
        note: 'Grows with the space, from 48px to 80px at most.',
        recommended: true,
      },
    ],
  },
  {
    id: 'auto-fit-and-auto-fill',
    title: 'As many columns as fit',
    property: 'grid-template-columns',
    summary:
      'The browser counts how many columns fit. With auto-fit, columns that stay empty take no space.',
    scene: 'services',
    css: rule(
      '.services',
      'display: grid',
      'grid-template-columns: repeat(auto-fill, minmax(64px, 1fr))',
      'gap: 8px',
    ),
    also: ['gap', 'width'],
    values: [
      {
        value: 'repeat(auto-fill, minmax(64px, 1fr))',
        note: 'As many columns of at least 64px as fit. Empty ones stay.',
        recommended: true,
      },
      {
        value: 'repeat(auto-fit, minmax(64px, 1fr))',
        note: 'The same, but empty columns take no space and the others grow.',
        recommended: true,
      },
      {
        value: 'repeat(auto-fit, minmax(200px, 1fr))',
        note: 'A larger smallest size, so fewer columns fit.',
        recommended: true,
      },
      {
        value: 'repeat(3, 1fr)',
        note: 'Always three, however narrow the page is.',
        recommended: true,
      },
    ],
  },
  {
    id: 'responsive-gallery',
    title: 'A gallery that fits every screen',
    property: 'grid-template-columns',
    summary:
      'Three columns are too narrow on a phone and too wide on a large screen. Let the browser count, then change the width of the preview.',
    scene: 'gallery',
    css: rule('.gallery', 'display: grid', 'grid-template-columns: repeat(3, 1fr)', 'gap: 8px'),
    also: ['gap', 'width'],
    values: [
      { value: 'repeat(3, 1fr)', note: 'Always three columns.', recommended: true },
      {
        value: 'repeat(auto-fill, minmax(100px, 1fr))',
        note: 'As many columns of at least 100px as fit.',
        recommended: true,
      },
      {
        value: 'repeat(auto-fill, minmax(160px, 1fr))',
        note: 'Larger pictures, so fewer in a row.',
        recommended: true,
      },
    ],
  },
  {
    id: 'content-sized-columns',
    title: 'Columns that follow their content',
    property: 'grid-template-columns',
    summary:
      'min-content, max-content, fit-content() and auto take the size of a column from what is in it.',
    scene: 'order-details',
    css: rule('.details', 'display: grid', 'grid-template-columns: max-content 1fr', 'gap: 8px'),
    also: ['gap', 'width'],
    values: [
      {
        value: 'max-content 1fr',
        note: 'The first column is as wide as its longest label on one line.',
        recommended: true,
      },
      {
        value: 'min-content 1fr',
        note: 'As narrow as the longest word allows. Labels wrap.',
        recommended: true,
      },
      {
        value: 'fit-content(100px) 1fr',
        note: 'Follows the content, but stops at 100px.',
        recommended: true,
      },
      {
        value: 'minmax(0, 1fr) minmax(0, 1fr)',
        note: 'Two equal columns, even when the content does not fit.',
        recommended: true,
      },
    ],
  },
  {
    id: 'page-with-menu',
    title: 'A menu beside the text',
    property: 'grid-template-columns',
    summary:
      'The menu has a fixed width and the text takes the rest. Change the width of the preview to see which one moves.',
    scene: 'page-columns',
    css: rule('.page', 'display: grid', 'grid-template-columns: 1fr 1fr', 'gap: 12px'),
    also: ['gap', 'width'],
    values: [
      {
        value: '1fr 1fr',
        note: 'Two halves. The menu is wider than it needs to be.',
        recommended: true,
      },
      {
        value: '112px 1fr',
        note: 'The menu keeps 112px. The text takes the rest.',
        recommended: true,
      },
      {
        value: 'max-content 1fr',
        note: 'The menu is as wide as its longest link.',
        recommended: true,
      },
    ],
  },
  {
    id: 'grid-column',
    property: 'grid-column',
    summary:
      'Says between which lines an item goes. The numbers belong to the lines, not to the columns.',
    scene: 'new-product',
    css: rule('.new', 'grid-column: 2 / 4'),
    also: ['grid-row', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end'],
    basics: ['grid-row'],
  },
  {
    id: 'dashboard-chart',
    title: 'A wide panel on a dashboard',
    property: 'grid-column',
    summary: 'The chart needs more room than a number. Let it cover two columns.',
    scene: 'dashboard',
    css: rule('.chart', 'grid-column: auto'),
    also: ['grid-row'],
    values: [
      { value: 'auto', note: 'One column, at the next free place.', recommended: true },
      {
        value: 'span 2',
        note: 'Two columns, at the next place where two are free.',
        recommended: true,
      },
      {
        value: '1 / 3',
        note: 'From line 1 to line 3, so the first two columns.',
        recommended: true,
      },
      { value: '1 / -1', note: 'The full width of the dashboard.', recommended: true },
    ],
  },
  {
    id: 'named-lines',
    title: 'Lines with names',
    property: 'grid-column',
    summary:
      'The lines of this page have names, so the picture can go from edge to edge or stay with the text.',
    scene: 'story-page',
    css: rule('.photo', 'grid-column: text'),
    also: ['grid-column-start', 'grid-column-end', 'height'],
    values: [
      {
        value: 'text',
        note: 'From text-start to text-end, like the paragraphs.',
        recommended: true,
      },
      {
        value: 'full',
        note: 'From full-start to full-end, so from edge to edge.',
        recommended: true,
      },
      {
        value: 'text-start / full-end',
        note: 'Starts with the text and runs to the right edge.',
        recommended: true,
      },
      {
        value: '2 / 3',
        note: 'The same place as text, but written with numbers.',
        recommended: true,
      },
    ],
  },
  {
    id: 'timetable',
    title: 'A talk in a timetable',
    property: 'grid-row',
    summary:
      'The lines between the rows are named after the hours, so the CSS reads like the timetable.',
    scene: 'timetable',
    css: rule('.talk', 'grid-row: nine / ten'),
    also: ['grid-row-start', 'grid-row-end'],
    values: [
      { value: 'nine / ten', note: 'One hour, from nine to ten.', recommended: true },
      { value: 'nine / eleven', note: 'Two hours.', recommended: true },
      {
        value: 'ten / twelve',
        note: 'Starts an hour later and ends at twelve.',
        recommended: true,
      },
    ],
  },
  {
    id: 'grid-template-areas',
    property: 'grid-template-areas',
    summary: 'Draws the page with names. Each line of the text is a row, and each name is a cell.',
    scene: 'page-areas',
    css: rule(
      '.page',
      'display: grid',
      'grid-template-columns: 1fr 2fr',
      'grid-template-areas:\n    "header header"\n    "menu content"\n    "footer footer"',
      'gap: 8px',
    ),
    also: ['grid-template-columns', 'grid-template-rows', 'gap'],
    values: [
      {
        value: '"header header" "menu content" "footer footer"',
        note: 'The header and the footer cover both columns. The menu is beside the text.',
        recommended: true,
      },
      {
        value: '"header header" "content menu" "footer footer"',
        note: 'The menu is on the other side.',
        recommended: true,
      },
      {
        value: '"menu header" "menu content" "menu footer"',
        note: 'The menu covers all three rows.',
        recommended: true,
      },
    ],
  },
  {
    id: 'grid-area',
    property: 'grid-area',
    summary:
      'The dashboard has a map of names. Give the chart the name of the place where it belongs.',
    scene: 'dashboard-areas',
    css: rule('.chart', 'grid-area: auto'),
    also: ['grid-column', 'grid-row'],
    values: [
      { value: 'auto', note: 'The browser looks for a free cell.', recommended: true },
      {
        value: 'wide',
        note: 'Covers every cell that is called wide in the map.',
        recommended: true,
      },
      {
        value: 'side',
        note: 'The same cell as the open repairs, so one hides the other.',
        recommended: true,
      },
    ],
  },
  {
    id: 'grid-auto-rows',
    property: 'grid-auto-rows',
    summary: 'Sets the size of the rows that the browser adds when the template has too few.',
    scene: 'products',
    css: rule(
      '.products',
      'display: grid',
      'grid-template-columns: 1fr 1fr 1fr',
      'grid-auto-rows: 64px',
      'gap: 8px',
    ),
    also: ['grid-template-rows', 'grid-auto-columns', 'grid-template-columns', 'gap'],
    basics: ['grid-template-rows'],
  },
  {
    id: 'calendar',
    title: 'A month of equal weeks',
    property: 'grid-auto-rows',
    summary:
      'A month has four, five or six weeks. One size for every added row works for all of them.',
    scene: 'calendar',
    css: rule('.month', 'display: grid', 'grid-template-columns: repeat(7, 1fr)', 'gap: 4px'),
    also: ['grid-template-columns', 'gap'],
    values: [
      { value: 'auto', note: 'Each week is as tall as its numbers.', recommended: true },
      { value: '48px', note: 'Every week is 48px tall.', recommended: true },
      {
        value: 'minmax(48px, auto)',
        note: 'At least 48px, and taller when a day needs it.',
        recommended: true,
      },
    ],
  },
  {
    id: 'grid-auto-flow',
    property: 'grid-auto-flow',
    summary:
      'Decides in which order the browser fills the cells, and whether it goes back to fill holes.',
    scene: 'wall',
    css: rule(
      '.wall',
      'display: grid',
      'grid-template-columns: 1fr 1fr 1fr',
      'grid-auto-flow: row',
      'gap: 8px',
    ),
    also: ['grid-template-columns', 'grid-template-rows', 'gap'],
  },
  {
    id: 'gallery-without-holes',
    title: 'A gallery without holes',
    property: 'grid-auto-flow',
    summary:
      'Wide pictures do not always fit in what is left of a row. With dense, later pictures fill the holes.',
    scene: 'mixed-gallery',
    css: rule('.gallery', 'display: grid', 'grid-template-columns: 1fr 1fr 1fr', 'gap: 8px'),
    also: ['grid-template-columns', 'gap'],
  },
  {
    id: 'justify-items',
    property: 'justify-items',
    summary: 'Places every item from left to right inside its own cell.',
    scene: 'products',
    css: rule(
      '.products',
      'display: grid',
      'grid-template-columns: 1fr 1fr 1fr',
      'grid-auto-rows: 80px',
      'justify-items: stretch',
      'gap: 8px',
    ),
    also: ['align-items', 'place-items', 'gap'],
    basics: ['align-items'],
  },
  {
    id: 'label-on-picture',
    title: 'A label in the corner of a picture',
    property: 'place-self',
    summary:
      'The label and the picture are in the same cell. place-self moves the label inside it.',
    scene: 'picture-label',
    css: rule('.label', 'place-self: stretch'),
    also: ['justify-self', 'align-self'],
    values: [
      { value: 'stretch', note: 'Fills the cell, so the picture is hidden.', recommended: true },
      { value: 'start', note: 'At the top left.', recommended: true },
      { value: 'start end', note: 'At the top right: first down, then across.', recommended: true },
      { value: 'center', note: 'In the middle.', recommended: true },
      { value: 'end', note: 'At the bottom right.', recommended: true },
    ],
  },
  {
    id: 'centre-with-place-items',
    title: 'A message in the middle of a box',
    property: 'place-items',
    summary: 'One declaration puts the message in the middle, both across and down.',
    scene: 'empty-bag',
    css: rule('.empty', 'display: grid', 'height: 200px', 'place-items: stretch'),
    also: ['height', 'justify-items', 'align-items'],
  },
  {
    id: 'aligning-the-grid',
    title: 'Moving the whole grid',
    property: 'justify-content',
    summary:
      'When the columns do not fill the list, this moves the columns themselves, with everything in them.',
    scene: 'products',
    css: rule(
      '.products',
      'display: grid',
      'grid-template-columns: repeat(3, 64px)',
      'justify-content: start',
      'gap: 8px',
    ),
    also: ['gap', 'row-gap', 'column-gap', 'align-content', 'height', 'grid-template-columns'],
    basics: ['gap'],
    values: [
      { value: 'start', note: 'The free space comes after the last column.', recommended: true },
      { value: 'center', note: 'Half of the free space on each side.', recommended: true },
      { value: 'end', note: 'The free space comes before the first column.', recommended: true },
      {
        value: 'space-between',
        note: 'The free space goes between the columns.',
        recommended: true,
      },
      {
        value: 'space-evenly',
        note: 'Equal parts everywhere, also at the edges.',
        recommended: true,
      },
    ],
  },
  {
    id: 'keypad',
    title: 'A keypad in the middle',
    property: 'justify-content',
    summary:
      'The keys have a fixed size, so space is left over. Put the whole keypad in the middle.',
    scene: 'keypad',
    css: rule('.keys', 'display: grid', 'grid-template-columns: repeat(3, 56px)', 'gap: 8px'),
    also: ['gap', 'grid-template-columns'],
    values: [
      { value: 'start', note: 'The free space comes after the last column.', recommended: true },
      { value: 'center', note: 'Half of the free space on each side.', recommended: true },
      { value: 'end', note: 'The free space comes before the first column.', recommended: true },
      {
        value: 'space-between',
        note: 'The free space goes between the columns.',
        recommended: true,
      },
    ],
  },
  {
    id: 'grid',
    property: 'grid',
    summary: 'Sets the rows and the columns together, with a slash between them.',
    scene: 'products',
    css: rule('.products', 'display: grid', 'grid: 64px 64px / repeat(3, 1fr)', 'gap: 8px'),
    also: ['grid-template', 'gap'],
    values: [
      {
        value: '64px 64px / repeat(3, 1fr)',
        note: 'Two rows, then a slash and three columns.',
        recommended: true,
      },
      {
        value: 'auto-flow 64px / repeat(3, 1fr)',
        note: 'Three columns. Every row that is needed gets 64px.',
        recommended: true,
      },
      {
        value: 'auto-flow / 1fr 1fr',
        note: 'Two columns, and rows that follow their content.',
        recommended: true,
      },
      {
        value: '64px 64px / auto-flow 64px',
        note: 'Two rows, and as many columns of 64px as needed.',
        recommended: true,
      },
    ],
  },
  {
    id: 'page-template',
    title: 'A whole page in one declaration',
    property: 'grid-template',
    summary: 'The map, the heights and the widths of a page in one declaration.',
    scene: 'page-areas',
    css: rule(
      '.page',
      'display: grid',
      'grid-template: "header header" auto "menu content" 80px "footer footer" auto / 1fr 2fr',
      'gap: 8px',
    ),
    also: ['gap'],
    values: [
      {
        value: '"header header" auto "menu content" 80px "footer footer" auto / 1fr 2fr',
        note: 'Each row has its names and then its height. The widths come after the slash.',
        recommended: true,
      },
      {
        value: '"header header" auto "content menu" 80px "footer footer" auto / 2fr 1fr',
        note: 'The menu on the other side. The widths change places as well.',
        recommended: true,
      },
      {
        value: '"menu header" auto "menu content" 80px "menu footer" auto / 1fr 2fr',
        note: 'The menu from top to bottom.',
        recommended: true,
      },
    ],
  },
  {
    id: 'subgrid',
    title: 'Cards that share their rows',
    property: 'grid-template-rows',
    summary:
      'Lets the parts of a card use the rows of the grid around it, so they line up from card to card.',
    scene: 'repair-cards',
    css: rule('.card', 'display: grid', 'grid-row: span 3', 'grid-template-rows: subgrid'),
    also: ['grid-row', 'row-gap'],
    basics: ['grid-row'],
    values: [
      { value: 'subgrid', note: 'Uses the rows of the grid around it.', recommended: true },
      { value: 'auto auto auto', note: 'Has three rows of its own.', recommended: true },
    ],
  },
  {
    id: 'form-rows',
    title: 'Rows that share their columns',
    property: 'grid-template-columns',
    summary:
      'Each row of the form is a box of its own. With subgrid they still share the two columns of the form.',
    scene: 'form-rows',
    css: rule(
      '.row',
      'display: grid',
      'grid-column: 1 / -1',
      'grid-template-columns: auto 1fr',
      'gap: 8px',
    ),
    also: ['grid-column', 'gap'],
    values: [
      {
        value: 'auto 1fr',
        note: 'Every row measures its own label, so the fields start at different places.',
        recommended: true,
      },
      { value: 'subgrid', note: 'Every row uses the columns of the form.', recommended: true },
    ],
  },
  {
    id: 'color',
    property: 'color',
    summary: 'Colours the text, and everything that follows it, such as an underline.',
    scene: 'notice',
    css: rule('.notice', 'padding: 12px', 'color: #1c2430', blue),
    also: ['background-color', 'font-weight'],
    basics: ['background-color'],
  },
  {
    id: 'font-size',
    property: 'font-size',
    summary: 'Sets how large the letters are. The lines and the box grow with them.',
    scene: 'notice',
    css: rule('.notice', 'font-size: 16px', 'line-height: 1.5'),
    also: ['line-height', 'max-width'],
    basics: ['line-height'],
  },
  {
    id: 'font-weight',
    property: 'font-weight',
    summary: 'Sets how thick the letters are, as far as the font has that thickness.',
    scene: 'notice',
    css: rule('.notice', 'font-weight: 600'),
    also: ['font-size', 'color'],
  },
  {
    id: 'line-height',
    property: 'line-height',
    summary: 'Sets the height of each line. A number counts from the size of the letters.',
    scene: 'notice',
    css: rule('.notice', 'font-size: 16px', 'line-height: 1.5'),
    also: ['font-size', 'max-width'],
    basics: ['font-size'],
  },
  {
    id: 'text-align',
    property: 'text-align',
    summary: 'Places the lines of a text inside its box. The box stays where it is.',
    scene: 'notice',
    css: rule('.notice', 'max-width: 320px', 'text-align: start', blue),
    also: ['max-width', 'padding'],
  },
  {
    id: 'border-color',
    property: 'border-color',
    summary: 'Colours the border. Without it, the border has the colour of the text.',
    scene: 'product-card',
    css: rule(
      '.card',
      'width: 280px',
      'padding: 20px',
      'border-width: 4px',
      'border-style: solid',
      'border-color: #1f5f4a',
    ),
    also: ['border-width', 'border-radius', 'color'],
    basics: ['border-width'],
  },
  {
    id: 'box-shadow',
    property: 'box-shadow',
    summary: 'Draws a shadow around the box, or inside it. It takes up no space.',
    scene: 'product-card',
    css: rule(
      '.card',
      'width: 280px',
      'padding: 20px',
      'background-color: #ffffff',
      'box-shadow: 0 8px 24px rgb(0 0 0 / 0.16)',
    ),
    also: ['border-radius', 'background-color', 'padding'],
    basics: ['border-radius'],
  },
  {
    id: 'object-fit',
    property: 'object-fit',
    summary: 'Decides what a picture does when its box has another shape.',
    scene: 'image-card',
    css: rule('.photo', 'width: 100%', 'height: 120px', 'object-fit: cover'),
    also: ['height', 'aspect-ratio', 'width'],
    basics: ['height'],
  },
  {
    id: 'min-height',
    property: 'min-height',
    summary: 'The least height a box has. With more content it still grows.',
    scene: 'product-card',
    css: rule('.card', 'width: 280px', 'min-height: 240px', 'padding: 20px', blue),
    also: ['height', 'padding', 'box-sizing'],
    basics: ['height'],
  },
  {
    id: 'justify-self',
    property: 'justify-self',
    summary: 'Places one item from left to right inside its own cell.',
    scene: 'picture-label',
    css: rule('.label', 'justify-self: start', 'align-self: end'),
    also: ['align-self', 'place-self'],
    basics: ['align-self'],
  },
  {
    id: 'invalid-css',
    title: 'A rule to make mistakes in',
    property: 'width',
    summary: 'Everything in this rule is right. Change a letter in the code, and see what is lost.',
    scene: 'product-card',
    css: card.replace('280px', '240px'),
    also: ['padding', 'background-color'],
    basics: ['padding'],
  },
  {
    id: 'button-without-padding',
    title: 'A button that lost its padding',
    property: 'padding',
    summary:
      'The code asks for padding and round corners, and the button has neither. A semicolon is missing.',
    scene: 'buy-button',
    css: '.buy {\n  padding: 12px 20px\n  border-radius: 6px;\n}',
    also: ['border-radius'],
    basics: ['border-radius'],
  },
  {
    id: 'notice-without-a-unit',
    title: 'A height without a unit',
    property: 'min-height',
    summary: 'The notice should be at least 200px tall, but the number in the code has no unit.',
    scene: 'notice',
    css: rule('.notice', 'min-height: 200', 'padding: 12px', blue),
    also: ['padding', 'width'],
  },
]
