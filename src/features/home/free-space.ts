type Span = { left: number; right: number }
type Item = Span & { top: number }

/** What is left on the first line after its items and the gaps between them. */
export function freeOnFirstLine(container: Span, items: Item[], gap: number): number {
  const line = items.filter(({ top }) => top === items[0]?.top)
  const used = line.reduce((sum, { left, right }) => sum + right - left, gap * (line.length - 1))
  return Math.max(0, container.right - container.left - used)
}

/** The empty stretches of every line, from the first edge of the container to the last. */
export function distances(container: Span, items: Item[]): Item[] {
  return items
    .flatMap((item, index) => {
      const before = items[index - 1]
      const after = items[index + 1]
      const starts = before?.top !== item.top
      const ends = after?.top !== item.top
      return [
        { left: starts ? container.left : before.right, right: item.left, top: item.top },
        ...(ends ? [{ left: item.right, right: container.right, top: item.top }] : []),
      ]
    })
    .filter(({ left, right }) => right - left >= 1)
}
