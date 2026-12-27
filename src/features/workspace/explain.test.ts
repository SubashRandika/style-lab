import { expect, test } from 'vitest'
import { properties } from '@/content/experiments/properties'
import type { Measured, Measurement } from '@/engines/preview/messages'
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
  next: null,
  selected: null,
  overridden: [],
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
  const next = { x: 0, y: 134, width: 300, height: 20 }
  expect(say('margin', measured(target, { next }))).toContain(
    'The next element starts 24px below this one.',
  )
})

test('an element that is not displayed takes no space, whatever is being changed', () => {
  const gone = { rect: { x: 0, y: 0, width: 0, height: 0 }, computed: { display: 'none' } }
  for (const property of ['display', 'width', 'padding'])
    expect(say(property, measured(gone))).toBe('It takes up no space: it is 0px wide and 0px tall.')
})
