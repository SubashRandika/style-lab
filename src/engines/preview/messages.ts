/** The views of the second script, which is loaded with the first of them. */
export const lenses = ['position', 'stacking', 'cascade', 'overflow', 'responsive'] as const
export type Lens = (typeof lenses)[number]
export type View = 'box' | 'items' | Lens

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
  /**
   * What to draw over the selected element, instead of an outline: its layers, or how the flex or
   * grid container it belongs to arranges its items. Without such a container, its layers.
   */
  xray: View | null
  /** Whether to measure the flex container that the target is an item of, or the grid it is or is in. */
  around: boolean
  /** Computed values to read. */
  properties: string[]
  /** The learner's declarations on the target, checked for being overridden. */
  declarations: { name: string; value: string }[]
  /** The selected element is the target, whatever the selector says. For components. */
  follow?: boolean
  /** What a click does. Without this it selects the element and uses it as well. */
  clicks?: 'select' | 'use'
  /** Measures every element, to compare this page with another one. */
  all?: boolean
}
/** A rule that applies to the target. */
export type AppliedRule = {
  selector: string
  /** The conditions around it, such as "@media (min-width: 600px)". */
  within: string
  /** How many elements it applies to. */
  count: number
  /** Whether it is in the learner's CSS, and not in the page around it. */
  own: boolean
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
export type FlexItem = {
  path: string
  rect: Rect
  margin: Sides
  /** The size along the main axis before growing or shrinking. */
  base: number
  /** The limit that stopped it from growing or shrinking further. */
  held: 'min' | 'max' | null
  grow: number
  shrink: number
  /** Space along the main axis that auto margins took. */
  auto: number
}
export type FlexLine = {
  /** In the order they are laid out. */
  items: FlexItem[]
  /** What is left along the main axis before items grow or shrink. Negative when they do not fit. */
  room: number | null
  /** Where the line is across. */
  across: { start: number; size: number } | null
}
const ways = ['right', 'left', 'down', 'up'] as const
export type Way = (typeof ways)[number]
/** How a flex container arranges its items. Directions follow from the CSS; the rest is measured. */
export type Flex = {
  path: string
  rect: Rect
  content: Rect
  main: Way
  cross: Way
  wraps: boolean
  /** Between items and between lines. Null when the CSS mixes units. */
  gap: number | null
  lineGap: number | null
  /** Text or ::before directly inside is an item as well, but cannot be measured. */
  loose: boolean
  lines: FlexLine[]
}
/** From the first track to after the last one, counted from 0 and including implicit tracks. */
export type Tracks = [from: number, to: number]
export type GridAxis = {
  /** Which way the tracks follow each other. */
  way: Way
  gap: number | null
  /** Whether it takes its tracks from the grid around it. */
  subgrid: boolean
  /** Implicit tracks before line 1. */
  lead: number
  /** Tracks that a template asked for. They come after `lead`, and any others after them. */
  explicit: number
  /** For every line, so one more than there are tracks. */
  names: string[][]
  tracks: { start: number; size: number }[]
}
export type GridItem = {
  path: string
  rect: Rect
  margin: Sides
  /** Null when it could not be measured. */
  columns: Tracks | null
  rows: Tracks | null
  /** Whether the browser chose the column and the row. */
  auto: [column: boolean, row: boolean]
  subgrid: boolean
}
/** Where the tracks of a grid are. Directions, names and areas follow from the CSS; the rest is measured. */
export type Grid = {
  path: string
  rect: Rect
  content: Rect
  columns: GridAxis
  rows: GridAxis
  areas: { name: string; columns: Tracks; rows: Tracks }[]
  loose: boolean
  items: GridItem[]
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
  /** Address of the flex or grid container that the selected element is, or is an item of. */
  container: string | null
  layout: 'flex' | 'grid' | null
  /** That container, when the X-Ray shows it and it can be measured. */
  flex: Flex | null
  grid: Grid | null
  /** What the open view of the second script found. */
  lens?: { view: Lens } | null
  /** The grid that the target is or is an item of, when asked for and when it can be measured. */
  targetGrid: Grid | null
  /** Address of the flex container that the target is an item of. */
  itemOf: string | null
  /** That container, when asked for and when it can be measured. */
  around: Flex | null
  /** Only for a component: the rules for the target, the weakest first by place in the code. */
  rules: AppliedRule[]
  /** What kind of container the target is an item of. */
  inside: 'flex' | 'grid' | null
  /** Whether the target has text of its own. */
  hasText: boolean
  /** Where each of the elements is on the page, when asked for. */
  rects?: Rect[]
}
export type FrameMessage =
  | Measurement
  | { type: 'picked'; path: string }
  /** Somebody scrolled the page inside the frame. */
  | { type: 'scrolled'; x: number; y: number }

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
const flag: Check = (value) => typeof value === 'boolean'
const way: Check = (value) => ways.includes(value as Way)
const flex = object({
  path,
  rect: object(rect),
  content: object(rect),
  main: way,
  cross: way,
  wraps: flag,
  gap: orNull(number),
  lineGap: orNull(number),
  loose: flag,
  lines: list(
    object({
      items: list(
        object({
          path,
          rect: object(rect),
          margin: sides,
          base: number,
          held: orNull((value) => value === 'min' || value === 'max'),
          grow: number,
          shrink: number,
          auto: number,
        }),
      ),
      room: orNull(number),
      across: orNull(object({ start: number, size: number })),
    }),
  ),
})
const pair =
  (check: Check): Check =>
  (value) =>
    list(check, 2)(value) && (value as unknown[]).length === 2
const axis = object({
  way,
  gap: orNull(number),
  subgrid: flag,
  lead: number,
  explicit: number,
  names: list(list(text)),
  tracks: list(object({ start: number, size: number })),
})
const grid = object({
  path,
  rect: object(rect),
  content: object(rect),
  columns: axis,
  rows: axis,
  areas: list(object({ name: text, columns: pair(number), rows: pair(number) })),
  loose: flag,
  items: list(
    object({
      path,
      rect: object(rect),
      margin: sides,
      columns: orNull(pair(number)),
      rows: orNull(pair(number)),
      auto: pair(flag),
      subgrid: flag,
    }),
  ),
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
  emptyPercentage: flag,
  container: orNull(path),
  layout: orNull((value) => value === 'flex' || value === 'grid'),
  flex: orNull(flex),
  grid: orNull(grid),
  targetGrid: orNull(grid),
  itemOf: orNull(path),
  around: orNull(flex),
  rules: list(object({ selector: text, within: text, count: number, own: flag })),
  inside: orNull((value) => value === 'flex' || value === 'grid'),
  hasText: flag,
  rects: (value) => value === undefined || list(object(rect))(value),
})

export function readFrameMessage(value: unknown): FrameMessage | undefined {
  const type = object({})(value) && (value as { type?: unknown }).type
  if (type === 'measured' && isMeasurement(value)) return value as Measurement
  if (type === 'picked' && object({ path })(value)) return value as FrameMessage
  if (type === 'scrolled' && object({ x: number, y: number })(value)) return value as FrameMessage
}
