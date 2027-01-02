import type { KeptRule } from '../preview/messages'
import { browserAccepts, isComplete, rulesOf, winner, type Accepts, type Rule } from './source'

// Puts what somebody wrote beside what the browser has in its own style sheet. What was kept comes
// from the browser. Only the reason why a line is missing there is worked out from the text.

export type Reason = 'property' | 'value' | 'semicolon' | 'unread' | 'replaced'
export type Line = {
  /** As written, on one line. */
  text: string
  /** The same declaration in the browser's style sheet. Empty when it only has the parts. */
  kept?: string
  why?: Reason
}
/** A rule whose selector the browser does not understand has no lines: all of it is gone. */
export type Reading = { selector: string; lines?: Line[] }

const browserKnows = (selector: string) => {
  try {
    document.createDocumentFragment().querySelector(selector)
    return true
  } catch {
    return false
  }
}

/** Rules outside @media and similar blocks. Those are not compared. */
const written = (css: string) => rulesOf(css).filter(({ selector }) => !selector.startsWith('@'))

/** Undefined when the two cannot be matched for certain. */
export function compareKept(
  css: string,
  kept: KeptRule[],
  accepts: Accepts = browserAccepts,
  knows = browserKnows,
): Reading[] | undefined {
  if (!isComplete(css)) return
  const rules = written(css).map((rule) => ({ rule, known: knows(rule.selector) }))
  if (rules.filter(({ known }) => known).length !== kept.length) return
  const left = [...kept]
  return rules.map(({ rule, known }) => ({
    selector: rule.selector,
    lines: known ? linesOf(rule, new Map(left.shift()), accepts) : undefined,
  }))
}

function linesOf({ declarations, unread }: Rule, values: Map<string, string>, accepts: Accepts) {
  const lines = declarations.map((one) => {
    const { property, value, important, start } = one
    const text = `${property}: ${value}${important ? ' !important' : ''}`
    const line = (rest: Omit<Line, 'text'>) => ({
      start,
      text,
      kept: undefined,
      why: undefined,
      ...rest,
    })
    if (!accepts(property, 'initial')) return line({ why: 'property' })
    if (!accepts(property, value)) return line({ why: value.includes(':') ? 'semicolon' : 'value' })
    if (winner(declarations, property, accepts) !== one) return line({ why: 'replaced' })
    const own = values.get(property)
    return line({ kept: own ? `${property}: ${own}` : '' })
  })
  return [...lines, ...unread.map((one) => ({ ...one, kept: undefined, why: 'unread' as const }))]
    .sort((a, b) => a.start - b.start)
    .map(({ text, kept, why }): Line => ({ text, kept, why }))
}
