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
  /** For the Cascade view: the property it is about. */
  focus?: string
  /** Names of the parts of the drawing that are turned off. */
  hidden?: string[]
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
  /** Asks which media and container queries apply. */
  queries?: boolean
  /** Asks for every rule of the learner as the browser keeps it, or for what it computed from them. */
  language?: 'kept' | 'stages' | 'matches'
  /** Asks which elements a selector picks. The last one, nested in those before it. */
  pick?: string[]
  /** Holds every animation and transition, and sets off the change that starts them. */
  motion?: Trigger
}
/** What starts a movement: the page itself, a box that is ticked or opened, or the pointer. */
export type Trigger = { by: 'load' | 'check' | 'hover'; on: string }
/** How the movements should be, from now on. */
export type Play = {
  playing: boolean
  speed: number
  loop: boolean
  /** Milliseconds from the start. Without it they go on from where they are. */
  at?: number
}
/** One animation or transition of one element, as the browser describes it. */
export type Move = {
  path: string
  /** Such as "::before", or empty. */
  pseudo: string
  kind: 'animation' | 'transition'
  /** The name of the @keyframes, or the property. */
  name: string
  /** Whether it follows scrolling and not time. The times are then not in milliseconds. */
  scrolls: boolean
  /** Whether animation-play-state holds it. */
  stopped: boolean
  delay: number
  duration: number | null
  /** Null when it never ends. */
  rounds: number | null
  end: number
  /** From 0 to 1, or null before and after it. That of a transition includes its easing. */
  progress: number | null
  round: number | null
  /** The rules of the learner for its element that are true, the weakest first by place in the code. */
  rules: string[]
  /** What the browser made of each list that it has an entry in, such as transition-duration. */
  lists: [property: string, value: string][]
  /** The styles it sets, as they are at this moment. */
  values: [property: string, value: string][]
}
export type Moved = {
  type: 'moved'
  playing: boolean
  at: number
  length: number
  scroll: { at: number; most: number }
  moves: Move[]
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

/** What one rule has in the browser's style sheet. A property that is not there is left out. */
export type KeptRule = [property: string, value: string][]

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
/** What an element is positioned against, and where it would be without that. */
export type Position = {
  view: 'position'
  kind: string
  /** Whether it floats. */
  float: boolean
  rect: Rect
  /** The box it is positioned against, as measured. Null when that cannot be found out. */
  block: Rect | null
  /** Whose box that is, and the declaration that makes it so. Follows from the CSS. */
  owner: {
    path: string | null
    why: string
    to: 'element' | 'window' | 'page' | 'flow'
    /** Whether the measured box is the one of this element. */
    agrees: boolean
  }
  /** Where it is with position: static. */
  home: Rect | null
  /** From the edges of the box to its margin edges. */
  offsets: Sides | null
  sticky: {
    /** What has to scroll. Null for the page. */
    to: string | null
    sides: string[]
    scrolls: boolean
    travel: { x: number; y: number }
  } | null
  /** Other elements that are out of the flow. */
  others: { path: string; kind: string }[]
}
/** One stacking context, or one positioned element without a context of its own. */
export type Layer = {
  /** Null for the root element. */
  path: string | null
  /** Index of the stacking context it is painted in. */
  inside: number | null
  /** Why it is a stacking context. Empty when it is not one. */
  why: string[]
  /** The z-index that counts, or null for auto. */
  z: number | null
  top: boolean
  rect: Rect
}
export type Stacking = {
  view: 'stacking'
  /** Each one before what is in it, and all in it from the back to the front. */
  nodes: Layer[]
  /** The one the selected element is painted in or with. */
  own: number
  /** Something that lies over or under the selected element, as the browser paints them. */
  rival: {
    path: string
    /** Whether it is in front of the selected element. */
    front: boolean
    /** The context where the two are compared, and what is compared there. */
    common: number
    mine: number | null
    theirs: number | null
    /** Whether the CSS rules lead to the same order. Null when they do not decide it alone. */
    agrees: boolean | null
  } | null
}
/** One declaration of a property for an element. */
export type Declared = {
  selector: string
  /** The selectors of the list that match, without nesting. */
  parts: string[]
  layer: string[]
  /** How many steps up the root of its @scope is, or null without one. */
  near: number | null
  within: string
  own: boolean
  /** Place in the code. */
  order: number
  inline: boolean
  /** As written, for all the names together. */
  value: string
  important: boolean
  /** What the browser uses for each name when it has to take this one. Null when it cannot be asked. */
  gives: string[] | null
}
export type CascadeList = {
  /** The properties this is true for: one, or parts of a shorthand. */
  names: string[]
  /** What the browser uses, for each name. */
  now: string[]
  /** The same without any of these rules. */
  plain: string[] | null
  entries: Declared[]
  /** The element around it that the value is inherited from. */
  from: { path: string; now: string[]; entries: Declared[] } | null
  /** Whether an animation or a transition sets it at the moment. */
  moves: boolean
}
export type Cascade = {
  view: 'cascade'
  name: string
  now: string
  lists: CascadeList[]
  /** In the order in which the code names them. */
  layers: string[][]
  declared: string[]
}
export type Overflow = {
  view: 'overflow'
  x: string
  y: string
  cuts: [x: boolean, y: boolean]
  rect: Rect
  /** Where things are cut off: inside the borders. */
  box: Rect
  /** Everything inside, also what is out of sight. */
  size: { width: number; height: number }
  /** How far it can scroll to each side from here. */
  room: Sides
  out: { path: string; by: Sides }[]
  more: number
  /** The first element around it that hides a part of it. */
  cut: { path: string; by: Sides; scrolls: boolean } | null
  /** Whether it is its own text that sticks out. */
  text: boolean
  /** How far the whole page is larger than the window. */
  page: { x: number; y: number }
}
export type Responsive = {
  view: 'responsive'
  width: number
  height: number
  breakpoints: number[]
  conditions: { kind: 'media' | 'container'; text: string; on: boolean; rules: number }[]
  containers: {
    path: string
    type: string
    name: string
    width: number
    height: number
    /** Whether it is the closest one around the selected element. */
    nearest: boolean
  }[]
}
export type Seen = Position | Stacking | Cascade | Overflow | Responsive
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
  lens?: Seen | null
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
  /**
   * For every media and container query in the CSS, in its order, when asked for. A container query
   * applies to some of the elements that its rules are for, a media query to the one page.
   */
  queries?: { on: number; of: number }[]
  /** Every rule of the learner outside @media and similar blocks, when asked for. */
  kept?: KeptRule[]
  /**
   * Computed values of the target, before the layout turns them into sizes. One is missing when the
   * browser does not say it.
   */
  typed?: [property: string, value: string][]
  /** What the selector picks, when asked for. Null when the browser does not understand it. */
  picked?: Picked | null
}
/** Elements in the page, and those around it: html and body, which are not in the list of elements. */
export type Picked = { paths: string[]; page: string[] }
export type FrameMessage =
  | Measurement
  | Moved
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
const index = (value: unknown) => Number.isInteger(value) && (value as number) >= 0
const size = object({ width: number, height: number })
const two = object({ x: number, y: number })
const entries = list(
  object({
    selector: text,
    parts: list(text),
    layer: list(text),
    near: orNull(number),
    within: text,
    own: flag,
    order: number,
    inline: flag,
    value: text,
    important: flag,
    gives: orNull(list(text)),
  }),
)
const seen: Record<Lens, Check> = {
  position: object({
    kind: text,
    float: flag,
    rect: object(rect),
    block: orNull(object(rect)),
    owner: object({
      path: orNull(path),
      why: text,
      to: (value) => ['element', 'window', 'page', 'flow'].includes(value as string),
      agrees: flag,
    }),
    home: orNull(object(rect)),
    offsets: orNull(sides),
    sticky: orNull(object({ to: orNull(path), sides: list(text), scrolls: flag, travel: two })),
    others: list(object({ path, kind: text })),
  }),
  // More than there are elements, because the root element is one of them.
  stacking: (value) =>
    object({
      nodes: list(
        object({
          path: orNull(path),
          inside: orNull(index),
          why: list(text),
          z: orNull(number),
          top: flag,
          rect: object(rect),
        }),
        300,
      ),
      own: index,
      rival: orNull(
        object({
          path,
          front: flag,
          common: index,
          mine: orNull(index),
          theirs: orNull(index),
          agrees: orNull(flag),
        }),
      ),
    })(value) && fitsTogether(value as Stacking),
  cascade: object({
    name: text,
    now: text,
    lists: list(
      object({
        names: list(text),
        now: list(text),
        plain: orNull(list(text)),
        entries,
        from: orNull(object({ path, now: list(text), entries })),
        moves: flag,
      }),
    ),
    layers: list(list(text)),
    declared: list(text),
  }),
  overflow: object({
    x: text,
    y: text,
    cuts: pair(flag),
    rect: object(rect),
    box: object(rect),
    size,
    room: sides,
    out: list(object({ path, by: sides })),
    more: number,
    cut: orNull(object({ path, by: sides, scrolls: flag })),
    text: flag,
    page: two,
  }),
  responsive: object({
    width: number,
    height: number,
    breakpoints: list(number),
    conditions: list(
      object({
        kind: (value) => value === 'media' || value === 'container',
        text,
        on: flag,
        rules: number,
      }),
    ),
    containers: list(
      object({ path, type: text, name: text, width: number, height: number, nearest: flag }),
    ),
  }),
}
/** Every index points at a layer, and what a layer is inside comes before it, so there is no circle. */
const fitsTogether = ({ nodes, own, rival }: Stacking) =>
  nodes.every(({ inside }, at) => (at === 0 ? inside === null : inside !== null && inside < at)) &&
  [own, rival?.common, rival?.mine, rival?.theirs].every((at) => at == null || at < nodes.length)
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
  lens: (value) =>
    value === undefined ||
    value === null ||
    (object({ view: (view) => lenses.includes(view as Lens) })(value) &&
      seen[(value as Seen).view](value)),
  targetGrid: orNull(grid),
  itemOf: orNull(path),
  around: orNull(flex),
  rules: list(object({ selector: text, within: text, count: number, own: flag })),
  inside: orNull((value) => value === 'flex' || value === 'grid'),
  hasText: flag,
  rects: (value) => value === undefined || list(object(rect))(value),
  queries: (value) => value === undefined || list(object({ on: index, of: index }))(value),
  kept: (value) => value === undefined || list(list(pair(text)))(value),
  typed: (value) => value === undefined || list(pair(text))(value),
  picked: (value) =>
    value === undefined || orNull(object({ paths: list(path), page: list(text) }))(value),
})

const isMoved = object({
  playing: flag,
  at: number,
  length: number,
  scroll: object({ at: number, most: number }),
  moves: list(
    object({
      path,
      pseudo: text,
      kind: (value) => value === 'animation' || value === 'transition',
      name: text,
      scrolls: flag,
      stopped: flag,
      delay: number,
      duration: orNull(number),
      rounds: orNull(number),
      end: number,
      progress: orNull(number),
      round: orNull(number),
      rules: list(text),
      lists: list(pair(text)),
      values: list(pair(text)),
    }),
  ),
})

export function readFrameMessage(value: unknown): FrameMessage | undefined {
  const type = object({})(value) && (value as { type?: unknown }).type
  if (type === 'measured' && isMeasurement(value)) return value as Measurement
  if (type === 'moved' && isMoved(value)) return value as Moved
  if (type === 'picked' && object({ path })(value)) return value as FrameMessage
  if (type === 'scrolled' && object({ x: number, y: number })(value)) return value as FrameMessage
}
