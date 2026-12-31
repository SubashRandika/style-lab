// Finds the sizes in media and container queries, and stands in for a preference. Whether a query
// applies is always for the browser to say.

export type Query = {
  kind: 'media' | 'container'
  /** Everything between the name of the rule and its bracket. */
  condition: string
  feature: string
  value: number
  unit: 'px' | 'em' | 'rem'
  /**
   * In a media query em and rem are both the text size of the browser, which is 16px here. Null in a
   * container query, where em is the text size of the container.
   */
  px: number | null
  /** Where the length is in the CSS. */
  start: number
  end: number
}

// Comments and quoted text are matched first, so nothing in them counts.
const HIDDEN = String.raw`\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'`
const RULE = String.raw`@(media|container)\b((?:\/\*[\s\S]*?\*\/|[^{;])*)`
const FEATURE = '((?:min-|max-)?(?:width|height|inline-size|block-size))'
const LENGTH = String.raw`(\d*\.?\d+)(px|r?em)\b`
const SIZE = new RegExp(
  String.raw`${FEATURE}\s*(?::|[<>]=?|=)\s*${LENGTH}|${LENGTH}\s*(?:[<>]=?|=)\s*(?=${FEATURE})`,
  'gi',
)

export type Condition = Pick<Query, 'kind' | 'condition'> & { sizes: Query[] }

/** Every media and container query in the order of the code, which is the order of the answers. */
export function conditionsOf(css: string): Condition[] {
  return [...css.matchAll(new RegExp(`${HIDDEN}|${RULE}`, 'gi'))].flatMap((rule) => {
    const [whole, kind, condition] = rule
    if (!kind) return []
    const from = rule.index + whole.length - condition!.length
    const own = {
      kind: kind.toLowerCase() as Query['kind'],
      condition: condition!
        .replace(/\/\*[\s\S]*?\*\//g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    }
    const sizes = [...condition!.matchAll(SIZE)].map((found): Query => {
      const before = found[1] !== undefined
      const [number, unit] = (before ? found.slice(2, 4) : found.slice(4, 6)) as [string, string]
      const at = before ? found[0].length - number.length - unit.length : 0
      const start = from + found.index + at
      const value = Number(number)
      return {
        ...own,
        feature: (before ? found[1] : found[6])!.toLowerCase(),
        value,
        unit: unit.toLowerCase() as Query['unit'],
        px: unit.toLowerCase() === 'px' ? value : own.kind === 'media' ? value * 16 : null,
        start,
        end: start + number.length + unit.length,
      }
    })
    return [{ ...own, sizes }]
  })
}

export const queriesOf = (css: string) => conditionsOf(css).flatMap(({ sizes }) => sizes)

export const writeQuery = (css: string, { start, end, unit }: Query, value: number) =>
  css.slice(0, start) + value + unit + css.slice(end)

export type Wish = { scheme?: 'light' | 'dark'; motion?: 'reduce' | 'no-preference' }

const ASKED = [
  '(prefers-color-scheme: dark)',
  '(prefers-color-scheme: light)',
  '(prefers-reduced-motion: reduce)',
  '(prefers-reduced-motion: no-preference)',
]
/** Every page is higher than this, so "min" is always true and "max" never. The end says what it was. */
const mark = (index: number, on: boolean) => `(${on ? 'min' : 'max'}-height: 0.010${index + 1}px)`

const PREFERS =
  /\(\s*prefers-(?:(color-scheme)\s*:\s*(dark|light)|(reduced-motion)(?:\s*:\s*(reduce|no-preference))?)\s*\)/gi

/** For the condition of a media query. */
export const answer = (condition: string, { scheme, motion }: Wish) =>
  condition.replace(
    PREFERS,
    (whole, color?: string, asked?: string, _?: string, moves?: string) => {
      const wish = color ? scheme : motion
      if (!wish) return whole
      const value = (color ? asked! : (moves ?? 'reduce')).toLowerCase()
      return mark(
        ASKED.findIndex((one) => one.includes(`: ${value})`)),
        wish === value,
      )
    },
  )

/**
 * A frame cannot be told a preference in every browser (D-104), so the copy of the CSS that it gets
 * has an answer in place of the question. The CSS of the learner stays as it is.
 */
export const simulate = (css: string, wish: Wish) =>
  css.replace(
    new RegExp(String.raw`${HIDDEN}|${RULE}|(\bcolor-scheme\s*:\s*)([^;}]*)`, 'gi'),
    (whole: string, kind?: string, condition?: string, property?: string, value?: string) => {
      if (kind?.toLowerCase() === 'media') return `@${kind}${answer(condition!, wish)}`
      // The same preference decides between two schemes, also for light-dark() and form controls.
      if (property && wish.scheme && /\blight\b/i.test(value!) && /\bdark\b/i.test(value!))
        return property + wish.scheme
      return whole
    },
  )

/** A condition from the preview as it is in the code of the learner. */
export const named = (condition: string) =>
  condition.replace(
    /\(m(?:in|ax)-height: 0\.010([1-4])px\)/g,
    (_, index: string) => ASKED[Number(index) - 1]!,
  )
