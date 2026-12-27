import type { Measurement } from '@/engines/preview/messages'
import { changeIn, findItem, leftOver, sizeOf } from './flex'
import { measureAcross, measureFlow } from './flow'
import { freeSpace } from './grid'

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
  share: [
    'Share of the parent’s width',
    ({ target, available }) => [(target.rect.width / available) * 100],
  ],
} satisfies Record<string, [string, (measurement: Found) => number[]]>

type Found = Measurement & { target: NonNullable<Measurement['target']> }
export type Measure = keyof typeof MEASURES
export const measures = Object.keys(MEASURES) as Measure[]
export const measureName = (what: Measure) => MEASURES[what][0]

const UNITS: Partial<Record<Measure, string>> = {
  share: '%',
  grown: '%',
  lines: '',
  columns: '',
  rows: '',
}
export const withUnit = (what: Measure, size: number) =>
  `${Math.round(size * 10) / 10}${UNITS[what] ?? 'px'}`

/** The measured sizes, or none when there is nothing to measure. */
export const sizesOf = (what: Measure, measurement: Measurement): number[] =>
  measurement.target ? MEASURES[what][1](measurement as Found) : []

export type Goal = { what: Measure; is: 'exactly' | 'at-least' | 'at-most'; value: number }

export const goalText = ({ what, is, value }: Goal) =>
  `${measureName(what)}: ${is === 'exactly' ? '' : `${is.replace('-', ' ')} `}${withUnit(what, value)}`

/** Browsers round sizes to parts of a pixel. */
const CLOSE = 0.5

/** Checks the result on screen, never the code, so every way of getting there counts. */
export function checkGoal({ what, is, value }: Goal, measurement: Measurement) {
  const sizes = sizesOf(what, measurement)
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
