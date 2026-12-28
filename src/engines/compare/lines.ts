/** Above this many pairs of lines, everything between the equal start and end counts as different. */
const MOST = 1_000_000

/** For each line of both texts, whether it is missing from the other one. */
export function differingLines(first: string, second: string): { a: boolean[]; b: boolean[] } {
  const [a, b] = [first.split('\n'), second.split('\n')]
  const same = (i: number, j: number) => a[i]!.trim() === b[j]!.trim()
  let start = 0
  while (start < a.length && start < b.length && same(start, start)) start++
  let end = 0
  while (
    end < a.length - start &&
    end < b.length - start &&
    same(a.length - 1 - end, b.length - 1 - end)
  )
    end++
  const [rows, columns] = [a.length - start - end, b.length - start - end]
  const marks = {
    a: a.map((_, i) => i >= start && i < start + rows),
    b: b.map((_, j) => j >= start && j < start + columns),
  }
  if (rows * columns <= MOST) {
    // The longest run of lines that both have in the same order, from the end to the start.
    const longest = Array.from({ length: rows + 1 }, () => new Uint32Array(columns + 1))
    for (let i = rows - 1; i >= 0; i--)
      for (let j = columns - 1; j >= 0; j--)
        longest[i]![j] = same(start + i, start + j)
          ? longest[i + 1]![j + 1]! + 1
          : Math.max(longest[i + 1]![j]!, longest[i]![j + 1]!)
    for (let i = 0, j = 0; i < rows && j < columns;) {
      if (same(start + i, start + j)) {
        marks.a[start + i++] = false
        marks.b[start + j++] = false
      } else if (longest[i + 1]![j]! >= longest[i]![j + 1]!) i++
      else j++
    }
  }
  // An empty line or a bracket on its own says nothing.
  const filled = (lines: string[], marked: boolean[]) =>
    marked.map((one, index) => one && /[^\s}]/.test(lines[index]!))
  return { a: filled(a, marks.a), b: filled(b, marks.b) }
}
