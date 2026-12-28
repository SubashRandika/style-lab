import { expect, test } from 'vitest'
import type { Declared } from '../preview/messages'
import { isCertain, judge, specificity } from './cascade'

test.each([
  ['*', 0, 0, 0],
  ['p', 0, 0, 1],
  ['.a', 0, 1, 0],
  ['#a', 1, 0, 0],
  ['ul li.item#one', 1, 1, 2],
  ['a[href^="x, .y"]:hover', 0, 2, 1],
  ['p::before', 0, 0, 2],
  ['p:before', 0, 0, 2],
  ['li:nth-child(2n + 1)', 0, 1, 1],
  ['li:nth-child(2 of .a, #b)', 1, 1, 1],
  [':is(p, .a, #a) b', 1, 0, 1],
  [':not(.a.b, p)', 0, 2, 0],
  ['article:has(> img.large)', 0, 1, 2],
  [':where(#a .b) p', 0, 0, 1],
  [':is(:where(#a), p)', 0, 0, 1],
  ['.a > .b + p ~ i', 0, 2, 2],
  ['.a\\:hover', 0, 1, 0],
  ['.\\31 0', 0, 1, 0],
  ['svg|a', 0, 0, 1],
  ['*|*', 0, 0, 0],
  ['.größe', 0, 1, 0],
  ['p:lang(en)', 0, 1, 1],
])('%s counts %i, %i, %i', (selector, ...expected) =>
  expect(specificity(selector)).toEqual(expected),
)

let order = 0
const declared = (selector: string, change: Partial<Declared> = {}): Declared => ({
  selector,
  parts: [selector],
  layer: [],
  near: null,
  within: '',
  own: true,
  order: ++order,
  inline: false,
  value: selector,
  important: false,
  gives: [selector],
  ...change,
})
const sorted = (entries: Declared[], layers: string[][] = []) =>
  judge(entries, layers).map(({ value, beaten }) => [value, beaten])

test('each step decides before the next one is asked', () => {
  expect(
    sorted([
      declared('style', { inline: true }),
      declared('.a'),
      declared('p'),
      declared('.b'),
      declared('#a', { layer: ['x'] }),
      declared('i', { important: true }),
    ]),
  ).toEqual([
    ['i', undefined],
    ['style', 'important'],
    ['.b', 'inline'],
    ['.a', 'order'],
    ['p', 'specificity'],
    ['#a', 'layer'],
  ])
})

test('layers are compared by their order, and the other way round with !important', () => {
  const layers = [['base'], ['base', 'inner'], ['theme']]
  const all = (important: boolean) => [
    declared('none', { important }),
    declared('base', { important, layer: ['base'] }),
    declared('inner', { important, layer: ['base', 'inner'] }),
    declared('theme', { important, layer: ['theme'] }),
  ]
  const names = (important: boolean) => sorted(all(important), layers).map(([value]) => value)
  expect(names(false)).toEqual(['none', 'theme', 'base', 'inner'])
  expect(names(true)).toEqual(['inner', 'base', 'theme', 'none'])
})

test('a closer scope wins over the order, and any scope over none', () => {
  expect(
    sorted([
      declared('near', { near: 1 }),
      declared('far', { near: 4 }),
      declared('without', { near: null }),
    ]),
  ).toEqual([
    ['near', undefined],
    ['far', 'scope'],
    ['without', 'scope'],
  ])
})

test('only the part of a list that matches counts', () => {
  const [first] = judge(
    [declared('p, #gone', { parts: ['p'] }), declared('.a, i', { parts: ['.a', 'i'] })],
    [],
  )
  expect(first!.selector).toBe('.a, i')
  expect(first!.specificity).toEqual([0, 1, 0])
})

test('a winner counts only when it gives what the browser uses', () => {
  const one = (change: Partial<Declared>) => judge([declared('.a', change)], [])[0]
  expect(isCertain(one({}), ['.a'])).toBe(true)
  expect(isCertain(one({}), ['red'])).toBe(false)
  expect(isCertain(one({ gives: null }), ['.a'])).toBe(false)
  expect(isCertain(one({ value: 'revert-layer' }), ['.a'])).toBe(false)
  expect(isCertain(undefined, ['.a'])).toBe(false)
})
