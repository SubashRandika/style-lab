import { expect, test } from 'vitest'
import { properties } from '@/content/experiments/properties'
import type { Flex, Measured, Measurement } from '@/engines/preview/messages'
import { explain, plainText } from './explain'

const box = (x: number, width: number, y = 0) => ({
  x,
  y,
  width,
  height: 20,
  margin: [0, 0, 0, 0] as Measured['margin'],
})
const measured = (target: Partial<Measured>, rest: Partial<Measurement> = {}): Measurement => ({
  type: 'measured',
  id: 1,
  width: 600,
  height: 400,
  scroll: { x: 0, y: 0 },
  removed: [],
  elements: [],
  available: 600,
  start: 0,
  emptyPercentage: false,
  next: null,
  selected: null,
  overridden: [],
  rules: [],
  inside: null,
  hasText: false,
  container: null,
  layout: null,
  flex: null,
  grid: null,
  targetGrid: null,
  itemOf: null,
  around: null,
  ...rest,
  target: {
    path: '0',
    rect: { x: 0, y: 0, width: 300, height: 20 },
    margin: [0, 0, 0, 0],
    border: [0, 0, 0, 0],
    padding: [0, 0, 0, 0],
    content: { x: 0, y: 0, width: 300, height: 20 },
    undrawable: null,
    overflow: { x: 0, y: 0 },
    computed: { display: 'block' },
    items: [],
    ...target,
  },
})
const say = (property: string, measurement: Measurement) =>
  plainText(
    explain(property, properties.find((one) => one.property === property)!.control, measurement),
  )
const flex = (value: string, more = {}) => ({
  display: 'flex',
  'flex-direction': 'row',
  'column-gap': '10px',
  'justify-content': value,
  ...more,
})

test('justify-content says where the free space went, and counts the gap', () => {
  const items = [box(0, 50), box(125, 50), box(250, 50)]
  expect(say('justify-content', measured({ computed: flex('space-between'), items }))).toBe(
    '130px was left over after the items and gaps. Shared equally between items. The outer edges get none. You see 0px at the left edge, 75px between each pair of items and 0px at the right edge. The space between items includes the 10px gap.',
  )
})

test('flex-start keeps its explanation when the browser reports it as flow-start', () => {
  const items = [box(0, 50), box(60, 50)]
  for (const value of ['flex-start', 'flow-start'])
    expect(say('justify-content', measured({ computed: flex(value), items }))).toContain(
      'All the free space goes after the last item.',
    )
})

test('justify-content uses top and bottom in a column, and never claims unequal space is equal', () => {
  const column = [
    { ...box(0, 50), y: 10 },
    { ...box(0, 50), y: 40 },
    { ...box(0, 50), y: 100 },
  ]
  const text = say(
    'justify-content',
    measured({
      rect: { x: 0, y: 0, width: 300, height: 200 },
      computed: flex('center', { 'flex-direction': 'column', 'row-gap': '0px' }),
      items: column,
    }),
  )
  expect(text).toContain(
    '10px at the top edge, between items from 10px to 40px and 80px at the bottom edge',
  )
})

test('justify-content explains missing, negative and wrapped space', () => {
  const full = [box(0, 145), box(155, 145)]
  expect(say('justify-content', measured({ computed: flex('center'), items: full }))).toMatch(
    /^Nothing is left over/,
  )
  const wide = [box(0, 200), box(210, 200)]
  expect(say('justify-content', measured({ computed: flex('center'), items: wide }))).toBe(
    'The items need 110px more than there is, so there is none to share.',
  )
  const wrapped = [box(0, 200), box(0, 200, 30)]
  expect(say('justify-content', measured({ computed: flex('center'), items: wrapped }))).toMatch(
    /^The items sit on 2 lines/,
  )
  expect(say('justify-content', measured({ items: full }))).toBe('')
})

test('sizes separate the content from padding and border', () => {
  const target = {
    rect: { x: 0, y: 0, width: 300, height: 100 },
    padding: [10, 20, 10, 20] as Measured['padding'],
    border: [1, 1, 1, 1] as Measured['border'],
    content: { x: 21, y: 11, width: 258, height: 78 },
  }
  expect(say('width', measured(target))).toBe(
    'On screen it is 300px wide: 258px of content and 42px of padding and border. Its parent offers 600px.',
  )
  expect(say('width', measured({ ...target, overflow: { x: 12, y: 0 } }))).toContain(
    'Its content sticks out by 12px.',
  )
  const content = { x: 21, y: 11, width: 243, height: 78 }
  expect(say('width', measured({ ...target, content }))).toContain(
    '243px of content and 57px of padding, border and scrollbar.',
  )
  expect(say('height', measured(target))).toContain('78px of content area')
  expect(say('padding', measured(target))).toContain('That leaves 258px by 78px for the content')
})

test('margin reports the real distance to the next element', () => {
  const target = {
    rect: { x: 0, y: 10, width: 300, height: 100 },
    margin: [0, 0, 24, 0] as Measured['margin'],
  }
  const next = box(0, 300, 134)
  expect(say('margin', measured(target, { next }))).toContain(
    'The next element starts 24px below this one.',
  )
})

test('margin names the second margin only when the two are smaller than their sum', () => {
  const target = {
    rect: { x: 0, y: 0, width: 300, height: 100 },
    margin: [0, 0, 24, 0] as Measured['margin'],
  }
  const after = (y: number, above: number) =>
    say(
      'margin-bottom',
      measured(target, { next: { ...box(0, 300, y), margin: [above, 0, 0, 0] } }),
    )
  expect(after(124, 16)).toBe(
    'The margin below is 24px. The next element starts 24px below this one. That element has a margin of 16px above. The space is not the sum of the two, because they have collapsed into one margin.',
  )
  // A grid adds them up, and a floated neighbour can be anywhere.
  for (const y of [140, 170]) expect(after(y, 16)).not.toContain('collapsed')
  expect(after(124, 0)).not.toContain('collapsed')
})

test('limits say which of the two decides, and that the minimum wins', () => {
  const at = (width: number, computed: Record<string, string>) =>
    say(
      'max-width',
      measured({
        rect: { x: 0, y: 0, width: width + 40, height: 50 },
        content: { x: 20, y: 0, width, height: 50 },
        computed: { display: 'block', 'box-sizing': 'content-box', ...computed },
      }),
    )
  expect(at(360, { 'min-width': '200px', 'max-width': '360px' })).toBe(
    'The content is 360px wide, the most that max-width allows. The whole box is 400px wide and 50px tall.',
  )
  expect(at(400, { 'min-width': '400px', 'max-width': '360px' })).toContain(
    'the least that min-width allows. max-width asks for less, but the minimum wins.',
  )
  expect(at(300, { 'min-width': '200px', 'max-width': '360px' })).toContain(
    'so it has not reached a limit.',
  )
  // Without a limit the browser reports words, and 0px is no limit either.
  expect(at(0, { 'min-width': '0px', 'max-width': 'none' })).toContain('has not reached a limit')
  expect(at(320, { 'max-width': '360px', 'box-sizing': 'border-box' })).toContain(
    'The box is 360px wide, the most',
  )
})

test('height says when the browser replaced a percentage with auto', () => {
  expect(say('height', measured({}, { emptyPercentage: true }))).toContain(
    'The browser used auto here.',
  )
  expect(say('height', measured({}))).not.toContain('auto')
})

test('the start of a line is found from direction and writing mode', () => {
  const side = (direction: string, mode: string) =>
    say(
      'padding-inline-start',
      measured({
        padding: [1, 2, 3, 4],
        computed: { display: 'block', direction, 'writing-mode': mode },
      }),
    )
  expect(side('ltr', 'horizontal-tb')).toContain('on the left, so the start padding is there: 4px')
  expect(side('rtl', 'horizontal-tb')).toContain('on the right, so the start padding is there: 2px')
  expect(side('ltr', 'vertical-rl')).toContain('at the top, so the start padding is there: 1px')
  expect(side('rtl', 'vertical-rl')).toContain('at the bottom, so the start padding is there: 3px')
})

test('an element that is not displayed takes no space, whatever is being changed', () => {
  const gone = { rect: { x: 0, y: 0, width: 0, height: 0 }, computed: { display: 'none' } }
  for (const property of ['display', 'width', 'padding'])
    expect(say(property, measured(gone))).toBe('It takes up no space: it is 0px wide and 0px tall.')
})

test('flex-grow says what the item started with and took, and never adds up a wrong share', () => {
  type Item = Flex['lines'][number]['items'][number]
  const item = (path: string, change: Partial<Item>): Item => ({
    path,
    rect: { x: 0, y: 0, width: 100, height: 20 },
    margin: [0, 0, 0, 0],
    base: 100,
    held: null,
    grow: 0,
    shrink: 1,
    auto: 0,
    ...change,
  })
  const line = (room: number | null, ...items: Item[]) =>
    say(
      'flex-grow',
      measured(
        { path: '0.0' },
        {
          around: {
            path: '0',
            rect: { x: 0, y: 0, width: 400, height: 20 },
            content: { x: 0, y: 0, width: 400, height: 20 },
            main: 'right',
            cross: 'down',
            wraps: false,
            gap: 0,
            lineGap: 0,
            loose: room === null,
            lines: [{ items, room, across: null }],
          },
        },
      ),
    )
  const wide = (width: number) => ({ rect: { x: 0, y: 0, width, height: 20 } })
  expect(line(200, item('0.0', { ...wide(300), grow: 1 }))).toBe(
    '200px was left over on its line. The item started at 100px, took 200px of that and is now 300px wide. It is the only item that grows. Any number from 1 up gives the same result.',
  )
  expect(line(200, item('0.0', { ...wide(200), grow: 0.5 }))).toContain(
    'Below 1 it takes only that part of the space. Still free: 100px.',
  )
  expect(
    line(200, item('0.0', { ...wide(250), grow: 3 }), item('0.1', { ...wide(150), grow: 1 })),
  ).toContain('Its share is 3 of 4.')
  expect(line(200, item('0.0', {}))).toContain('With 0 the item takes none of it and stays 100px')
  expect(line(0, item('0.0', { grow: 1 }))).toBe(
    'Nothing is left over on its line. The item is 100px wide.',
  )
  expect(line(null, item('0.0', { grow: 1 }))).toBe('On screen it is 100px wide.')
  expect(
    line(200, item('0.0', { ...wide(120), grow: 1, held: 'max' }), item('0.1', { grow: 1 })),
  ).toContain('cannot get any larger')
  expect(say('flex-grow', measured({}))).toBe('')
})

// ---------------------------------------------------------------- Flexbox

const within = (y: number, height: number) => ({ ...box(0, 50, y), height })
const rowOf = (items: Partial<Measured['items'][number]>[], more = {}) =>
  measured({
    rect: { x: 0, y: 0, width: 300, height: 100 },
    content: { x: 0, y: 0, width: 300, height: 100 },
    computed: flex('normal', { 'flex-wrap': 'nowrap', ...more }),
    items: items.map((item, index) => ({ ...box(index * 60, 50), ...item })),
  })

test('align-items names the space on both sides, and one line stays one line', () => {
  // The two do not overlap, but without wrapping they are on the same line.
  const text = say('align-items', rowOf([within(0, 20), within(80, 20)]))
  expect(text).toContain(
    'The line is 100px tall. Above the items you see from 0px to 80px, and below them from 0px to 80px.',
  )
  expect(
    say('align-items', rowOf([within(0, 20), within(80, 20)], { 'flex-wrap': 'wrap' })),
  ).toContain('sit on 2 lines, and each line does this on its own')
})

test('align-content and gap describe the lines', () => {
  const lines = rowOf([{ x: 0 }, { x: 60 }, { x: 0, y: 70 }], { 'flex-wrap': 'wrap' })
  expect(say('align-content', lines)).toContain(
    'sit on 2 lines. You see 0px above the items, 50px between the lines and 10px below them.',
  )
  expect(say('gap', lines)).toBe(
    'Between the items you see 10px, and between the lines 50px. The gap itself is 10px.',
  )
  expect(say('flex-wrap', lines)).toContain('The 3 items sit on 2 lines.')
})

const itemIn = (item: object, room: number | null, computed = {}) =>
  measured(
    {
      path: '0.1',
      rect: { x: 0, y: 0, width: 40, height: 20 },
      computed: { display: 'block', ...computed },
    },
    {
      around: {
        main: 'right',
        cross: 'down',
        lines: [
          {
            room,
            across: { start: 0, size: 60 },
            items: [
              { path: '0.1', base: 64, held: null, grow: 0, shrink: 1, auto: 0, ...item },
              { path: '0.0', base: 200, held: null, grow: 0, shrink: 1, auto: 0 },
            ].map((one) => ({
              rect: { x: 0, y: 0, width: one.path === '0.1' ? 40 : 160, height: 20 },
              margin: [0, 0, 0, 0],
              ...one,
            })),
          },
        ],
      } as unknown as Measurement['around'],
    },
  )

test('shrinking says what an item gave up, and what stopped it', () => {
  expect(say('flex-shrink', itemIn({}, -64))).toBe(
    'The items on its line need 64px more than there is. The item started at 64px, gave up 24px and is now 40px wide. All items together gave up 64px.',
  )
  expect(say('flex-shrink', itemIn({ held: 'min' }, -80))).toContain('It cannot get any smaller.')
  expect(say('flex-basis', itemIn({ base: 40 }, null))).toContain(
    'The item started at 40px and stayed 40px wide.',
  )
})

test('an item held by its content is not said to be free of limits', () => {
  const own = { 'min-width': 'auto', 'box-sizing': 'content-box' }
  expect(say('min-width', itemIn({ held: 'min' }, -80, own))).toContain(
    'With auto, an item does not get smaller than its content needs.',
  )
  expect(say('min-width', itemIn({}, -80, own))).toContain('it has not reached a limit')
})

test('order compares the HTML with the screen', () => {
  expect(say('order', itemIn({}, 0))).toBe(
    'In the HTML it is item 2 of 2. The browser places it as number 1. Keyboards and screen readers still follow the HTML.',
  )
})

test('align-self and an auto margin say where the space went', () => {
  expect(say('align-self', itemIn({}, 0, { 'align-self': 'flex-start' }))).toContain(
    'Its line is 60px tall and the item is 20px. You see 0px before it and 40px after it',
  )
  expect(say('margin-left', itemIn({ auto: 90 }, 90))).toContain(
    'Auto margins of this item took 90px of the free space.',
  )
})

test('z-index names its level only when it has one, and never as a global depth', () => {
  const at = (position: string, inside: Measurement['inside'] = null, value = '999') =>
    say('z-index', measured({ computed: { position, 'z-index': value } }, { inside }))
  expect(at('relative')).toMatch(/^Its level is 999, and it only counts among its neighbours/)
  expect(at('static', 'flex')).toMatch(/^Its level is 999/)
  expect(at('static')).toMatch(/^It has position: static .* so it has no level\.$/)
  expect(at('relative', null, 'auto')).toMatch(/^It has no level of its own/)
})

test('overflow and opacity say what happens to the content and the box', () => {
  const overflow = (x: number) =>
    say('overflow', measured({ computed: { overflow: 'hidden' }, overflow: { x, y: 0 } }))
  expect(overflow(0)).toContain('Everything in it fits.')
  expect(overflow(40)).toContain('40px')
  expect(overflow(40)).not.toContain('fits.')
  const opacity = (value: string) => say('opacity', measured({ computed: { opacity: value } }))
  expect(opacity('0.55')).toMatch(/drawn at 55%.*stacking context/)
  expect(opacity('1')).not.toContain('stacking context')
})
