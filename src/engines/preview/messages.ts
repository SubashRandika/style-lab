/** Everything the preview should show. The frame works out what changed. */
export type Show = {
  /** The page's own styles, which the learner does not edit. */
  base: string
  html: string
  css: string
  /** Selector of the element the experiment changes. */
  target: string
  /** Address of the selected element, or null for the target. */
  selected: string | null
  /** What to draw over the selected element, instead of an outline. */
  xray: 'box' | null
  /** Computed values to read. */
  properties: string[]
  /** The learner's declarations on the target, checked for being overridden. */
  declarations: { name: string; value: string }[]
}

export type Sides = [top: number, right: number, bottom: number, left: number]
export type Rect = { x: number; y: number; width: number; height: number }
/**
 * Why the layers of a box cannot be drawn: it has no box, it is split over several lines or columns,
 * it is turned or scaled, or it is part of a table.
 */
const reasons = ['none', 'split', 'turned', 'table'] as const
export type Undrawable = (typeof reasons)[number]
export type Measured = {
  path: string
  rect: Rect
  /** The margins that take effect. */
  margin: Sides
  border: Sides
  padding: Sides
  /** What is left inside border, scrollbars and padding. */
  content: Rect
  undrawable: Undrawable | null
  /** How far the content sticks out of the box. */
  overflow: { x: number; y: number }
  computed: Record<string, string>
  /** Children that take part in the layout. */
  items: (Rect & { margin: Sides })[]
}
export type FrameElement = { path: string; tag: string; className: string; text: string }
export type Measurement = {
  type: 'measured'
  id: number
  width: number
  height: number
  scroll: { x: number; y: number }
  /** Names of elements and attributes that were taken out for safety. */
  removed: string[]
  elements: FrameElement[]
  target: Measured | null
  /** The width the target's parent offers it. */
  available: number
  /** Where that width starts. */
  start: number
  /** The element after the target. */
  next: (Rect & { margin: Sides }) | null
  selected: Measured | null
  overridden: { name: string; by: string }[]
  /** The target asks for a share of its parent's height, and the parent has none of its own. */
  emptyPercentage: boolean
}
export type FrameMessage = Measurement | { type: 'picked'; path: string }

// The frame holds untrusted content, so its messages are checked like any other input.
type Check = (value: unknown) => boolean
const text: Check = (value) => typeof value === 'string' && value.length <= 10_000
const number: Check = (value) => typeof value === 'number' && Number.isFinite(value)
const path: Check = (value) => typeof value === 'string' && /^(\d+(\.\d+)*)?$/.test(value)
const list =
  (check: Check, max = 200): Check =>
  (value) =>
    Array.isArray(value) && value.length <= max && value.every(check)
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value)
const object =
  (shape: Record<string, Check>): Check =>
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    Object.entries(shape).every(([key, check]) => check((value as Record<string, unknown>)[key]))

const sides: Check = (value) => list(number, 4)(value) && (value as unknown[]).length === 4
const rect = { x: number, y: number, width: number, height: number }
const measured = object({
  path,
  rect: object(rect),
  margin: sides,
  border: sides,
  padding: sides,
  content: object(rect),
  undrawable: orNull((value) => reasons.includes(value as Undrawable)),
  overflow: object({ x: number, y: number }),
  computed: (value) => object({})(value) && list(text)(Object.values(value as object)),
  items: list(object({ ...rect, margin: sides })),
})
const isMeasurement = object({
  id: number,
  width: number,
  height: number,
  scroll: object({ x: number, y: number }),
  removed: list(text),
  elements: list(object({ path, tag: text, className: text, text })),
  target: orNull(measured),
  available: number,
  start: number,
  next: orNull(object({ ...rect, margin: sides })),
  selected: orNull(measured),
  overridden: list(object({ name: text, by: text })),
  emptyPercentage: (value) => typeof value === 'boolean',
})

export function readFrameMessage(value: unknown): FrameMessage | undefined {
  const type = object({})(value) && (value as { type?: unknown }).type
  if (type === 'measured' && isMeasurement(value)) return value as Measurement
  if (type === 'picked' && object({ path })(value)) return value as FrameMessage
}
