import { splitValue } from './source'

/** The entries of a value such as "opacity 1s, scale 2s". */
export const splitList = (value: string) => splitValue(value, /,/).map((one) => one.trim())

/**
 * Changes one of `count` entries, or takes it out with null. The browser repeats a list that is too
 * short, so it is written out first. Null when nothing is left.
 */
export function writeEntry(list: string, index: number, count: number, value: string | null) {
  const now = splitList(list)
  const all = Array.from({ length: count }, (_, at) => now[at % now.length] ?? '')
  all.splice(index, 1, ...(value === null ? [] : [value]))
  return all.length > 0 ? all.join(', ') : null
}
