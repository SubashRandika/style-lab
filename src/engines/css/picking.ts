import { isComplete, rulesOf, type Rule } from './source'

// A lesson about selectors is about the last rule in the code. This finds and changes its selector.
// What it picks is for the browser to say.

/** The last rule, after the rules it is nested in. Undefined while there is none, or a bracket is open. */
export function lastRule(css: string): Rule[] | undefined {
  if (!isComplete(css)) return
  const chain: Rule[] = []
  for (let rules = rulesOf(css); ; rules = chain.at(-1)!.rules) {
    const last = rules.findLast(({ selector }) => !selector.startsWith('@'))
    if (!last) return chain.length > 0 ? chain : undefined
    chain.push(last)
  }
}

export const pickedWith = (css: string) => lastRule(css)?.map(({ selector }) => selector)

/** Gives the last rule another selector, and leaves everything else as it was written. */
export function writeSelector(css: string, selector: string) {
  const rule = lastRule(css)?.at(-1)
  return rule && `${css.slice(0, rule.start)}${selector} ${css.slice(rule.bodyStart - 1)}`
}
