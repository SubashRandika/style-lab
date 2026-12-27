import type { Grid, GridAxis, GridItem, Rect, Tracks } from '@/engines/preview/messages'

const round = (number: number) => Math.round(number * 100) / 100

/**
 * The number of the line before a track, as CSS counts. Line 1 is where the template starts, there
 * is no line 0, and lines before it count back from the last line of the template.
 */
export const lineBefore = ({ lead, explicit }: GridAxis, index: number) =>
  index < lead ? index - lead - explicit - 1 : index - lead + 1

export const isImplicit = ({ lead, explicit }: GridAxis, index: number) =>
  index < lead || index >= lead + explicit

/** Between which lines something is. */
export const linesOf = (axis: GridAxis, [from, to]: Tracks) =>
  [lineBefore(axis, from), lineBefore(axis, to)] as const

export const isLevel = ({ way }: GridAxis) => way === 'right' || way === 'left'

/** Space along an axis that no track and no gap uses. Negative when the tracks do not fit. */
export function freeSpace(grid: Grid, axis: GridAxis) {
  if (axis.gap === null) return null
  const size = grid.content[isLevel(axis) ? 'width' : 'height']
  const sorted = [...axis.tracks].sort((a, b) => a.start - b.start)
  return round(
    sorted.reduce((rest, track, index) => {
      const before = sorted[index - 1]
      const apart = before ? track.start - before.start - before.size : 0
      return rest - track.size - Math.min(axis.gap!, Math.max(0, apart))
    }, size),
  )
}

/** The part of the page between the lines an item is placed on. */
export function cellOf(grid: Grid, { columns, rows }: GridItem): Rect | null {
  if (!columns || !rows) return null
  const span = ({ tracks }: GridAxis, [from, to]: Tracks) => {
    const covered = tracks.slice(from, to)
    const start = Math.min(...covered.map((track) => track.start))
    return [start, Math.max(...covered.map((track) => track.start + track.size)) - start] as const
  }
  // In vertical text the columns run down the page.
  const level = isLevel(grid.columns)
  const [x, width] = level ? span(grid.columns, columns) : span(grid.rows, rows)
  const [y, height] = level ? span(grid.rows, rows) : span(grid.columns, columns)
  return { x, y, width, height }
}

export const spaceAround = (cell: Rect, item: Rect) =>
  [
    round(item.x - cell.x),
    round(cell.x + cell.width - item.x - item.width),
    round(item.y - cell.y),
    round(cell.y + cell.height - item.y - item.height),
  ] as const

/** Cells that no item covers. Tracks that auto-fit took away have none. */
export function emptyCells({ columns, rows, items }: Grid) {
  const there = ({ tracks }: GridAxis) =>
    tracks.flatMap(({ size }, index) => (size > 0 ? [index] : []))
  const inside = (index: number, tracks: Tracks | null) =>
    tracks !== null && index >= tracks[0] && index < tracks[1]
  return there(columns).flatMap((column) =>
    there(rows).filter(
      (row) => !items.some((item) => inside(column, item.columns) && inside(row, item.rows)),
    ),
  ).length
}
