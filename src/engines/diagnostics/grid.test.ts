import { expect, test } from 'vitest'
import type { Grid, GridAxis, Tracks } from '@/engines/preview/messages'
import { emptyCells, isImplicit, linesOf } from './grid'

const axis = (sizes: number[], change: Partial<GridAxis> = {}) =>
  ({
    lead: 0,
    explicit: sizes.length,
    tracks: sizes.map((size) => ({ size })),
    ...change,
  }) as GridAxis
const grid = (columns: number[], rows: number[], items: [Tracks | null, Tracks | null][]) =>
  ({
    columns: axis(columns),
    rows: axis(rows),
    items: items.map(([columns, rows]) => ({ columns, rows })),
  }) as Grid

test('a cell is empty when no item covers it', () => {
  expect(emptyCells(grid([50, 50], [20, 20], []))).toBe(4)
  // One item covers a whole row, and two are in the same cell.
  const items: [Tracks, Tracks][] = [
    [
      [0, 2],
      [0, 1],
    ],
    [
      [1, 2],
      [1, 2],
    ],
    [
      [1, 2],
      [1, 2],
    ],
  ]
  expect(emptyCells(grid([50, 50], [20, 20], items))).toBe(1)
  // Columns that auto-fit took away have no cells, and an item without a known place covers none.
  expect(
    emptyCells(
      grid(
        [50, 0],
        [20, 20],
        [
          [
            [0, 1],
            [0, 1],
          ],
        ],
      ),
    ),
  ).toBe(1)
  expect(emptyCells(grid([50], [20], [[null, null]]))).toBe(1)
})

test('lines before the template count back from its last line, and there is no line 0', () => {
  const added = axis([10, 10, 10, 10], { lead: 1, explicit: 2 })
  expect(linesOf(added, [0, 1])).toEqual([-4, 1])
  expect(linesOf(added, [1, 4])).toEqual([1, 4])
  expect([0, 1, 2, 3].map((index) => isImplicit(added, index))).toEqual([true, false, false, true])
})
