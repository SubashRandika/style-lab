import type { AppliedRule, FrameElement, Measurement } from '../preview/messages'
import { rulesOf } from './source'

const same = (selector: string) => selector.replace(/\s+/g, ' ').trim()
const NAME = /^-?[a-z_][\w-]*$/i

/**
 * Rules that the controls can change: in the learner's CSS and true all the time. In the Motion
 * Studio a rule with :hover stays true as well.
 */
export function changeable(rules: AppliedRule[], css: string, held = false) {
  const written = new Set(rulesOf(css).map(({ selector }) => same(selector)))
  return rules
    .filter(({ own, within, selector }) => own && !within && written.has(same(selector)))
    .filter(({ selector }) => held || !/:(hover|focus|active)/.test(selector))
    .map(({ selector }) => same(selector))
    .filter((selector, index, all) => all.indexOf(selector) === index)
}

const className = (element: FrameElement | undefined) =>
  element?.className.split(/\s+/).find((name) => NAME.test(name))

/** For an element without a rule: a selector to write one with. */
function selectorFor(path: string, elements: FrameElement[]) {
  const at = (one: string) => elements.find((element) => element.path === one)
  const own = className(at(path))
  if (own) return `.${own}`
  for (let up = path; up.includes('.');) {
    up = up.slice(0, up.lastIndexOf('.'))
    const name = className(at(up))
    if (name) return `.${name} ${at(path)!.tag}`
  }
  return at(path)?.tag ?? '*'
}

/**
 * The rule that a change to the selected element goes into: the one that was asked for, or the one
 * for its first class, or the last one that applies.
 */
export function chooseRule(
  { target, rules, elements }: Measurement,
  css: string,
  wanted?: string,
  held?: boolean,
) {
  if (!target) return
  const all = changeable(rules, css, held)
  if (wanted && all.includes(wanted)) return wanted
  const first = `.${className(elements.find(({ path }) => path === target.path))}`
  return all.includes(first) ? first : (all.at(-1) ?? selectorFor(target.path, elements))
}
