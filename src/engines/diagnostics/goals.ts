import type { Grid, GridAxis, Measurement } from '@/engines/preview/messages'
import { changeIn, findItem, leftOver, sizeOf } from './flex'
import { measureAcross, measureFlow } from './flow'
import { cellOf, emptyCells, freeSpace, linesOf, spaceAround } from './grid'

const apart = (tracks: GridAxis['tracks'] = []) => {
  const there = tracks.filter(({ size }) => size > 0).sort((a, b) => a.start - b.start)
  return there.slice(1).map((one, i) => one.start - there[i]!.start - there[i]!.size)
}
const aroundItems = (grid: Grid | null) =>
  grid?.items.flatMap((item) => {
    const cell = cellOf(grid, item)
    return cell ? [spaceAround(cell, item.rect)] : []
  }) ?? []
/** The number of the line where the target starts or ends in the grid it is an item of. */
function lineOf({ target, targetGrid }: Found, axis: 'columns' | 'rows', side: 0 | 1) {
  const tracks = targetGrid?.items.find(({ path }) => path === target.path)?.[axis]
  return tracks ? [linesOf(targetGrid![axis], tracks)[side]] : []
}

/** A selector that the browser does not understand picks nothing. */
const picks = ({ picked }: Found, which: (path: string) => boolean) =>
  picked === undefined ? [] : [(picked?.paths ?? []).filter(which).length]

/** What a task or a prediction can be about: its name, and how to read it from a measurement. */
const MEASURES = {
  width: ['Width on screen', ({ target }) => [target.rect.width]],
  height: ['Height on screen', ({ target }) => [target.rect.height]],
  'content-width': ['Width of the content', ({ target }) => [target.content.width]],
  padding: ['Padding on every side', ({ target }) => target.padding],
  'padding-left': ['Padding on the left', ({ target }) => [target.padding[3]]],
  'padding-right': ['Padding on the right', ({ target }) => [target.padding[1]]],
  border: ['Border on every side', ({ target }) => target.border],
  margin: ['Margin on every side', ({ target }) => target.margin],
  gap: [
    'Space before the next element',
    ({ target: { rect }, next }) => (next ? [next.y - rect.y - rect.height] : []),
  ],
  overflow: [
    'Content that sticks out',
    ({ target: { overflow } }) => [Math.max(overflow.x, overflow.y)],
  ],
  'off-centre': [
    'Distance from the middle',
    ({ target: { rect }, start, available }) => [
      Math.abs(rect.x + rect.width / 2 - start - available / 2),
    ],
  ],
  grown: [
    'Share of the free space it took',
    ({ target, around }) => {
      const found = findItem(around, target.path)
      if (!found?.line.room) return []
      return [(changeIn(found.flex, found.item) / found.line.room) * 100]
    },
  ],
  'left-over': [
    'Free space that is left',
    ({ target, around }) => {
      const found = findItem(around, target.path)
      const left = found && leftOver(found.flex, found.line)
      return typeof left === 'number' ? [left] : []
    },
  ],
  uneven: [
    'Difference between the largest and the smallest item',
    ({ target, around }) => {
      const found = findItem(around, target.path)
      if (!found) return []
      const sizes = found.line.items.map((item) => sizeOf(found.flex, item))
      return [Math.max(...sizes) - Math.min(...sizes)]
    },
  ],
  between: ['Space between the items', ({ target }) => measureFlow(target)?.apart ?? []],
  before: [
    'Space before the first item',
    ({ target }) => {
      const flow = measureFlow(target)
      return flow ? [flow.before] : []
    },
  ],
  'items-off-centre': [
    'Distance of the items from the middle',
    ({ target }) => {
      const flow = measureFlow(target)
      return flow ? [Math.abs(flow.before - flow.after) / 2] : []
    },
  ],
  lines: [
    'Lines of items',
    ({ target }) => {
      const flow = measureFlow(target)
      return flow ? [flow.lines] : []
    },
  ],
  'above-lines': [
    'Space above the first line',
    ({ target }) => {
      const across = measureAcross(target)
      return across ? [across.before] : []
    },
  ],
  'below-lines': [
    'Space below the last line',
    ({ target }) => {
      const across = measureAcross(target)
      return across ? [across.after] : []
    },
  ],
  'between-lines': [
    'Space between the lines',
    ({ target }) => measureAcross(target)?.between ?? [],
  ],
  'off-line': [
    'Distance of each item from the middle of the line',
    ({ target }) =>
      (measureAcross(target)?.beside ?? []).map(([before, after]) => Math.abs(before - after) / 2),
  ],
  'margin-left': ['Margin on the left', ({ target }) => [target.margin[3]]],
  'from-top': [
    'Distance from the top of its container',
    ({ target, around }) => (around ? [target.rect.y - around.content.y] : []),
  ],
  // A track that auto-fit took away is still there, without a size.
  columns: [
    'Columns',
    ({ targetGrid }) =>
      targetGrid ? [targetGrid.columns.tracks.filter(({ size }) => size > 0).length] : [],
  ],
  rows: [
    'Rows',
    ({ targetGrid }) =>
      targetGrid ? [targetGrid.rows.tracks.filter(({ size }) => size > 0).length] : [],
  ],
  'first-column': [
    'Width of the first column',
    ({ targetGrid }) => targetGrid?.columns.tracks.slice(0, 1).map(({ size }) => size) ?? [],
  ],
  'beside-columns': [
    'Width that no column uses',
    ({ targetGrid }) => {
      const free = targetGrid && freeSpace(targetGrid, targetGrid.columns)
      return typeof free === 'number' ? [free] : []
    },
  ],
  'column-difference': [
    'Difference between the widest and the narrowest column',
    ({ targetGrid }) => {
      const sizes = targetGrid?.columns.tracks.map(({ size }) => size).filter(Boolean) ?? []
      return sizes.length > 0 ? [Math.max(...sizes) - Math.min(...sizes)] : []
    },
  ],
  'first-share': [
    'Share of the first column in all columns',
    ({ targetGrid }) => {
      const sizes = targetGrid?.columns.tracks.map(({ size }) => size) ?? []
      const all = sizes.reduce((sum, size) => sum + size, 0)
      return all > 0 ? [(sizes[0]! / all) * 100] : []
    },
  ],
  'space-between-columns': [
    'Space between the columns',
    ({ targetGrid }) => apart(targetGrid?.columns.tracks),
  ],
  'space-between-rows': [
    'Space between the rows',
    ({ targetGrid }) => apart(targetGrid?.rows.tracks),
  ],
  'columns-off-centre': [
    'Distance of the columns from the middle',
    ({ targetGrid }) => {
      const tracks = targetGrid?.columns.tracks ?? []
      if (!targetGrid || tracks.length === 0) return []
      const { content } = targetGrid
      const start = Math.min(...tracks.map((track) => track.start))
      const end = Math.max(...tracks.map((track) => track.start + track.size))
      return [Math.abs((start + end) / 2 - content.x - content.width / 2)]
    },
  ],
  'row-height': [
    'Height of each row',
    ({ targetGrid }) => targetGrid?.rows.tracks.map(({ size }) => size) ?? [],
  ],
  'first-row': [
    'Height of the first row',
    ({ targetGrid }) => targetGrid?.rows.tracks.slice(0, 1).map(({ size }) => size) ?? [],
  ],
  'shared-rows': [
    'Rows shared with the grid around it',
    ({ targetGrid }) =>
      targetGrid ? [targetGrid.rows.subgrid ? targetGrid.rows.tracks.length : 0] : [],
  ],
  'empty-cells': ['Empty cells', ({ targetGrid }) => (targetGrid ? [emptyCells(targetGrid)] : [])],
  'second-item-rows': [
    'Rows that the second item covers',
    ({ targetGrid }) => {
      const rows = targetGrid?.items[1]?.rows
      return rows ? [rows[1] - rows[0]] : []
    },
  ],
  'item-width': [
    'Width of the first item',
    ({ targetGrid }) => targetGrid?.items.slice(0, 1).map(({ rect }) => rect.width) ?? [],
  ],
  'off-cell-centre': [
    'Distance of each item from the middle of its cell',
    ({ targetGrid }) =>
      aroundItems(targetGrid).flatMap(([left, right, top, bottom]) => [
        Math.abs(left - right) / 2,
        Math.abs(top - bottom) / 2,
      ]),
  ],
  'room-in-cell': [
    'Space that each item leaves in its cell',
    ({ targetGrid }) =>
      aroundItems(targetGrid).flatMap(([left, right, top, bottom]) => [left + right, top + bottom]),
  ],
  'column-from': ['Starts at column line', (found) => lineOf(found, 'columns', 0)],
  'column-to': ['Ends at column line', (found) => lineOf(found, 'columns', 1)],
  'row-from': ['Starts at row line', (found) => lineOf(found, 'rows', 0)],
  'row-to': ['Ends at row line', (found) => lineOf(found, 'rows', 1)],
  share: [
    'Share of the parent’s width',
    ({ target, available }) => [(target.rect.width / available) * 100],
  ],
  picked: ['Elements picked', (found) => picks(found, () => true)],
  wanted: ['Picked as the task asks', (found, of) => picks(found, (path) => of.includes(path))],
  unwanted: ['Picked as well', (found, of) => picks(found, (path) => !of.includes(path))],
} satisfies Record<string, [string, Read]>

type Found = Measurement & { target: NonNullable<Measurement['target']> }
type Read = (measurement: Found, of: string[]) => number[]
export type Measure = keyof typeof MEASURES
export const measures = Object.keys(MEASURES) as Measure[]
export const measureName = (what: Measure) => MEASURES[what][0]

const UNITS: Partial<Record<Measure, string>> = {
  share: '%',
  grown: '%',
  lines: '',
  columns: '',
  rows: '',
  'first-share': '%',
  'shared-rows': '',
  'empty-cells': '',
  'second-item-rows': '',
  'column-from': '',
  'column-to': '',
  'row-from': '',
  'row-to': '',
  picked: '',
  wanted: '',
  unwanted: '',
}
export const withUnit = (what: Measure, size: number) =>
  `${Math.round(size * 10) / 10}${UNITS[what] ?? 'px'}`

/** The measured sizes, or none when there is nothing to measure. */
export const sizesOf = (what: Measure, measurement: Measurement, of: string[] = []): number[] =>
  measurement.target ? (MEASURES[what][1] as Read)(measurement as Found, of) : []

export type Goal = {
  what: Measure
  is: 'exactly' | 'at-least' | 'at-most'
  value: number
  /** Addresses of the elements that should be picked. */
  of?: string[]
}

export const goalText = ({ what, is, value }: Goal) =>
  `${measureName(what)}: ${is === 'exactly' ? '' : `${is.replace('-', ' ')} `}${withUnit(what, value)}`

/** Browsers round sizes to parts of a pixel. */
const CLOSE = 0.5

/** Checks the result on screen, never the code, so every way of getting there counts. */
export function checkGoal({ what, is, value, of }: Goal, measurement: Measurement) {
  const sizes = sizesOf(what, measurement, of)
  const met =
    sizes.length > 0 &&
    sizes.every((size) =>
      is === 'exactly'
        ? Math.abs(size - value) <= CLOSE
        : is === 'at-least'
          ? size >= value - CLOSE
          : size <= value + CLOSE,
    )
  return { met, now: [...new Set(sizes.map((size) => withUnit(what, size)))].join(', ') }
}

export type Change = 'more' | 'same' | 'less'

/** What a change did to one size. Undefined when it could not be measured both times. */
export function changeOf(what: Measure, before: Measurement, after: Measurement) {
  const [from] = sizesOf(what, before)
  const [to] = sizesOf(what, after)
  if (from === undefined || to === undefined) return
  const change: Change = Math.abs(to - from) <= CLOSE ? 'same' : to > from ? 'more' : 'less'
  return { from, to, change }
}
