import { expect, test } from 'vitest'
import type { Measured, Measurement } from '@/engines/preview/messages'
import { diagnose, invalidValue, suggest, type Subject } from './diagnose'
import { measureFlow } from './flow'

const accepts = (property: string, value: string) =>
  property !== 'widht' && !['nope', 'centre'].includes(value)
const box = (change: Partial<Measured> = {}, computed = {}): Measured => ({
  path: '0',
  rect: { x: 10, y: 0, width: 420, height: 50 },
  margin: [0, 0, 0, 0],
  border: [0, 0, 0, 0],
  padding: [0, 10, 0, 10],
  content: { x: 20, y: 0, width: 400, height: 50 },
  undrawable: null,
  overflow: { x: 0, y: 0 },
  computed: { display: 'flex', 'flex-direction': 'row', 'column-gap': '20px', ...computed },
  items: [
    { x: 20, y: 0, width: 100, height: 50, margin: [0, 0, 0, 0] },
    { x: 320, y: 10, width: 90, height: 20, margin: [0, 10, 0, 0] },
  ],
  ...change,
})
const measurement = (target: Measured | null, overridden: Measurement['overridden'] = []) =>
  ({ type: 'measured', target, overridden }) as Measurement
const subjects: Subject[] = [
  {
    property: 'justify-content',
    known: ['center', 'flex-start'],
    requires: [
      {
        id: 'container',
        when: { type: 'computed', property: 'display', is: 'none-of', values: ['flex', 'grid'] },
        explain: 'needs a container',
        fix: { property: 'display', value: 'flex' },
      },
      {
        id: 'space',
        when: { type: 'measured', what: 'free-space', atMost: 0 },
        explain: 'needs space',
      },
      {
        id: 'edges',
        when: { type: 'measured', what: 'padding-and-border', atMost: 0 },
        explain: 'needs padding or a border',
      },
    ],
  },
]
const ids = (css: string, at = measurement(box())) =>
  diagnose(css, '.a', subjects, at, accepts).map(({ id }) => id)

test('free space is what the items and gaps leave over', () => {
  expect(measureFlow(box())).toEqual({
    axis: 'x',
    free: 180,
    before: 0,
    between: [200],
    apart: [200],
    after: 0,
    gap: 20,
    lines: 1,
  })
  expect(measureFlow(box({}, { 'column-gap': '10%' }))!.gap).toBe(40)
  expect(measureFlow(box({}, { display: 'block' }))).toBeUndefined()
  expect(measureFlow(box({ items: [] }))).toBeUndefined()
})

test('a column is measured downwards, and wrapped lines are counted', () => {
  const stacked = [
    { x: 20, y: 0, width: 100, height: 20, margin: [0, 0, 0, 0] as Measured['margin'] },
    { x: 20, y: 30, width: 100, height: 20, margin: [0, 0, 0, 0] as Measured['margin'] },
  ]
  const column = measureFlow(
    box({ items: stacked }, { 'flex-direction': 'column', 'row-gap': '10px' }),
  )
  expect(column).toMatchObject({ axis: 'y', free: 0, between: [10], lines: 1 })
  expect(measureFlow(box({ items: stacked }))!.lines).toBe(2)
})

test('a row runs down the page when the text does', () => {
  const upright = { 'writing-mode': 'vertical-rl', 'row-gap': '5px' }
  expect(measureFlow(box({}, upright))).toMatchObject({ axis: 'y', gap: 20 })
  const column = { ...upright, 'flex-direction': 'column' }
  expect(measureFlow(box({}, column))).toMatchObject({ axis: 'x', gap: 5 })
})

test('an item property needs a flex container around the item, and space on its line', () => {
  const grow = (when: Subject['requires'][number]['when'], at: Partial<Measurement>) =>
    diagnose(
      '',
      '.a',
      [{ property: 'flex-grow', known: [], requires: [{ id: 'x', when, explain: '' }] }],
      { ...measurement(box()), ...at },
      accepts,
    ).length > 0
  const parent = { type: 'found', what: 'no-flex-parent' } as const
  expect(grow(parent, { itemOf: null })).toBe(true)
  expect(grow(parent, { itemOf: '' })).toBe(false)
  const room = { type: 'measured', what: 'room', atMost: 0 } as const
  const around = (left: number | null) =>
    ({ lines: [{ items: [{ path: '0' }], room: left }] }) as unknown as Measurement['around']
  expect(grow(room, { around: around(0) })).toBe(true)
  expect(grow(room, { around: around(20) })).toBe(false)
  // Unknown is not the same as nothing.
  expect(grow(room, { around: around(null) })).toBe(false)
  expect(grow(room, { around: null })).toBe(false)
})

test('shrinking needs too little space, and align-content needs a second line', () => {
  const found = (what: 'fits' | 'one-line', at: Partial<Measurement>, computed = {}) =>
    diagnose(
      '',
      '.a',
      [
        {
          property: 'flex-shrink',
          known: [],
          requires: [{ id: 'x', when: { type: 'found', what }, explain: '' }],
        },
      ],
      { ...measurement(box({}, computed)), ...at },
      accepts,
    ).length > 0
  const around = (room: number | null) =>
    ({ lines: [{ items: [{ path: '0' }], room }] }) as unknown as Measurement['around']
  expect(found('fits', { around: around(0) })).toBe(true)
  expect(found('fits', { around: around(-1) })).toBe(false)
  expect(found('fits', { around: around(null) })).toBe(false)
  expect(found('one-line', {}, { 'flex-wrap': 'nowrap' })).toBe(true)
  expect(found('one-line', {}, { 'flex-wrap': 'wrap' })).toBe(false)
  expect(found('one-line', {}, { 'flex-wrap': 'nowrap', display: 'block' })).toBe(false)
})

test('placing in a grid needs a grid around the item, and the first reason is the only one', () => {
  const when = { type: 'found', what: 'no-grid-parent' } as const
  const requires = [{ id: 'item', when, explain: 'needs a grid around it' }]
  const say = (targetGrid: object | null) =>
    diagnose(
      '.a { grid-column: 2; grid-row: 1 }',
      '.a',
      ['grid-column', 'grid-row'].map((property) => ({ property, known: [], requires })),
      { ...measurement(box()), targetGrid } as Measurement,
      accepts,
    ).map(({ message }) => message)
  expect(say(null)).toEqual(['needs a grid around it'])
  expect(say({ path: '', items: [{ path: '1' }] })).toEqual(['needs a grid around it'])
  expect(say({ path: '', items: [{ path: '0' }] })).toEqual([])
})

test('grid space is measured from its columns', () => {
  const grid = { display: 'grid', 'grid-template-columns': '100px 100px' }
  expect(measureFlow(box({}, grid))!.free).toBe(180)
})

test('z-index needs a position, or a flex or grid container around the element', () => {
  const zIndex: Subject[] = [
    {
      property: 'z-index',
      known: [],
      requires: [
        { id: 'place', when: { type: 'found', what: 'not-positioned' }, explain: 'needs a place' },
      ],
    },
  ]
  const found = (position: string, inside: Measurement['inside']) =>
    diagnose(
      '.a { z-index: 5 }',
      '.a',
      zIndex,
      { ...measurement(box({}, { position })), inside },
      accepts,
    ).map(({ id }) => id)
  expect(found('static', null)).toEqual(['place'])
  expect(found('static', 'grid')).toEqual([])
  expect(found('relative', null)).toEqual([])
})

test('a working style has no problems', () => {
  expect(ids('.a { justify-content: center }')).toEqual([])
})

test('each reason is found', () => {
  expect(ids('.a { justify-content: center')).toEqual(['unclosed'])
  expect(ids('.a { justify-content: nope }')).toEqual(['invalid:justify-content'])
  expect(ids('.a { widht: 1px }')).toEqual(['unknown:widht'])
  expect(invalidValue('width', '1px gap: 2px', []).message).toContain('a semicolon is probably')
  expect(invalidValue('width', '1', []).message).toContain('the unit')
  expect(ids('', measurement(null))).toEqual(['no-target'])
  expect(ids('', measurement(box({}, { display: 'block' })))).toEqual(['container'])
  expect(ids('', measurement(box({}, { display: 'none' })))).toEqual(['hidden'])
  const full = box({ rect: { x: 10, y: 0, width: 240, height: 50 } })
  expect(ids('', measurement(full))).toEqual(['space'])
  expect(ids('', measurement(box({ padding: [0, 0, 0, 0] })))).toEqual(['edges'])
  expect(ids('', measurement(box(), [{ name: 'gap', by: '#b' }]))).toEqual(['overridden:gap'])
})

test('a map the browser refuses gets the rules for a map', () => {
  const [problem] = diagnose('.a { grid-template-areas: nope }', '.a', [], undefined, accepts)
  expect(problem!.message).toContain('every area must be a rectangle')
})

test('a misspelt value gets a suggestion only when one is close', () => {
  expect(suggest('centre', ['center', 'flex-start'])).toBe('center')
  expect(suggest('space-betwen', ['space-between', 'space-around'])).toBe('space-between')
  expect(suggest('banana', ['center', 'flex-start'])).toBeUndefined()
  expect(suggest('center', ['center'])).toBeUndefined()
  expect(
    diagnose('.a { justify-content: centre }', '.a', subjects, undefined, accepts)[0]!.fix,
  ).toEqual({ property: 'justify-content', value: 'center' })
})

test('a control for a property that this browser lacks is not called a spelling mistake', () => {
  const one: Subject = { property: 'widht', known: [], requires: [] }
  const said = (list: Subject[]) =>
    diagnose('.a { widht: 1px }', '.a', list, undefined, accepts).map(({ message }) => message)
  expect(said([one])).toEqual(['This browser does not have widht, so it ignores the declaration.'])
  expect(said(subjects)[0]).toContain('misspelt, or too new')
})

test('a percentage height with nothing to count from, and a shape the box did not get', () => {
  const rule = (what: 'empty-percentage' | 'other-shape'): Subject[] => [
    {
      property: 'height',
      known: [],
      requires: [{ id: what, when: { type: 'found', what }, explain: '' }],
    },
  ]
  const found = (what: 'empty-percentage' | 'other-shape', at: Measurement) =>
    diagnose('', '.a', rule(what), at, accepts).length > 0
  expect(found('empty-percentage', { ...measurement(box()), emptyPercentage: true })).toBe(true)
  expect(found('empty-percentage', { ...measurement(box()), emptyPercentage: false })).toBe(false)

  const shape = (ratio: string, sizing = 'content-box') =>
    found('other-shape', measurement(box({}, { 'aspect-ratio': ratio, 'box-sizing': sizing })))
  // The content area is 400 by 50, the whole box 420 by 50.
  expect(shape('8 / 1')).toBe(false)
  expect(shape('8')).toBe(false)
  expect(shape('8 / 1', 'border-box')).toBe(true)
  expect(shape('1 / 1')).toBe(true)
  // A picture keeps its own shape with auto, so there is nothing to compare.
  expect(shape('auto')).toBe(false)
  expect(shape('auto 1 / 1')).toBe(false)
})
