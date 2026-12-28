import { expect, test } from 'vitest'
import { comparisons, checkComparisons } from '@/content/comparisons'
import { beforeAndAfterPath, comparisonKey } from '@/content/comparisons/path'
import { kinds } from '@/content/comparisons/schema'
import { experimentPath } from '@/content/experiments/path'
import { differingLines } from '@/engines/compare/lines'
import { summary } from './widths'

const everything = { property: () => true, feature: () => true }

test('the brief’s comparisons are all there, and every kind has one', () => {
  expect(comparisons.map(({ id }) => id)).toEqual(
    expect.arrayContaining([
      'auto-fit-or-auto-fill',
      'flexbox-or-grid',
      'media-or-container-query',
      'contain-or-cover',
      'em-or-rem',
      'relative-or-absolute',
      'fixed-or-sticky',
      'content-box-or-border-box',
      'margin-or-gap',
      'transition-or-animation',
      'physical-or-logical',
    ]),
  )
  for (const { id } of kinds)
    expect(
      comparisons.some(({ kind }) => kind === id),
      id,
    ).toBe(true)
})

test('no comparison names a winner in general', () => {
  for (const { id, why, a, b } of comparisons)
    expect(`${why} ${a.suits} ${b.suits}`, id).not.toMatch(
      /\b(better|best|worse|always use|never use|instead|modern|outdated|should use)\b/i,
    )
})

test('the two sides of each differ in their code, and only the CSS is given twice', () => {
  for (const { id, a, b } of comparisons) {
    const lines = differingLines(a.css, b.css)
    expect([...lines.a, ...lines.b].some(Boolean), id).toBe(true)
  }
})

test('a comparison that refers to something missing stops the build', () => {
  const [one, ...others] = comparisons
  const check = (change: object) => () =>
    checkComparisons([{ ...one!, ...change }, ...others], everything)
  expect(check({})).not.toThrow()
  expect(check({ id: 'before-and-after' })).toThrow('name that is taken')
  expect(check({ start: '.gone' })).toThrow('no element .gone')
  expect(check({ a: { ...one!.a, css: '.list {' } })).toThrow('open bracket')
  expect(() => checkComparisons(comparisons, { ...everything, property: () => false })).toThrow(
    'no control for',
  )
  expect(() => checkComparisons([one!], everything)).toThrow('No comparison is about')
})

test('saved work leads back to where it was made', () => {
  expect(experimentPath(comparisonKey('em-or-rem'))).toBe('/studios/compare/em-or-rem')
  expect(beforeAndAfterPath('component:chat', 'copy:5')).toBe(
    '/studios/compare/before-and-after?of=component%3Achat&saved=copy%3A5',
  )
})

test('five widths are summed up in one sentence', () => {
  const at = (...differing: number[]) =>
    summary([320, 480, 640].map((width, i) => ({ width, differing: differing[i]!, of: 9 })))
  expect(at(0, 0, 0)).toBe('No box differs at any of these widths.')
  expect(at(1, 2, 1)).toBe('They differ at every one of these widths.')
  expect(at(0, 2, 1)).toBe('Boxes differ at 480px and 640px. At 320px they are the same.')
})
