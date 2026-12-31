// Finds the steps of @keyframes, and adds, moves and removes them. The values in a step are read and
// written with stepRule() and the functions for any other rule.

import { isComplete, keyframeRules, rulesOf, type Declaration, type Rule } from './source'

export { stepRule } from './source'

export type Step = {
  /** Its places in percent. One step can have several. */
  at: number[]
  selector: string
  declarations: Declaration[]
}
export type Keyframes = { name: string; steps: Step[] }

/** Undefined for a place that the browser cannot read, or that counts from a scroll range. */
function placesOf(selector: string) {
  const places = selector.split(',').map((part) => {
    const text = part.trim().toLowerCase()
    if (text === 'from') return 0
    if (text === 'to') return 100
    const number = /^\+?(\d*\.?\d+)%$/.exec(text)?.[1]
    return number === undefined || Number(number) > 100 ? NaN : Number(number)
  })
  return places.some(Number.isNaN) ? undefined : places
}

const read = (css: string) =>
  keyframeRules(rulesOf(css)).map(({ name, rule }) => ({
    name,
    rule,
    steps: rule.rules.flatMap((one) => {
      const at = placesOf(one.selector)
      return at ? [{ at, rule: one }] : []
    }),
  }))

/** Every @keyframes block with its steps, in the order of the code. */
export const keyframesOf = (css: string): Keyframes[] =>
  read(css).map(({ name, steps }) => ({
    name,
    steps: steps.map(({ at, rule: { selector, declarations } }) => ({
      at,
      selector,
      declarations,
    })),
  }))

const find = (css: string, name: string) =>
  isComplete(css) ? read(css).findLast((one) => one.name === name) : undefined

/** Changes the text before the bracket of a step. */
function writeSelector(css: string, { start, bodyStart }: Rule, change: (parts: string[]) => void) {
  const parts = css.slice(start, bodyStart - 1).split(',')
  const end = /\s*$/.exec(parts.at(-1)!)![0]
  change(parts)
  return css.slice(0, start) + parts.join(',').trim() + end + css.slice(bodyStart - 1)
}

const taken = (steps: { at: number[] }[], at: number) => steps.some((one) => one.at.includes(at))
const possible = (at: number) => at >= 0 && at <= 100

/** Undefined where another step already is: the two would become one. */
export function moveStep(css: string, name: string, index: number, place: number, to: number) {
  const steps = find(css, name)?.steps
  const step = steps?.[index]
  if (!step || !possible(to) || taken(steps!, to)) return
  return writeSelector(css, step.rule, (parts) => {
    parts[place] = parts[place]!.replace(/\S+/, `${to}%`)
  })
}

/** Takes out one place of a step, and the step with its last place. */
export function removeStep(css: string, name: string, index: number, place: number) {
  const step = find(css, name)?.steps[index]
  if (!step) return
  if (step.at.length > 1) return writeSelector(css, step.rule, (parts) => parts.splice(place, 1))
  return css.slice(0, step.rule.start).trimEnd() + css.slice(step.rule.end)
}

/** Adds a step in the order of time. It starts as a copy of the one before it. */
export function addStep(css: string, name: string, at: number) {
  const block = find(css, name)
  if (!block || !possible(at) || taken(block.steps, at)) return
  const first = (step: { at: number[] }) => Math.min(...step.at)
  const sorted = [...block.steps].sort((a, b) => first(a) - first(b))
  const before = sorted.findLast((step) => first(step) < at) ?? sorted[0]
  const next = block.steps.find((step) => first(step) > at)
  const near = (next ?? before)?.rule.start ?? block.rule.start
  const own = /(?:^|\n)([ \t]*)$/.exec(css.slice(0, near))?.[1]
  const deep = before && own !== undefined ? own : '  '
  const lines = (before?.rule.declarations ?? []).map(
    ({ property, value }) => `${deep}  ${property}: ${value};\n`,
  )
  const text = `${at}% {\n${lines.join('')}${deep}}`
  if (next) return `${css.slice(0, near)}${text}\n${deep}${css.slice(near)}`
  const end = block.rule.rules.at(-1)?.end ?? block.rule.bodyStart
  const rest = css.slice(end)
  return `${css.slice(0, end)}\n${deep}${text}${/^\s*\n/.test(rest) ? rest : `\n${rest.trimStart()}`}`
}

/** A block that fades in, with a name that no other block has. */
export function addKeyframes(css: string, wanted: string) {
  const names = new Set(keyframesOf(css).map((one) => one.name))
  let name = wanted
  for (let count = 2; names.has(name); count++) name = `${wanted}-${count}`
  const block = `@keyframes ${name} {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n`
  return { name, css: `${css.trimEnd()}\n\n${block}` }
}
