/** Plain text is ours. An object holds something the browser measured, and is shown differently. */
export type Part = string | { measured: string }

export const px = (value: number): Part => ({ measured: `${Math.round(value * 10) / 10}px` })
export const raw = (value: string): Part => ({ measured: value })
export const count = (value: number, one: string, many = `${one}s`) =>
  `${value} ${value === 1 ? one : many}`
export const same = (values: number[]) => Math.max(...values) - Math.min(...values) <= 0.2
/** One size, or the smallest and the largest. */
export const range = (values: number[]): Part[] =>
  same(values)
    ? [px(values[0]!)]
    : ['from ', px(Math.min(...values)), ' to ', px(Math.max(...values))]
/** "a, b and c" */
export const listed = (parts: Part[]): Part[] =>
  parts.flatMap((part, i) => (i ? [i === parts.length - 1 ? ' and ' : ', ', part] : [part]))
