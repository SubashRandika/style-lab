import { expect, test } from 'vitest'
import type { Measured } from '@/engines/preview/messages'
import { checkGoal, goalText, type Goal } from './goals'

const box = {
  rect: { x: 0, y: 0, width: 300.3, height: 80 },
  padding: [24, 24, 20, 24],
  border: [4, 4, 4, 4],
} as Measured
const met = (goal: Goal) => checkGoal(goal, box).met

test('a goal is met by the measured result, with room for rounding only', () => {
  expect(met({ what: 'width', is: 'exactly', value: 300 })).toBe(true)
  expect(met({ what: 'width', is: 'exactly', value: 301 })).toBe(false)
  expect(met({ what: 'height', is: 'at-most', value: 80 })).toBe(true)
  expect(met({ what: 'height', is: 'at-most', value: 79 })).toBe(false)
  expect(met({ what: 'border', is: 'exactly', value: 4 })).toBe(true)
})

test('a goal for every side needs every side, and shows the different sizes', () => {
  const goal: Goal = { what: 'padding', is: 'at-least', value: 24 }
  expect(checkGoal(goal, box)).toEqual({ met: false, now: '24px, 20px' })
  expect(goalText(goal)).toBe('Padding on every side: at least 24px')
})
