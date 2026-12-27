import type { Measured, Rect } from '@/engines/preview/messages'

export type Flow = {
  axis: 'x' | 'y'
  /** Space along the main axis that nothing has claimed. Negative when the items do not fit. */
  free: number
  /** Empty space at the start edge, between neighbours and at the end edge, as it is on screen. */
  before: number
  between: number[]
  after: number
  gap: number
  lines: number
}

const round = (number: number) => Math.round(number * 10) / 10

const overlaps = (a: Rect, b: Rect, axis: 'x' | 'y') => {
  const size = axis === 'x' ? 'width' : 'height'
  return a[axis] < b[axis] + b[size] && b[axis] < a[axis] + a[size]
}

/** Groups boxes into lines. They can differ in height, so only overlap decides what a line is. */
export function linesOf<T extends Rect>(boxes: T[], cross: 'x' | 'y' = 'y') {
  const lines: T[][] = []
  for (const box of [...boxes].sort((a, b) => a[cross] - b[cross])) {
    const line = lines.find((one) => one.some((other) => overlaps(box, other, cross)))
    if (line) line.push(box)
    else lines.push([box])
  }
  return lines
}

/** Where the space in a flex or grid container went. Every number comes from the browser. */
export function measureFlow(box: Measured): Flow | undefined {
  const { computed, rect, border, padding, items } = box
  const display = computed.display ?? ''
  const flex = /flex/.test(display)
  if ((!flex && !/grid/.test(display)) || items.length === 0) return
  // A row follows the lines of text, and those can run down the page.
  const upright = /^(vertical|sideways)/.test(computed['writing-mode'] ?? '')
  const column = flex && !!computed['flex-direction']?.startsWith('column')
  const axis = column !== upright ? 'y' : 'x'
  // Sides are listed as top, right, bottom, left.
  const [first, last] = axis === 'x' ? ([3, 1] as const) : ([0, 2] as const)
  const origin = rect[axis] + border[first] + padding[first]
  const full = axis === 'x' ? rect.width : rect.height
  const size = full - border[first] - border[last] - padding[first] - padding[last]
  const gapText = computed[column ? 'row-gap' : 'column-gap'] ?? ''
  const gap = (parseFloat(gapText) || 0) * (gapText.endsWith('%') ? size / 100 : 1)

  const lines = linesOf(items, axis === 'x' ? 'y' : 'x')
  const length = axis === 'x' ? 'width' : 'height'
  const line = lines[0]!.sort((a, b) => a[axis] - b[axis])
  const spans = line.map((item) => ({
    start: item[axis] - item.margin[first],
    end: item[axis] + item[length] + item.margin[last],
  }))
  const tracks = (computed['grid-template-columns'] ?? '').match(/[\d.]+(?=px)/g)?.map(Number)
  const used = flex
    ? spans.reduce((sum, { start, end }) => sum + end - start, 0)
    : (tracks ?? []).reduce((sum, track) => sum + track, 0)
  const count = flex ? spans.length : (tracks?.length ?? 1)
  return {
    axis,
    free: round(size - used - gap * (count - 1)),
    before: round(spans[0]!.start - origin),
    between: spans.slice(1).map(({ start }, i) => round(start - spans[i]!.end)),
    after: round(origin + size - spans.at(-1)!.end),
    gap: round(gap),
    lines: lines.length,
  }
}
