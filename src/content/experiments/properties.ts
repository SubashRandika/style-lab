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
const needsContainer = (id: string, explain: string, values: string[]): Rule => ({
  id,
  kind: 'context',
  when: { type: 'computed', property: 'display', is: 'none-of', values },
  explain,
  fix: { property: 'display', value: 'flex' },
})
const flex = ['flex', 'inline-flex']
const flexOrGrid = [...flex, 'grid', 'inline-grid']

const size = (max: number, start: number): Control => ({
  type: 'length',
  units: [px(max, start), percent(), rem(max / 16, start / 16)],
  keywords: ['auto', 'min-content', 'max-content', 'fit-content'],
})

export const properties: PropertyInfo[] = [
  {
    property: 'background-color',
    control: { type: 'color' },
    requires: [],
  },
  { property: 'color', control: { type: 'color' }, requires: [] },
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
    ],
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
        { value: 'stretch', note: 'Items grow to fill the height of their line.' },
        { value: 'flex-start', note: 'Items sit at the start of the cross axis.' },
        { value: 'center', note: 'Items are centred across the line.' },
        { value: 'flex-end', note: 'Items sit at the end of the cross axis.' },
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
        { value: 'row', note: 'The main axis runs along the line of text.' },
        { value: 'column', note: 'The main axis runs down the page.' },
        { value: 'row-reverse', note: 'A row that starts at the other end.' },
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
]
