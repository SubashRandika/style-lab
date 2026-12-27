import type { Measured, Rect } from '@/engines/preview/messages'

export type Flow = {
  axis: 'x' | 'y'
  /** Space along the main axis that nothing has claimed. Negative when the items do not fit. */
  free: number
  /** Empty space at the start edge, between neighbours and at the end edge, as it is on screen. */
  before: number
  between: number[]
  /** The same between the boxes themselves, so margins are part of it. */
  apart: number[]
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

/** Without wrapping there is one line, even when items sit at opposite ends of it. */
const linesIn = ({ items, computed }: Measured, cross: 'x' | 'y') =>
  computed['flex-wrap'] === 'nowrap' && /flex/.test(computed.display ?? '')
    ? [[...items]]
    : linesOf(items, cross)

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

  const lines = linesIn(box, axis === 'x' ? 'y' : 'x')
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
    apart: line.slice(1).map((item, i) => round(item[axis] - line[i]![axis] - line[i]![length])),
    after: round(origin + size - spans.at(-1)!.end),
    gap: round(gap),
    lines: lines.length,
  }
}

/** The same across the lines of a flex container, where align-items and align-content work. */
export function measureAcross(box: Measured) {
  const flow = measureFlow(box)
  if (!flow || !/flex/.test(box.computed.display ?? '')) return
  const [axis, length, first, last] =
    flow.axis === 'x' ? (['y', 'height', 0, 2] as const) : (['x', 'width', 3, 1] as const)
  const start = box.content[axis]
  const end = start + box.content[length]
  const lines = linesIn(box, axis).map((line) => {
    const spans = line.map((item) => ({
      start: item[axis] - item.margin[first],
      end: item[axis] + item[length] + item.margin[last],
    }))
    return {
      start: Math.min(...spans.map((span) => span.start)),
      end: Math.max(...spans.map((span) => span.end)),
      spans,
    }
  })
  return {
    axis,
    size: round(end - start),
    before: round(lines[0]!.start - start),
    between: lines.slice(1).map((line, i) => round(line.start - lines[i]!.end)),
    after: round(end - lines.at(-1)!.end),
    /** The space on both sides of each item, for a single line. It fills the container. */
    beside:
      lines.length === 1
        ? lines[0]!.spans.map((span) => [round(span.start - start), round(end - span.end)] as const)
        : null,
  }
}
