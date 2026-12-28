import type { FrameElement, Measurement, Rect } from '../preview/messages'

export type Differing = { element: FrameElement; a: Rect; b: Rect; size: boolean; place: boolean }

/** The browser rounds sizes to parts of a pixel, so less than this is no difference. */
const LEAST = 0.5
const page = { x: 0, y: 0, width: 0, height: 0 }
const parentOf = (path: string) => path.slice(0, Math.max(0, path.lastIndexOf('.')))

/** Whether it is on the page. display: none leaves a box without any size at zero. */
export const isShown = ({ width, height }: Rect) => width > 0 || height > 0

/** Where every element is, by its address. */
const boxesOf = ({ elements, rects = [] }: Measurement) =>
  new Map(elements.map((element, index) => [element.path, { element, rect: rects[index] ?? page }]))

/**
 * The elements that have another size, or another place inside the element around them. One that
 * only moved along with that element is left out, because nothing about it differs.
 */
export function differingBoxes(first: Measurement, second: Measurement): Differing[] {
  const [inA, inB] = [boxesOf(first), boxesOf(second)]
  return [...inA].flatMap(([path, { element, rect: a }]) => {
    const other = inB.get(path)
    // Something else is at that address, so there is nothing to compare it with.
    if (!other || other.element.tag !== element.tag) return []
    const b = other.rect
    const up = parentOf(path)
    const [aroundA, aroundB] = [inA.get(up)?.rect ?? page, inB.get(up)?.rect ?? page]
    const far = (one: number, two: number) => Math.abs(one - two) > LEAST
    const size = far(a.width, b.width) || far(a.height, b.height)
    const gone = isShown(a) !== isShown(b)
    const place =
      !gone &&
      (far(a.x - aroundA.x, b.x - aroundB.x) || far(a.y - aroundA.y, b.y - aroundB.y)) &&
      (far(a.x, b.x) || far(a.y, b.y))
    return size || place || gone ? [{ element, a, b, size, place }] : []
  })
}

export type Condition = 'html' | 'size' | 'scroll'

/** What is not equal although it should be, so that a difference may not come from the CSS. */
export function unequal(
  a: Measurement,
  b: Measurement,
  html: { a: string; b: string },
): Condition[] {
  return [
    ...(html.a !== html.b ? (['html'] as const) : []),
    ...(a.width !== b.width || a.height !== b.height ? (['size'] as const) : []),
    ...(Math.abs(a.scroll.y - b.scroll.y) > 1 || Math.abs(a.scroll.x - b.scroll.x) > 1
      ? (['scroll'] as const)
      : []),
  ]
}
