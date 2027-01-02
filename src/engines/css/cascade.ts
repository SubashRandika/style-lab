import type { Declared } from '../preview/messages'

// Which declaration wins, and why. No browser says so. The order of the steps is that of the CSS
// cascade, and the result only counts when the winner gives the value that the browser really uses.

export type Specificity = [ids: number, classes: number, types: number]

const compare = (a: Specificity, b: Specificity) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]
const most = (list: Specificity[]) =>
  list.reduce((best, one) => (compare(one, best) > 0 ? one : best), [0, 0, 0] as Specificity)

/** Where the bracket or quote that opens at this place ends. */
function closing(text: string, at: number) {
  const close = { '(': ')', '[': ']', '"': '"', "'": "'" }[text[at]!]
  for (let i = at + 1; i < text.length; i++) {
    if (text[i] === '\\') i++
    else if (text[i] === close) return i
    else if (close!.length && /["']/.test(text[at]!)) continue
    else if (/["'([]/.test(text[i]!)) i = closing(text, i)
  }
  return text.length
}

/** The selectors of a list. */
export function split(list: string) {
  const parts: string[] = []
  let start = 0
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '\\') i++
    else if (/["'([]/.test(list[i]!)) i = closing(list, i)
    else if (list[i] === ',') {
      parts.push(list.slice(start, i))
      start = i + 1
    }
  }
  return [...parts, list.slice(start)]
}

const NAME = /(?:\\[\da-f]{1,6}\s?|\\.|[\w-]|[^\0-\x7f])+/iy
/** Written with one colon in old code. */
const OLD_ELEMENTS = /^(before|after|first-line|first-letter)$/i

/** How specific one selector is, without a list. The best of the list counts inside :is() and others. */
export function specificity(selector: string): Specificity {
  const total: Specificity = [0, 0, 0]
  const add = (one: Specificity) => one.forEach((count, i) => (total[i as 0]! += count))
  for (let i = 0; i < selector.length;) {
    const char = selector[i]!
    const read = (from: number) => {
      NAME.lastIndex = from
      return NAME.exec(selector)?.[0] ?? ''
    }
    if (char === '#' || char === '.') {
      add(char === '#' ? [1, 0, 0] : [0, 1, 0])
      i += 1 + read(i + 1).length
    } else if (char === '[') {
      add([0, 1, 0])
      i = closing(selector, i) + 1
    } else if (char === ':') {
      const colons = selector[i + 1] === ':' ? 2 : 1
      const name = read(i + colons)
      i += colons + name.length
      let inside = ''
      if (selector[i] === '(') {
        const end = closing(selector, i)
        inside = selector.slice(i + 1, end)
        i = end + 1
      }
      if (colons === 2 || OLD_ELEMENTS.test(name)) add([0, 0, 1])
      else if (/^(is|not|has|matches)$/i.test(name)) add(most(split(inside).map(specificity)))
      else if (!/^where$/i.test(name)) {
        add([0, 1, 0])
        const of = /^nth-(last-)?child$/i.test(name) && /\sof\s(.*)$/is.exec(inside)?.[1]
        if (of) add(most(split(of).map(specificity)))
      }
    } else {
      const name = read(i)
      // In svg|a only the second name counts.
      if (name && selector[i + name.length] !== '|') add([0, 0, 1])
      i += name.length || 1
    }
  }
  return total
}

/** Why one declaration beats another. In the order in which CSS asks. */
export type Reason = 'important' | 'inline' | 'layer' | 'specificity' | 'scope' | 'order'

/** Above 0 when the first layer is the stronger one, for normal declarations. */
function compareLayers(a: string[], b: string[], layers: string[][]) {
  let depth = 0
  while (depth < a.length && a[depth] === b[depth]) depth++
  // Code directly in a layer, or in none, is stronger than the layers inside.
  if (depth === a.length || depth === b.length) return b.length - a.length
  const place = (path: string[]) => {
    const name = path.slice(0, depth + 1).join('\n')
    return layers.findIndex((one) => one.join('\n') === name)
  }
  return place(a) - place(b)
}

export type Judged = Declared & {
  specificity: Specificity
  /** Why the one above beats it. Only the first one has none. */
  beaten?: Reason
}

/** The declarations from the strongest to the weakest. */
export function judge(entries: Declared[], layers: string[][]): Judged[] {
  const against = (a: Judged, b: Judged): [difference: number, reason: Reason] => {
    if (a.important !== b.important) return [Number(a.important) - Number(b.important), 'important']
    if (a.inline !== b.inline) return [Number(a.inline) - Number(b.inline), 'inline']
    const layer = compareLayers(a.layer, b.layer, layers)
    // With !important, what was meant to be the base has the last word.
    if (layer) return [a.important ? -layer : layer, 'layer']
    const specific = compare(a.specificity, b.specificity)
    if (specific) return [specific, 'specificity']
    const near = (b.near ?? Infinity) - (a.near ?? Infinity)
    if (near) return [near, 'scope']
    return [a.order - b.order, 'order']
  }
  return entries
    .map((entry): Judged => ({ ...entry, specificity: most(entry.parts.map(specificity)) }))
    .sort((a, b) => against(b, a)[0])
    .map((entry, index, all) =>
      index === 0 ? entry : { ...entry, beaten: against(all[index - 1]!, entry)[1] },
    )
}

/** Whether the first of the sorted declarations leads to the values that the browser uses. */
export const isCertain = (first: Judged | undefined, now: string[]) =>
  first !== undefined &&
  // It hands over to the layer below, so what it gives on its own says nothing.
  first.value !== 'revert-layer' &&
  first.gives !== null &&
  first.gives.join('\n') === now.join('\n')
