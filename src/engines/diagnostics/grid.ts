import type { Grid, GridAxis, Tracks } from '@/engines/preview/messages'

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
