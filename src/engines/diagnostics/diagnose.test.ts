import { expect, test } from 'vitest'
import type { Measured, Measurement } from '@/engines/preview/messages'
import { diagnose, suggest, type Subject } from './diagnose'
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

test('grid space is measured from its columns', () => {
  const grid = { display: 'grid', 'grid-template-columns': '100px 100px' }
  expect(measureFlow(box({}, grid))!.free).toBe(180)
})

test('a working style has no problems', () => {
  expect(ids('.a { justify-content: center }')).toEqual([])
})

test('each reason is found', () => {
  expect(ids('.a { justify-content: center')).toEqual(['unclosed'])
  expect(ids('.a { justify-content: nope }')).toEqual(['invalid:justify-content'])
  expect(ids('.a { widht: 1px }')).toEqual(['unknown:widht'])
  expect(ids('', measurement(null))).toEqual(['no-target'])
  expect(ids('', measurement(box({}, { display: 'block' })))).toEqual(['container'])
  expect(ids('', measurement(box({}, { display: 'none' })))).toEqual(['hidden'])
  const full = box({ rect: { x: 10, y: 0, width: 240, height: 50 } })
  expect(ids('', measurement(full))).toEqual(['space'])
  expect(ids('', measurement(box({ padding: [0, 0, 0, 0] })))).toEqual(['edges'])
  expect(ids('', measurement(box(), [{ name: 'gap', by: '#b' }]))).toEqual(['overridden:gap'])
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
