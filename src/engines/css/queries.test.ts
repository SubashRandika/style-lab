import { expect, test } from 'vitest'
import { conditionsOf, named, queriesOf, simulate, writeQuery } from './queries'

const css = `/* @media (min-width: 1px) { */
.a::before { content: '@media (min-width: 2px) {'; }
@media (min-width: 40rem) and (max-width: 900px) { .a { gap: 1px; } }
@media (30em <= width < 1000px) { .a { gap: 2px; } }
.card { @container shelf (inline-size > 300.5px) { gap: 3px; } }
@media print { .a { gap: 4px; } }
`

test('finds every size in a query, and nothing in comments, text or declarations', () => {
  expect(
    queriesOf(css).map(({ kind, feature, value, unit, px }) => [kind, feature, value, unit, px]),
  ).toEqual([
    ['media', 'min-width', 40, 'rem', 640],
    ['media', 'max-width', 900, 'px', 900],
    ['media', 'width', 30, 'em', 480],
    ['media', 'width', 1000, 'px', 1000],
    ['container', 'inline-size', 300.5, 'px', 300.5],
  ])
  expect(conditionsOf(css).map(({ sizes }) => sizes.length)).toEqual([2, 2, 1, 0])
  expect(queriesOf(css)[4]!.condition).toBe('shelf (inline-size > 300.5px)')
})

test('changes one size and leaves the rest as it was written', () => {
  const [, second, , , last] = queriesOf(css)
  expect(writeQuery(css, second!, 700)).toBe(css.replace('900px', '700px'))
  expect(writeQuery(css, last!, 20)).toBe(css.replace('300.5px', '20px'))
})

test('a simulated preference changes only what asks for it', () => {
  const page = `:root { color-scheme: light dark; }
@media (prefers-color-scheme: dark) and (min-width: 600px) { .a { color: white; } }
@media not (prefers-reduced-motion) { .a { transition: 1s; } }
.note::after { content: '(prefers-color-scheme: dark)'; }`
  expect(simulate(page, {})).toBe(page)
  const dark = simulate(page, { scheme: 'dark' })
  expect(dark).toContain('color-scheme: dark;')
  expect(dark).toMatch(/@media \(min-height: [\d.]+px\) and \(min-width: 600px\)/)
  expect(dark).toContain('not (prefers-reduced-motion)')
  expect(dark).toContain("content: '(prefers-color-scheme: dark)'")
  const light = simulate(page, { scheme: 'light', motion: 'reduce' })
  expect(light).toContain('color-scheme: light;')
  expect(light).toMatch(/@media \(max-height: [\d.]+px\) and \(min-width: 600px\)/)
  expect(light).toMatch(/@media not \(min-height: [\d.]+px\)/)
})

test('a rewritten condition is shown as it was written', () => {
  for (const feature of [
    '(prefers-color-scheme: dark)',
    '(prefers-color-scheme: light)',
    '(prefers-reduced-motion: reduce)',
    '(prefers-reduced-motion: no-preference)',
  ])
    for (const wish of [
      { scheme: 'dark', motion: 'reduce' },
      { scheme: 'light', motion: 'no-preference' },
    ] as const) {
      const changed = simulate(`@media ${feature} {}`, wish)
      expect(changed).not.toContain('prefers')
      expect(named(changed)).toBe(`@media ${feature} {}`)
    }
  expect(named('(min-height: 0.5px)')).toBe('(min-height: 0.5px)')
})
