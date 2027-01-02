import { expect, test } from 'vitest'
import { readFrameMessage } from './messages'

const box = {
  path: '0.1',
  rect: { x: 0, y: 0, width: 10, height: 10 },
  margin: [0, 0, 0, 0],
  border: [0, 0, 0, 0],
  padding: [0, 0, 0, 0],
  content: { x: 0, y: 0, width: 10, height: 10 },
  undrawable: null,
  overflow: { x: 0, y: 0 },
  computed: { display: 'flex' },
  items: [],
}
const good = {
  type: 'measured',
  id: 1,
  width: 600,
  height: 400,
  scroll: { x: 0, y: 0 },
  removed: ['script'],
  elements: [{ path: '0', tag: 'nav', className: 'a', text: '' }],
  target: box,
  available: 600,
  start: 0,
  next: null,
  selected: null,
  overridden: [],
  emptyPercentage: false,
  container: '0',
  layout: 'flex',
  flex: {
    path: '0',
    rect: box.rect,
    content: box.rect,
    main: 'right',
    cross: 'down',
    wraps: false,
    gap: 8,
    lineGap: null,
    loose: false,
    lines: [
      {
        items: [
          {
            path: '0.0',
            rect: box.rect,
            margin: [0, 0, 0, 0],
            base: 5,
            held: null,
            grow: 1,
            shrink: 1,
            auto: 0,
          },
        ],
        room: 5,
        across: { start: 0, size: 10 },
      },
    ],
  },
  grid: null,
  targetGrid: {
    path: '0',
    rect: box.rect,
    content: box.rect,
    columns: {
      way: 'right',
      gap: null,
      subgrid: false,
      lead: 0,
      explicit: 1,
      names: [['a'], []],
      tracks: [{ start: 0, size: 10 }],
    },
    rows: { way: 'down', gap: 0, subgrid: false, lead: 0, explicit: 0, names: [[]], tracks: [] },
    areas: [{ name: 'a', columns: [0, 1], rows: [0, 1] }],
    loose: false,
    items: [
      {
        path: '0.0',
        rect: box.rect,
        margin: [0, 0, 0, 0],
        columns: [0, 1],
        rows: null,
        auto: [true, false],
        subgrid: false,
      },
    ],
  },
  itemOf: null,
  around: null,
  rules: [{ selector: '.a', within: '', count: 2, own: true }],
  inside: 'flex',
  hasText: true,
}

test('complete messages are accepted', () => {
  expect(readFrameMessage(good)).toBe(good)
  expect(readFrameMessage({ type: 'picked', path: '0.2.1' })).toEqual({
    type: 'picked',
    path: '0.2.1',
  })
})

test('places and scrolling are accepted from a page that is compared', () => {
  const measured = { ...good, rects: [box.rect] }
  expect(readFrameMessage(measured)).toBe(measured)
  const scrolled = { type: 'scrolled', x: 0, y: 120 }
  expect(readFrameMessage(scrolled)).toBe(scrolled)
})

test.each([
  ['nothing', null],
  ['text', 'measured'],
  ['an unknown type', { ...good, type: 'run' }],
  ['a missing part', { ...good, scroll: undefined }],
  ['a number that is not finite', { ...good, width: Infinity }],
  ['text in place of a number', { ...good, available: '600' }],
  ['a side too few', { ...good, target: { ...box, margin: [0, 0, 0] } }],
  ['an unknown reason', { ...good, target: { ...box, undrawable: '<b>' } }],
  ['a computed value that is not text', { ...good, target: { ...box, computed: { a: {} } } }],
  ['too many elements', { ...good, elements: Array(201).fill(good.elements[0]) }],
  ['very long text', { ...good, removed: ['x'.repeat(10_001)] }],
  ['an unknown direction', { ...good, flex: { ...good.flex, main: 'sideways' } }],
  ['an unknown layout', { ...good, layout: 'table' }],
  [
    'an area that ends nowhere',
    { ...good, grid: { ...good.targetGrid, areas: [{ name: 'a', columns: [0], rows: [0, 1] }] } },
  ],
  ['an element without a place', { ...good, rects: [{ x: 0, y: 0, width: 1 }] }],
  ['a rule without a count', { ...good, rules: [{ selector: '.a', within: '', own: true }] }],
  ['an unknown container', { ...good, inside: 'table' }],
  ['a kept line without a value', { ...good, kept: [[['width']]] }],
  ['a computed value that is no text', { ...good, typed: [['width', 50]] }],
  ['a picked element without an address', { ...good, picked: { paths: ['<b>'], page: [] } }],
  ['a container without an address', { ...good, itemOf: '<b>' }],
  ['scrolling without a distance', { type: 'scrolled', x: 0, y: null }],
  ['an address with something else in it', { type: 'picked', path: '0"]' }],
])('a message with %s is ignored', (_, message) => {
  expect(readFrameMessage(message)).toBeUndefined()
})

const layer = { path: null, inside: null, why: ['root element'], z: null, top: false }
const stacking = {
  view: 'stacking',
  nodes: [
    { ...layer, rect: box.rect },
    { ...layer, path: '0', inside: 0, z: 2, rect: box.rect },
  ],
  own: 1,
  rival: { path: '1', front: true, common: 0, mine: 1, theirs: null, agrees: null },
}
const list = { names: ['color'], now: ['red'], plain: null, entries: [], from: null, moves: false }
const cascade = { view: 'cascade', name: 'color', now: 'red', lists: [list], layers: [['a']] }

test('what a view of the X-Ray found is accepted', () => {
  for (const lens of [null, stacking, { ...cascade, declared: ['color'] }]) {
    const message = { ...good, lens }
    expect(readFrameMessage(message)).toBe(message)
  }
})

test.each([
  ['of an unknown view', { ...stacking, view: 'depth' }],
  ['with the name of a built-in', { ...stacking, view: 'constructor' }],
  ['without its parts', { view: 'position' }],
  ['about another view', { ...stacking, view: 'overflow' }],
  ['with a layer that does not exist', { ...stacking, own: 2 }],
  [
    'compared in a layer that does not exist',
    { ...stacking, rival: { ...stacking.rival, mine: 9 } },
  ],
  [
    'with layers in a circle',
    { ...stacking, nodes: stacking.nodes.map((node) => ({ ...node, inside: 1 })) },
  ],
  ['without any layer', { ...stacking, nodes: [], own: 0, rival: null }],
  ['with values that are not text', { ...cascade, declared: [{}] }],
  ['with a missing list', cascade],
])('an X-Ray answer %s is ignored', (_, lens) => {
  expect(readFrameMessage({ ...good, lens })).toBeUndefined()
})

const moved = {
  type: 'moved',
  playing: false,
  at: 120,
  length: 400,
  scroll: { at: 0, most: 0 },
  moves: [
    {
      path: '0.1',
      pseudo: '',
      kind: 'transition',
      name: 'opacity',
      scrolls: false,
      stopped: false,
      delay: 0,
      duration: 400,
      rounds: 1,
      end: 400,
      progress: 0.3,
      round: 0,
      rules: ['.a'],
      lists: [['transition-duration', '0.4s']],
      values: [['opacity', '0.7']],
    },
  ],
}

test('a message about movements is accepted only when it is complete', () => {
  expect(readFrameMessage(moved)).toBe(moved)
  const [one] = moved.moves
  for (const wrong of [
    { ...moved, at: Infinity },
    { ...moved, moves: [{ ...one, path: 'body' }] },
    { ...moved, moves: [{ ...one, kind: 'script' }] },
    { ...moved, moves: [{ ...one, values: [['opacity']] }] },
    { ...moved, moves: Array(201).fill(one) },
  ])
    expect(readFrameMessage(wrong)).toBeUndefined()
})
