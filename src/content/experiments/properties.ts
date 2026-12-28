import type { Control, PropertyInfo, Rule } from './schema'

// How each property is controlled, and what it needs before it does anything.

const px = (max: number, start: number, step = 1, min = 0) =>
  ({ unit: 'px', min, max, step, start }) as const
const percent = (max = 100, start = 50) => ({ unit: '%', min: 0, max, step: 1, start }) as const
const rem = (max: number, start: number) =>
  ({ unit: 'rem', min: 0, max, step: 0.25, start }) as const

const notInline = (id: string, explain: string): Rule => ({
  id,
  kind: 'context',
  when: { type: 'computed', property: 'display', is: 'one-of', values: ['inline'] },
  explain,
  fix: { property: 'display', value: 'inline-block' },
})
const needsContainer = (id: string, explain: string, values: string[], fix = 'flex'): Rule => ({
  id,
  kind: 'context',
  when: { type: 'computed', property: 'display', is: 'none-of', values },
  explain,
  fix: { property: 'display', value: fix },
})
/** For properties of the items. The parent has to change, so there is nothing to fix on the item. */
const flexItem = (id: string, explain: string): Rule => ({
  id,
  kind: 'context',
  when: { type: 'found', what: 'no-flex-parent' },
  explain: `${explain} Its parent needs display: flex.`,
})
const flex = ['flex', 'inline-flex']
const grid = ['grid', 'inline-grid']
const flexOrGrid = [...flex, ...grid]

const size = (max: number, start: number): Control => ({
  type: 'length',
  units: [px(max, start), percent(), rem(max / 16, start / 16)],
  keywords: ['auto', ...fromContent],
})

const gridContainer = (property: string) =>
  needsContainer(
    `${property}-container`,
    `${property} only affects a grid container.`,
    grid,
    'grid',
  )
const gridItem = (property: string): Rule => ({
  id: `${property}-item`,
  kind: 'context',
  when: { type: 'found', what: 'no-grid-parent' },
  explain: `${property} only works on an item of a grid container. Its parent needs display: grid.`,
})
type Options = Extract<Control, { type: 'choice' }>['options']
/** Between which lines an item goes. */
const line = (property: string, options: Options): PropertyInfo => ({
  property,
  control: { type: 'choice', options },
  requires: [gridItem(property)],
})

/** The columns or rows of a grid. */
const tracks = (
  property: string,
  layouts?: Extract<Control, { type: 'tracks' }>['layouts'],
): PropertyInfo => ({
  property,
  control: {
    type: 'tracks',
    layouts,
    units: [
      px(400, 100),
      percent(100, 25),
      rem(25, 6),
      { unit: 'fr', min: 0, max: 6, step: 0.5, start: 1 },
    ],
    keywords: ['auto', 'min-content', 'max-content', 'minmax(100px, 1fr)'],
    added: layouts ? '1fr' : 'auto',
  },
  requires: [gridContainer(property)],
})

const fromContent = ['min-content', 'max-content', 'fit-content']
const limit = (property: string, max: number, start: number): PropertyInfo => ({
  property,
  control: {
    type: 'length',
    units: [px(max, start), percent(), rem(max / 16, start / 16)],
    keywords: [property.startsWith('max') ? 'none' : 'auto', ...fromContent],
  },
  requires: [
    notInline(
      'limit-inline',
      'Limits do nothing on an inline element. Its text decides how big it is.',
    ),
  ],
})

const offset = (property: string): PropertyInfo => ({
  property,
  control: {
    type: 'length',
    units: [px(200, 12, 1, -100), percent()],
    keywords: ['auto'],
  },
  requires: [
    {
      id: 'offset-static',
      kind: 'context',
      when: { type: 'computed', property: 'position', is: 'one-of', values: ['static'] },
      explain: `${property} does nothing while position is static.`,
      fix: { property: 'position', value: 'relative' },
    },
  ],
})

export const properties: PropertyInfo[] = [
  {
    property: 'position',
    control: {
      type: 'choice',
      options: [
        {
          value: 'static',
          note: 'Where the page puts it. top and left do nothing.',
          recommended: true,
        },
        {
          value: 'relative',
          note: 'Drawn away from its place. The place itself stays reserved.',
          recommended: true,
        },
        {
          value: 'absolute',
          note: 'Out of the flow, and placed inside the nearest positioned element around it.',
          recommended: true,
        },
        { value: 'fixed', note: 'Out of the flow, and in the same place while the page scrolls.' },
        { value: 'sticky', note: 'Scrolls with the page until it reaches an edge, then stays.' },
      ],
    },
    requires: [],
  },
  {
    property: 'z-index',
    control: { type: 'number', min: -3, max: 10, step: 1, initial: 0 },
    requires: [
      {
        id: 'z-index-place',
        kind: 'context',
        when: { type: 'found', what: 'not-positioned' },
        explain:
          'z-index does nothing on an element with position: static, unless it is an item of a flex or grid container.',
        fix: { property: 'position', value: 'relative' },
      },
    ],
  },
  {
    property: 'isolation',
    control: {
      type: 'choice',
      options: [
        { value: 'auto', note: 'Only other properties can make it a stacking context.' },
        {
          value: 'isolate',
          note: 'Makes it a stacking context, and changes nothing else. What is inside no longer mixes with what is outside.',
          recommended: true,
        },
      ],
    },
    requires: [],
  },
  {
    property: 'overflow',
    control: {
      type: 'choice',
      options: [
        {
          value: 'visible',
          note: 'What does not fit is drawn over whatever is next to the box.',
          recommended: true,
        },
        {
          value: 'auto',
          note: 'The box scrolls, but only when something does not fit.',
          recommended: true,
        },
        {
          value: 'hidden',
          note: 'Cuts off what does not fit, and gives nobody a way to scroll there.',
          recommended: true,
        },
        {
          value: 'clip',
          note: 'Cuts off what does not fit, and never scrolls, not even by script.',
        },
        { value: 'scroll', note: 'Keeps a scrollbar in sight, also when everything fits.' },
      ],
    },
    requires: [notInline('overflow-inline', 'overflow does nothing on an inline element.')],
  },
  {
    property: 'opacity',
    control: { type: 'number', min: 0, max: 1, step: 0.05, initial: 1 },
    requires: [],
  },
  offset('top'),
  offset('right'),
  offset('bottom'),
  offset('left'),
  {
    property: 'background-color',
    control: { type: 'color' },
    requires: [],
  },
  { property: 'color', control: { type: 'color' }, requires: [] },
  {
    property: 'font-size',
    control: {
      type: 'length',
      units: [px(72, 16, 1, 8), { unit: 'rem', min: 0.5, max: 4.5, step: 0.125, start: 1 }],
      keywords: ['smaller', 'larger'],
    },
    requires: [],
  },
  {
    property: 'font-weight',
    control: {
      type: 'choice',
      options: [
        { value: '400', note: 'Normal, for text that is read.', recommended: true },
        { value: '500', note: 'A little heavier, if the font has it.' },
        { value: '600', note: 'Semibold, for labels and small headings.', recommended: true },
        { value: '700', note: 'Bold, for headings and prices.', recommended: true },
      ],
    },
    requires: [],
  },
  {
    property: 'line-height',
    control: { type: 'number', min: 0.8, max: 2.4, step: 0.05, initial: 1.5 },
    requires: [],
  },
  {
    property: 'text-align',
    control: {
      type: 'choice',
      options: [
        { value: 'start', note: 'Lines begin where reading begins.', recommended: true },
        { value: 'center', note: 'Lines stand in the middle.', recommended: true },
        {
          value: 'end',
          note: 'Lines finish at the far side, as numbers in a table do.',
          recommended: true,
        },
        { value: 'justify', note: 'Words spread out so that every line but the last is full.' },
      ],
    },
    requires: [
      notInline(
        'align-inline',
        'text-align moves lines inside a block. An inline element is only part of a line, so set it on its parent.',
      ),
    ],
  },
  {
    property: 'border-color',
    control: { type: 'color' },
    requires: [
      {
        id: 'color-needs-border',
        kind: 'context',
        when: {
          type: 'computed',
          property: 'border-style',
          is: 'one-of',
          values: ['none', 'hidden'],
        },
        explain: 'There is no border to colour until it has a style.',
        fix: { property: 'border-style', value: 'solid' },
      },
    ],
  },
  {
    property: 'box-shadow',
    control: {
      type: 'choice',
      options: [
        { value: 'none', note: 'No shadow. The box lies flat on the page.', recommended: true },
        {
          value: '0 1px 3px rgb(0 0 0 / 0.2)',
          note: 'Small and close, for a box that lifts a little.',
          recommended: true,
        },
        {
          value: '0 8px 24px rgb(0 0 0 / 0.16)',
          note: 'Wide and soft, for something that floats above the page.',
          recommended: true,
        },
        {
          value: 'inset 0 2px 4px rgb(0 0 0 / 0.2)',
          note: 'Inside the box, which then looks pressed in.',
        },
      ],
    },
    requires: [],
  },
  {
    property: 'width',
    control: size(600, 280),
    requires: [
      notInline(
        'width-inline',
        'Width does nothing on an inline element. Its text decides how wide it is.',
      ),
    ],
  },
  {
    property: 'height',
    control: size(480, 240),
    requires: [
      notInline(
        'height-inline',
        'Height does nothing on an inline element. The line it sits on decides.',
      ),
      {
        id: 'empty-percentage',
        kind: 'context',
        when: { type: 'found', what: 'empty-percentage' },
        explain:
          'A percentage needs a parent with a height of its own. A parent that is only as tall as its content gives nothing to count from, so the browser uses auto instead.',
      },
    ],
  },
  limit('min-width', 600, 200),
  limit('max-width', 800, 360),
  limit('min-height', 480, 120),
  limit('max-height', 480, 120),
  {
    property: 'aspect-ratio',
    control: {
      type: 'choice',
      options: [
        {
          value: 'auto',
          note: 'No shape is set. A picture keeps the one it has.',
          recommended: true,
        },
        { value: '16 / 9', note: 'Wide, like most videos.', recommended: true },
        { value: '4 / 3', note: 'A little wider than it is tall.' },
        { value: '1 / 1', note: 'Square.', recommended: true },
        { value: '3 / 4', note: 'Taller than it is wide, like a portrait.' },
      ],
    },
    requires: [
      {
        id: 'needs-free-size',
        kind: 'context',
        when: { type: 'found', what: 'other-shape' },
        explain:
          'It needs one size that is left to the browser. When width and height are both decided, by you, by a limit or by content that needs more room, the ratio has nothing to do.',
      },
    ],
  },
  {
    property: 'object-fit',
    control: {
      type: 'choice',
      options: [
        { value: 'fill', note: 'Stretches the picture to the shape of its box.' },
        { value: 'cover', note: 'Fills the box and cuts off what does not fit.' },
        { value: 'contain', note: 'Shows the whole picture and leaves the rest of the box empty.' },
      ],
    },
    requires: [],
  },
  {
    property: 'padding',
    control: { type: 'sides', min: 0, max: 80, step: 1 },
    requires: [
      notInline(
        'padding-inline',
        'On an inline element, padding above and below is drawn but moves nothing. Only the left and right sides make room.',
      ),
    ],
  },
  {
    property: 'margin',
    control: { type: 'sides', min: -40, max: 80, step: 1 },
    requires: [
      notInline(
        'margin-inline',
        'On an inline element, margins above and below do nothing. Only the left and right sides make room.',
      ),
    ],
  },
  {
    property: 'margin-bottom',
    control: { type: 'length', units: [px(80, 16, 1, -40)], keywords: [] },
    requires: [
      notInline(
        'margin-inline',
        'On an inline element, margins above and below do nothing. Only the left and right sides make room.',
      ),
    ],
  },
  {
    property: 'margin-trim',
    control: {
      type: 'choice',
      options: [
        { value: 'none', note: 'The children keep all their margins.', recommended: true },
        {
          value: 'block',
          note: 'The first child loses its margin above, the last one its margin below.',
          recommended: true,
        },
        { value: 'block-start', note: 'Only the first child loses its margin above.' },
        { value: 'block-end', note: 'Only the last child loses its margin below.' },
      ],
    },
    requires: [],
  },
  {
    property: 'interpolate-size',
    control: {
      type: 'choice',
      options: [
        {
          value: 'numeric-only',
          note: 'A change to auto jumps. Only changes between two lengths can move.',
          recommended: true,
        },
        {
          value: 'allow-keywords',
          note: 'A change to or from auto can move as well.',
          recommended: true,
        },
      ],
    },
    requires: [],
  },
  { property: 'inline-size', control: size(480, 240), requires: [] },
  {
    property: 'padding-inline-start',
    control: { type: 'length', units: [px(80, 24)], keywords: [] },
    requires: [],
  },
  {
    property: 'padding-inline-end',
    control: { type: 'length', units: [px(80, 8)], keywords: [] },
    requires: [],
  },
  {
    property: 'direction',
    control: {
      type: 'choice',
      options: [
        { value: 'ltr', note: 'Lines start on the left, as in English.' },
        { value: 'rtl', note: 'Lines start on the right, as in Arabic and Hebrew.' },
      ],
    },
    requires: [],
  },
  {
    property: 'writing-mode',
    control: {
      type: 'choice',
      options: [
        { value: 'horizontal-tb', note: 'Lines run across the page, one below the other.' },
        {
          value: 'vertical-rl',
          note: 'Lines run down the page. The next one is to the left, as in Japanese.',
        },
        {
          value: 'vertical-lr',
          note: 'Lines run down the page. The next one is to the right, as in Mongolian.',
        },
      ],
    },
    requires: [],
  },
  {
    property: 'border-width',
    control: { type: 'length', units: [px(40, 4)], keywords: ['thin', 'medium', 'thick'] },
    requires: [
      {
        id: 'needs-border-style',
        kind: 'context',
        when: {
          type: 'computed',
          property: 'border-style',
          is: 'one-of',
          values: ['none', 'hidden'],
        },
        explain: 'A border has no width until it has a style.',
        fix: { property: 'border-style', value: 'solid' },
      },
    ],
  },
  {
    property: 'border-radius',
    control: { type: 'length', units: [px(120, 12), percent(50, 50)], keywords: [] },
    requires: [],
  },
  {
    property: 'box-sizing',
    control: {
      type: 'choice',
      options: [
        {
          value: 'content-box',
          note: 'Width and height set the content only. Padding and border are added outside.',
          recommended: true,
        },
        {
          value: 'border-box',
          note: 'Width and height include padding and border.',
          recommended: true,
        },
      ],
    },
    requires: [
      {
        id: 'needs-padding-or-border',
        kind: 'context',
        when: { type: 'measured', what: 'padding-and-border', atMost: 0 },
        explain:
          'It needs padding or a border. Without them there is nothing to include, so both values give the same size.',
      },
    ],
  },
  {
    property: 'display',
    control: {
      type: 'choice',
      options: [
        {
          value: 'block',
          note: 'Starts on a new line and takes the full width it is offered.',
          recommended: true,
        },
        { value: 'flow-root', note: 'Like block, but the margins of its children stay inside.' },
        { value: 'inline-block', note: 'Sits in a line of text, but keeps its own size.' },
        { value: 'inline', note: 'Flows like words in a sentence. Width and height do nothing.' },
        {
          value: 'flex',
          note: 'Lays its children out in a row or column that can share space.',
          recommended: true,
        },
        { value: 'grid', note: 'Lays its children out in rows and columns.', recommended: true },
        {
          value: 'none',
          note: 'Removes the element. It takes up no space, and screen readers skip it.',
          recommended: true,
        },
      ],
    },
    requires: [],
  },
  {
    property: 'justify-content',
    control: {
      type: 'choice',
      options: [
        {
          value: 'flex-start',
          note: 'All the free space goes after the last item.',
          recommended: true,
        },
        {
          value: 'center',
          note: 'Half goes before the first item, half after the last.',
          recommended: true,
        },
        {
          value: 'space-between',
          note: 'Shared equally between items. The outer edges get none.',
          recommended: true,
        },
        { value: 'flex-end', note: 'All the free space goes before the first item.' },
        {
          value: 'space-around',
          note: 'Each item gets an equal share on both sides, so an outer edge gets half as much.',
        },
        { value: 'space-evenly', note: 'Equal shares everywhere, including the outer edges.' },
      ],
    },
    requires: [
      {
        ...needsContainer(
          'needs-container',
          'It only affects a flex, grid or multi-column container, not an ordinary block.',
          flexOrGrid,
        ),
        limits: 'Multi-column containers also count, but this check does not look for them.',
      },
      {
        id: 'needs-free-space',
        kind: 'context',
        when: { type: 'measured', what: 'free-space', atMost: 0 },
        explain: 'There must be free space left. If the items fill the container, nothing moves.',
      },
    ],
  },
  {
    property: 'align-items',
    control: {
      type: 'choice',
      options: [
        {
          value: 'stretch',
          note: 'Items without a size of their own fill the line.',
          recommended: true,
        },
        {
          value: 'flex-start',
          note: 'Items sit at the start of the cross axis.',
          recommended: true,
        },
        { value: 'center', note: 'Items are centred across the line.', recommended: true },
        { value: 'flex-end', note: 'Items sit at the end of the cross axis.', recommended: true },
        { value: 'baseline', note: 'The first lines of text stand on one line.' },
      ],
    },
    requires: [
      needsContainer(
        'align-items-container',
        'align-items only affects the children of a flex or grid container.',
        flexOrGrid,
      ),
    ],
  },
  {
    property: 'flex-direction',
    control: {
      type: 'choice',
      options: [
        { value: 'row', note: 'The main axis runs along the line of text.', recommended: true },
        { value: 'column', note: 'The main axis runs down the page.', recommended: true },
        { value: 'row-reverse', note: 'A row that starts at the other end.', recommended: true },
        { value: 'column-reverse', note: 'A column that starts at the bottom.' },
      ],
    },
    requires: [
      needsContainer(
        'flex-direction-container',
        'flex-direction only affects a flex container.',
        flex,
      ),
    ],
  },
  {
    property: 'flex-grow',
    control: { type: 'number', min: 0, max: 5, step: 0.25, initial: 0 },
    requires: [
      flexItem('flex-grow-item', 'flex-grow only works on an item of a flex container.'),
      {
        id: 'flex-grow-room',
        kind: 'context',
        when: { type: 'measured', what: 'room', atMost: 0 },
        explain:
          'There must be space left over on the line. Without it there is nothing to grow into.',
      },
    ],
  },
  {
    property: 'flex-shrink',
    control: { type: 'number', min: 0, max: 5, step: 0.25, initial: 1 },
    requires: [
      flexItem('flex-shrink-item', 'flex-shrink only works on an item of a flex container.'),
      {
        id: 'flex-shrink-fits',
        kind: 'context',
        when: { type: 'found', what: 'fits' },
        explain:
          'The items on the line must need more space than there is. When they fit, nothing has to shrink.',
      },
    ],
  },
  {
    property: 'flex-basis',
    control: {
      type: 'length',
      units: [px(400, 160), percent(100, 40), rem(25, 10)],
      keywords: ['auto', 'content'],
    },
    requires: [
      flexItem('flex-basis-item', 'flex-basis only works on an item of a flex container.'),
    ],
  },
  {
    property: 'flex',
    control: {
      type: 'choice',
      options: [
        {
          value: 'initial',
          note: 'Short for 0 1 auto, the normal values. Starts from its own size, can shrink, does not grow.',
          recommended: true,
        },
        {
          value: '1',
          note: 'Short for 1 1 0. Starts from nothing, so the whole line is shared out.',
          recommended: true,
        },
        {
          value: 'auto',
          note: 'Short for 1 1 auto. Starts from its own size and shares what is left.',
          recommended: true,
        },
        {
          value: 'none',
          note: 'Short for 0 0 auto. Keeps its own size, whatever happens.',
          recommended: true,
        },
      ],
    },
    requires: [flexItem('flex-item', 'flex only works on an item of a flex container.')],
  },
  {
    property: 'order',
    control: { type: 'number', min: -3, max: 3, step: 1, initial: 0 },
    requires: [
      {
        ...flexItem('order-item', 'order only works on an item of a flex or grid container.'),
        limits: 'Looks for a grid only in experiments that are about one.',
      },
    ],
  },
  {
    property: 'align-self',
    control: {
      type: 'choice',
      options: [
        { value: 'auto', note: 'Does what align-items of the container says.', recommended: true },
        { value: 'stretch', note: 'Fills the line, if it has no size of its own.' },
        { value: 'flex-start', note: 'Sits at the start of the cross axis.', recommended: true },
        { value: 'center', note: 'Is centred across the line.', recommended: true },
        { value: 'flex-end', note: 'Sits at the end of the cross axis.', recommended: true },
      ],
    },
    requires: [
      {
        ...flexItem(
          'align-self-item',
          'align-self only works on an item of a flex or grid container.',
        ),
        limits: 'Looks for a grid only in experiments that are about one.',
      },
    ],
  },
  {
    property: 'flex-wrap',
    control: {
      type: 'choice',
      options: [
        {
          value: 'nowrap',
          note: 'Everything stays on one line. Items shrink, and stick out when they cannot.',
          recommended: true,
        },
        {
          value: 'wrap',
          note: 'What does not fit moves to a new line.',
          recommended: true,
        },
        {
          value: 'wrap-reverse',
          note: 'Like wrap, but each new line goes on the other side of the one before.',
          recommended: true,
        },
        {
          value: 'balance',
          note: 'Like wrap, but spreads the items evenly over the lines. Not in every browser yet.',
        },
      ],
    },
    requires: [
      needsContainer('flex-wrap-container', 'flex-wrap only affects a flex container.', flex),
    ],
  },
  {
    property: 'flex-line-count',
    control: { type: 'number', min: 1, max: 6, step: 1, initial: 1 },
    requires: [
      needsContainer(
        'flex-line-count-container',
        'flex-line-count only affects a flex container.',
        flex,
      ),
      {
        id: 'flex-line-count-balance',
        kind: 'context',
        when: {
          type: 'computed',
          property: 'flex-wrap',
          is: 'one-of',
          values: ['nowrap', 'wrap', 'wrap-reverse'],
        },
        explain: 'It only works together with flex-wrap: balance.',
        fix: { property: 'flex-wrap', value: 'balance' },
      },
    ],
  },
  {
    property: 'align-content',
    control: {
      type: 'choice',
      options: [
        {
          value: 'stretch',
          note: 'The lines become taller until they fill the container.',
          recommended: true,
        },
        { value: 'flex-start', note: 'The lines stay together at the start.', recommended: true },
        { value: 'center', note: 'The lines stay together in the middle.', recommended: true },
        { value: 'flex-end', note: 'The lines stay together at the end.' },
        {
          value: 'space-between',
          note: 'The free space goes between the lines.',
          recommended: true,
        },
        { value: 'space-around', note: 'Each line gets an equal share on both sides.' },
        { value: 'space-evenly', note: 'Equal shares everywhere, also at the outer edges.' },
      ],
    },
    requires: [
      {
        id: 'align-content-lines',
        kind: 'context',
        when: { type: 'found', what: 'one-line' },
        explain:
          'It moves whole lines, so a flex container must be allowed to have more than one. With flex-wrap: nowrap its only line already fills it.',
        fix: { property: 'flex-wrap', value: 'wrap' },
      },
    ],
  },
  ...['margin-left', 'margin-right'].map((property): PropertyInfo => ({
    property,
    control: { type: 'length', units: [px(80, 16, 1, -40)], keywords: ['auto'] },
    requires: [],
  })),
  ...['row-gap', 'column-gap'].map((property): PropertyInfo => ({
    property,
    control: { type: 'length', units: [px(120, 8), rem(8, 0.5)], keywords: [] },
    requires: [
      needsContainer(
        `${property}-container`,
        `${property} only works in a flex, grid or multi-column container.`,
        flexOrGrid,
      ),
    ],
  })),
  {
    property: 'gap',
    control: { type: 'length', units: [px(120, 8), rem(8, 0.5)], keywords: [] },
    requires: [
      needsContainer(
        'gap-container',
        'gap only works in a flex, grid or multi-column container.',
        flexOrGrid,
      ),
    ],
  },
  tracks('grid-template-columns', [
    {
      value: '64px 64px 64px',
      note: 'Three columns of a fixed size. They stay 64px, however much space there is.',
      recommended: true,
    },
    {
      value: '1fr 1fr 1fr',
      note: 'Three columns that share the width equally, as long as their content fits.',
      recommended: true,
    },
    {
      value: '64px 1fr',
      note: 'The first column stays 64px. The second takes the rest.',
      recommended: true,
    },
    {
      value: 'auto auto auto',
      note: 'Each column starts from its content. What is left over is shared out equally.',
      recommended: true,
    },
  ]),
  tracks('grid-template-rows'),
  tracks('grid-auto-rows', [
    {
      value: 'auto',
      note: 'Each added row is as tall as its content. This is the normal value.',
      recommended: true,
    },
    { value: '64px', note: 'Every added row is 64px, whatever is in it.', recommended: true },
    {
      value: 'minmax(64px, auto)',
      note: 'At least 64px, and taller when the content needs it.',
      recommended: true,
    },
    { value: '40px 80px', note: 'Added rows take turns: 40px, 80px, 40px and so on.' },
  ]),
  tracks('grid-auto-columns'),
  {
    property: 'grid-auto-flow',
    control: {
      type: 'choice',
      options: [
        {
          value: 'row',
          note: 'Fills row by row. An item that does not fit leaves a hole.',
          recommended: true,
        },
        {
          value: 'dense',
          note: 'Row by row as well, but a later item may fill an earlier hole.',
          recommended: true,
        },
        {
          value: 'column',
          note: 'Fills column by column, and adds columns when it needs them.',
          recommended: true,
        },
        { value: 'column dense', note: 'Column by column, and later items may fill holes.' },
      ],
    },
    requires: [gridContainer('grid-auto-flow')],
  },
  {
    property: 'grid-template-areas',
    control: { type: 'areas' },
    requires: [gridContainer('grid-template-areas')],
  },
  ...['grid-template', 'grid'].map((property): PropertyInfo => ({
    property,
    control: {
      type: 'choice',
      options: [
        {
          value: '64px 64px / repeat(3, 1fr)',
          note: 'Two rows of 64px, then a slash and three equal columns.',
          recommended: true,
        },
        { value: 'none', note: 'No template. The browser makes what the items need.' },
      ],
    },
    requires: [gridContainer(property)],
  })),
  ...['column', 'row'].flatMap((way) => [
    line(`grid-${way}`, [
      { value: 'auto', note: `The browser chooses the ${way}.`, recommended: true },
      { value: '2 / 4', note: 'From line 2 to line 4.', recommended: true },
      {
        value: 'span 2',
        note: `Covers two ${way}s, wherever the browser has room.`,
        recommended: true,
      },
      {
        value: '1 / -1',
        note: 'From the first line to the last line of the template.',
        recommended: true,
      },
      { value: '2', note: `Starts at line 2 and covers one ${way}.` },
      { value: '-2 / -1', note: `The last ${way} of the template.` },
    ]),
    ...['start', 'end'].map((side) =>
      line(`grid-${way}-${side}`, [
        { value: 'auto', note: 'The browser decides.' },
        ...['1', '2', '3', '4', '-1'].map((value) => ({ value, note: `Line ${value}.` })),
        { value: 'span 2', note: `Two ${way}s from the other side.` },
      ]),
    ),
  ]),
  line('grid-area', [
    { value: 'auto', note: 'The browser chooses the place.', recommended: true },
    {
      value: '1 / 1 / 3 / 3',
      note: 'First row line, first column line, last row line, last column line.',
      recommended: true,
    },
  ]),
  ...['justify', 'place'].flatMap((name): PropertyInfo[] => {
    const both = name === 'place'
    const where = both ? ', both across and down' : ' from left to right'
    const options = [
      { value: 'stretch', note: 'Fills the cell, if it has no size of its own.' },
      { value: 'start', note: `At the start of the cell${both ? where : ''}.` },
      { value: 'center', note: `In the middle of the cell${both ? where : ''}.` },
      { value: 'end', note: `At the end of the cell${both ? where : ''}.` },
    ].map((option) => ({ ...option, recommended: true }))
    const mixed = both
      ? [{ value: 'start end', note: 'At the top, and at the end of the row.' }]
      : []
    return [
      {
        property: `${name}-items`,
        control: { type: 'choice', options: [...options, ...mixed] },
        requires: [
          both
            ? needsContainer(
                'place-items-container',
                'place-items only affects the children of a flex or grid container.',
                flexOrGrid,
                'grid',
              )
            : gridContainer('justify-items'),
        ],
      },
      {
        property: `${name}-self`,
        control: {
          type: 'choice',
          options: [
            {
              value: 'auto',
              note: `Does what ${name}-items of the container says.`,
              recommended: true,
            },
            ...options,
            ...mixed,
          ],
        },
        requires: [gridItem(`${name}-self`)],
      },
    ]
  }),
]
