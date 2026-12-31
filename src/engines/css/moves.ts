// Finds what the code says about one movement, and changes it. A transition or an animation is one
// entry in several lists, such as transition-duration. The browser says which rules are true.

import type { Move } from '../preview/messages'
import { writtenHover } from './hover'
import { addKeyframes } from './keyframes'
import { splitList, writeEntry } from './lists'
import { browserAccepts, declarationsFor, removeValue, rulesFor, writeValue } from './source'

type Known = Pick<Move, 'kind' | 'name' | 'rules' | 'lists'>
const MAIN = { animation: 'animation-name', transition: 'transition-property' }

/** Where it is in its lists. Undefined when a shorthand such as inset stands for its property. */
export function placeOf({ kind, name, lists }: Known) {
  const names = splitList(new Map(lists).get(MAIN[kind]) ?? '')
  const quoted = (one: string) => one.replace(/^(["'])(.*)\1$/, '$2')
  let index = names.findLastIndex((one) => quoted(one) === name)
  if (index < 0 && kind === 'transition')
    index = names.findLastIndex((one) => one === 'all' || name.startsWith(`${one}-`))
  return index < 0 ? undefined : { index, count: names.length }
}

const rulesIn = (css: string, { rules }: Known) =>
  [...new Set(rules.map(writtenHover))].filter((rule) => rulesFor(css, rule).length > 0)

/** The last rule that sets it, also through the shorthand. */
const ruleWith = (css: string, move: Known, property: string) =>
  rulesIn(css, move).findLast((rule) =>
    declarationsFor(css, rule).some(
      (one) => one.property === property || one.property === move.kind,
    ),
  )

/** Not when it is inside @media or @supports, or in the HTML. */
export const isReachable = (css: string, move: Known) =>
  ruleWith(css, move, MAIN[move.kind]) !== undefined

const declared = (css: string, rule: string, property: string) =>
  declarationsFor(css, rule).findLast((one) => one.property === property)?.value

/** The whole list as the code has it, or as the browser reports it. */
function listOf(css: string, move: Known, property: string) {
  const rule = ruleWith(css, move, property)
  const own = rule && declared(css, rule, property)
  // A variable can stand for a part of the list, so only the browser knows its entries.
  return own && !own.includes('var(') ? own : (new Map(move.lists).get(property) ?? '')
}

/** Its own value of a list, such as "160ms". */
export function readMove(css: string, move: Known, property: string) {
  const place = placeOf(move)
  const list = splitList(listOf(css, move, property))
  return place && list.length > 0 ? list[place.index % list.length] : undefined
}

/** Undefined when there is no rule to write in. */
export function writeMove(
  css: string,
  move: Known,
  property: string,
  value: string,
  accepts = browserAccepts,
) {
  const place = placeOf(move)
  const rule = ruleWith(css, move, property) ?? ruleWith(css, move, MAIN[move.kind])
  if (!place || !rule) return
  const list = writeEntry(listOf(css, move, property), place.index, place.count, value)
  return list === null ? undefined : writeValue(css, rule, property, list, accepts)
}

/** Takes it out of every list in every rule for it. */
export function removeMove(css: string, move: Known, accepts = browserAccepts) {
  const place = placeOf(move)
  if (!place) return
  const names = [move.kind, ...move.lists.map(([property]) => property)]
  let next: string | undefined = css
  for (const rule of rulesIn(css, move))
    for (const property of names) {
      const own: string | undefined = next && declared(next, rule, property)
      if (!next || own === undefined) continue
      const entries = splitList(own)
      // One entry stands for all of them, so the others still need it.
      if (entries.length === 1 && place.count > 1 && property !== move.kind) continue
      const list = writeEntry(own, place.index, place.count, null)
      next =
        list === null
          ? removeValue(next, rule, property)
          : writeValue(next, rule, property, list, accepts)
    }
  return next
}

/** Adds an entry to a list of a rule, after those that the element has already. */
function append(
  css: string,
  rule: string,
  property: string,
  value: string,
  now: string,
  accepts = browserAccepts,
) {
  const own = declared(css, rule, property) ?? now
  const list = splitList(own).filter((one) => one && one !== 'none' && one !== 'all')
  return writeValue(css, rule, property, [...list, value].join(', '), accepts)
}

export function addTransition(
  css: string,
  rule: string,
  property: string,
  now = '',
  accepts = browserAccepts,
) {
  const next = append(css, rule, 'transition-property', property, now, accepts)
  if (!next || declared(next, rule, 'transition-duration') || now) return next
  return writeValue(next, rule, 'transition-duration', '200ms', accepts)
}

/** With @keyframes of its own, which fade it in. */
export function addAnimation(css: string, rule: string, now = '', accepts = browserAccepts) {
  const added = addKeyframes(css, 'appear')
  let next = append(added.css, rule, 'animation-name', added.name, now, accepts)
  if (!next || now) return next
  for (const [property, value] of [
    ['animation-duration', '600ms'],
    ['animation-fill-mode', 'both'],
  ] as const)
    if (next && !declared(next, rule, property))
      next = writeValue(next, rule, property, value, accepts)
  return next
}

/** "0.16s" or "160ms" in milliseconds. */
export function readTime(value: string | undefined) {
  const [, number, unit] = /^([+-]?\d*\.?\d+)(ms|s)$/i.exec(value ?? '') ?? []
  if (number === undefined) return
  return Math.round(Number(number) * (unit!.toLowerCase() === 's' ? 1000 : 1) * 100) / 100
}
