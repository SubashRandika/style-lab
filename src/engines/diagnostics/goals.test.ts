import { expect, test } from 'vitest'
import type { Measurement } from '@/engines/preview/messages'
import { changeOf, checkGoal, goalText, type Goal } from './goals'

const page = {
  start: 24,
  available: 552,
  next: { x: 24, y: 120, width: 552, height: 24, margin: [0, 0, 0, 0] },
  target: {
    rect: { x: 149.9, y: 24, width: 300.3, height: 80 },
    padding: [24, 24, 20, 24],
    border: [4, 4, 4, 4],
    overflow: { x: 0, y: 6 },
  },
} as unknown as Measurement
const met = (goal: Goal) => checkGoal(goal, page).met

test('a goal is met by the measured result, with room for rounding only', () => {
  expect(met({ what: 'width', is: 'exactly', value: 300 })).toBe(true)
  expect(met({ what: 'width', is: 'exactly', value: 301 })).toBe(false)
  expect(met({ what: 'height', is: 'at-most', value: 80 })).toBe(true)
  expect(met({ what: 'height', is: 'at-most', value: 79 })).toBe(false)
  expect(met({ what: 'border', is: 'exactly', value: 4 })).toBe(true)
  expect(met({ what: 'gap', is: 'exactly', value: 16 })).toBe(true)
  expect(met({ what: 'off-centre', is: 'exactly', value: 0 })).toBe(true)
})

test('a goal for every side needs every side, and shows the different sizes', () => {
  const goal: Goal = { what: 'padding', is: 'at-least', value: 24 }
  expect(checkGoal(goal, page)).toEqual({ met: false, now: '24px, 20px' })
  expect(goalText(goal)).toBe('Padding on every side: at least 24px')
})

test('a share is a percentage, and nothing to measure never counts as solved', () => {
  const goal: Goal = { what: 'share', is: 'exactly', value: 75 }
  expect(goalText(goal)).toBe('Share of the parent’s width: 75%')
  expect(checkGoal(goal, page)).toEqual({ met: false, now: '54.4%' })
  expect(checkGoal({ what: 'gap', is: 'at-most', value: 9 }, { ...page, next: null }).met).toBe(
    false,
  )
  expect(checkGoal(goal, { ...page, target: null }).met).toBe(false)
})

test('a change is more, less or the same, and rounding is not a change', () => {
  const wide = (width: number) =>
    ({
      ...page,
      target: { ...page.target, rect: { x: 0, y: 0, width, height: 80 } },
    }) as Measurement
  expect(changeOf('width', wide(100), wide(140))).toEqual({ from: 100, to: 140, change: 'more' })
  expect(changeOf('width', wide(100), wide(60))?.change).toBe('less')
  expect(changeOf('width', wide(100), wide(100.3))?.change).toBe('same')
  expect(changeOf('width', wide(100), { ...page, target: null })).toBeUndefined()
})
