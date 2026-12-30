import { expect, test } from 'vitest'
import { distances, freeOnFirstLine } from './free-space'

const container = { left: 0, right: 1000 }
const items = [
  { left: 0, right: 200, top: 10 },
  { left: 216, right: 400, top: 10 },
]
const below = { left: 0, right: 300, top: 80 }

test('free space is what the items and gaps of the first line leave', () => {
  expect(freeOnFirstLine(container, items, 16)).toBe(600)
  expect(freeOnFirstLine(container, [...items, below], 16)).toBe(600)
  expect(freeOnFirstLine({ left: 0, right: 400 }, items, 16)).toBe(0)
  // Nothing can be less than full.
  expect(freeOnFirstLine({ left: 0, right: 390 }, items, 16)).toBe(0)
})

test('distances are measured on every line, also at the edges', () => {
  expect(distances(container, [...items, below])).toEqual([
    { left: 200, right: 216, top: 10 },
    { left: 400, right: 1000, top: 10 },
    { left: 300, right: 1000, top: 80 },
  ])
})
