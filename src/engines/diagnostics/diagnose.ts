import {
  browserAccepts,
  declarationsFor,
  isComplete,
  readValue,
  type Accepts,
} from '@/engines/css/source'
import type { Measured, Measurement } from '@/engines/preview/messages'
import { findItem } from './flex'
import { measureFlow } from './flow'
import { freeSpace } from './grid'

type Condition =
  | { type: 'computed'; property: string; is: 'one-of' | 'none-of'; values: string[] }
  | { type: 'measured'; what: 'free-space' | 'padding-and-border' | 'room'; atMost: number }
  | {
      type: 'found'
      what:
        | 'empty-percentage'
        | 'other-shape'
        | 'no-flex-parent'
        | 'no-grid-parent'
        | 'fits'
        | 'one-line'
        | 'not-positioned'
    }
type Rule = {
  id: string
  kind?: string
  when: Condition
  explain: string
  fix?: { property: string; value: string }
}
export type Subject = { property: string; requires: Rule[]; known: string[] }
export type Problem = {
  id: string
  /** Offered to the learner, never applied on its own. */
  fix?: { property: string; value: string }
  message: string
}

/** Whether aspect-ratio asks for one shape and the box has another. */
function otherShape({ computed, rect, content }: Measured) {
  const [, wide, tall = 1] =
    /^([\d.]+)(?: \/ ([\d.]+))?$/.exec(computed['aspect-ratio'] ?? '') ?? []
  const { width, height } = computed['box-sizing'] === 'border-box' ? rect : content
  if (!wide || height === 0) return false
  // Sizes are rounded to parts of a pixel, so a small box is never exactly in shape.
  return Math.abs(width / height / (Number(wide) / Number(tall)) - 1) > 0.02
}

const applies = (when: Condition, measurement: Measurement) => {
  const target = measurement.target!
  const { targetGrid } = measurement
  const inGrid = targetGrid?.items.some(({ path }) => path === target.path) ?? false
  if (when.type === 'found')
    return {
      'other-shape': () => otherShape(target),
      'empty-percentage': () => measurement.emptyPercentage,
      'no-flex-parent': () => measurement.itemOf === null && !inGrid,
      'no-grid-parent': () => !inGrid && targetGrid?.path !== target.path,
      fits: () => (findItem(measurement.around, target.path)?.line.room ?? -1) >= 0,
      'not-positioned': () => target.computed.position === 'static' && measurement.inside === null,
      'one-line': () =>
        /flex/.test(target.computed.display ?? '') && target.computed['flex-wrap'] === 'nowrap',
    }[when.what]()
  if (when.type === 'measured' && when.what === 'room') {
    const room = findItem(measurement.around, target.path)?.line.room
    return typeof room === 'number' && room <= when.atMost
  }
  if (when.type === 'measured' && when.what === 'padding-and-border')
    return Math.max(...target.padding, ...target.border) <= when.atMost
  if (when.type === 'measured') {
    if (targetGrid?.path === target.path)
      return (freeSpace(targetGrid, targetGrid.columns) ?? 1) <= when.atMost
    const flow = measureFlow(target)
    // Each line of a wrapping flex container has its own free space, and only the first is measured.
    if (!flow || (flow.lines > 1 && /flex/.test(target.computed.display ?? ''))) return false
    return flow.free <= when.atMost
  }
  const value = target.computed[when.property]
  if (value === undefined) return false
  return when.values.includes(value) === (when.is === 'one-of')
}

/** Why a property can do nothing on the target at all, if so. */
export const blocked = (requires: Rule[], measurement: Measurement) =>
  measurement.target
    ? requires.find(({ kind, when }) => kind === 'context' && applies(when, measurement))
    : undefined

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next.push(
        Math.min(next[j - 1]! + 1, row[j]! + 1, row[j - 1]! + Number(a[i - 1] !== b[j - 1])),
      )
    row = next
  }
  return row[b.length]!
}

/** The known word closest to a misspelt one, if any is close enough to be meant. */
export function suggest(word: string, known: string[]) {
  const best = known
    .map((option) => ({ option, away: distance(word.toLowerCase(), option) }))
    .sort((a, b) => a.away - b.away)[0]
  return best && best.away > 0 && best.away <= Math.max(1, Math.floor(word.length / 3))
    ? best.option
    : undefined
}

export function invalidValue(property: string, value: string, known: string[]): Problem {
  const close = suggest(value, known)
  return {
    id: `invalid:${property}`,
    message:
      `This browser does not accept “${value}” for ${property}, so it ignores the declaration.` +
      (close
        ? ` Did you mean ${close}?`
        : property === 'grid-template-areas'
          ? ' Every row needs the same number of names, and every area must be a rectangle.'
          : value.includes(':')
            ? ' It runs on into the next line, so a semicolon is probably missing.'
            : ' Check the spelling, the unit and the brackets.'),
    fix: close ? { property, value: close } : undefined,
  }
}

/**
 * Reasons why a style has no visible effect, most basic first. Only what can be checked is listed:
 * an empty result does not prove that everything works.
 */
export function diagnose(
  css: string,
  selector: string,
  subjects: Subject[],
  measurement: Measurement | undefined,
  accepts: Accepts = browserAccepts,
): Problem[] {
  if (!isComplete(css))
    return [
      {
        id: 'unclosed',
        message:
          'A bracket, quote or comment in the CSS is not closed, so the browser has to guess where it ends. The controls work again once it is closed.',
      },
    ]
  const problems: Problem[] = []
  const known = new Map(subjects.map((subject) => [subject.property, subject.known]))
  const all = declarationsFor(css, selector)
  const checked = new Set<string>()
  for (const { property, value } of all) {
    if (checked.has(property + value) || accepts(property, value)) continue
    checked.add(property + value)
    // Every property accepts "initial", unless the browser does not know the property.
    problems.push(
      accepts(property, 'initial')
        ? invalidValue(property, value, known.get(property) ?? [])
        : {
            id: `unknown:${property}`,
            // Everything with a control is a real property.
            message: known.has(property)
              ? `This browser does not have ${property}, so it ignores the declaration.`
              : `This browser does not know a property called ${property}. It is misspelt, or too new for this browser.`,
          },
    )
  }
  if (!measurement) return problems
  if (!measurement.target)
    return [
      ...problems,
      {
        id: 'no-target',
        message: `Nothing in the HTML matches ${selector}, so its styles have nothing to apply to.`,
      },
    ]

  for (const { name, by } of measurement.overridden)
    problems.push({
      id: `overridden:${name}`,
      message:
        by === 'style'
          ? `Another value wins for ${name}: the style attribute in the HTML.`
          : `Another rule wins for ${name}${by ? `: ${by}` : ''}. It is more specific, comes later or uses !important.`,
    })

  const hidden = measurement.target.computed.display === 'none'
  if (hidden && subjects[0]?.property !== 'display')
    return [
      ...problems,
      {
        id: 'hidden',
        message:
          'display: none removes the element from the page, so none of its other styles show.',
        fix: { property: 'display', value: 'block' },
      },
    ]
  // One missing condition usually stops several properties, so only the first one is reported.
  for (const { property, requires } of subjects) {
    const main = property === subjects[0]!.property
    if (!main && readValue(css, selector, property, accepts) === undefined) continue
    const rule = requires.find(({ when }) => applies(when, measurement))
    if (!rule) continue
    problems.push({ id: rule.id, message: rule.explain, fix: rule.fix })
    break
  }
  return problems
}
