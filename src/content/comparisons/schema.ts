import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const text = z.string().trim().min(1)
const selector = z.string().regex(/^\.[a-z-]+$/)

export const kinds = [
  { id: 'values', title: 'Values of one property' },
  { id: 'properties', title: 'Properties' },
  { id: 'techniques', title: 'Layout techniques' },
  { id: 'units', title: 'Units' },
  { id: 'responsive', title: 'Responsive approaches' },
  { id: 'component', title: 'The same component, built twice' },
] as const

const side = z.strictObject({
  name: text,
  /** Only what this approach needs. Everything both sides share is in `look`. */
  css: text,
  /** When to choose it. It never says that one of them is better in general. */
  suits: text,
})

export const comparisonSchema = z.strictObject({
  /** Names its address and the work saved with it, so it never changes. */
  id: z.string().regex(/^[a-z-]+$/),
  title: text,
  kind: z.enum(kinds.map(({ id }) => id)),
  summary: text,
  /** Other words people search for. */
  keywords: text,
  /** The same for both sides, so that only the CSS can make a difference. */
  html: text,
  /** Colours and spacing that have nothing to do with the question. */
  look: text,
  /** The element that is selected at first. */
  start: selector,
  a: side,
  b: side,
  /** About both sides as they start. The tests check each claim in a real browser. */
  why: text,
  /** Changes worth making, on elements with these classes. */
  tries: z.array(z.strictObject({ on: selector, property: z.string().regex(/^[a-z-]+$/) })),
  /** Lessons and features that explain more. */
  related: z.array(text),
  /** The checkbox that starts what moves. */
  play: selector.optional(),
  /** Reaches the edges of the page. */
  wide: z.boolean().optional(),
})

export type Comparison = z.infer<typeof comparisonSchema>
