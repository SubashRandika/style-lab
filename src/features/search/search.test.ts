import { expect, test } from 'vitest'
import { features } from '@/content/curriculum'
import { examples } from '@/content/examples'
import { motionExamples } from '@/content/motion'
import { responsivePages } from '@/content/responsive'
import { entries } from './entries'
import { createSearch } from './search'

const search = createSearch(entries)
const titles = (query: string) => search(query).map(({ title }) => title)

test.each([
  ['justify', 'justify-content'],
  ['justfy', 'justify-content'],
  ['justify-content', 'justify-content'],
  ['space-between', 'justify-content'],
  ['center a div', 'justify-content'],
  ['how do I center a div?', 'justify-content'],
  ['item does not shrink', 'min-width'],
  ['push to the right', 'margin-left'],
  ['refuse to shrink', 'Items that refuse to shrink'],
  ['box-pack', 'box-pack'],
  ['page scrolls sideways', 'Why does this page scroll sideways?'],
  ['x-ray', 'CSS X-Ray'],
  ['z-index', 'z-index'],
  ['color', 'color'],
  ['grid', 'grid'],
  ['media', '@media'],
  [':has', ':has()'],
  ['linear-gradient', '<gradient>'],
  ['settings', 'Settings'],
  ['margins collapse', 'Margins that collapse'],
  ['fit-content', 'Sizes that come from the content'],
  ['min-width', 'min-width'],
  ['margin', 'margin'],
  ['rtl', 'Logical sizes and spacing'],
  ['my grid overflows', 'Columns sized by their content'],
  ['columns not equal', 'Columns sized by their content'],
  ['auto-fit does nothing', 'auto-fit and auto-fill'],
  ['extra row', 'grid-auto-rows'],
  ['subgrid', 'subgrid'],
])('"%s" finds %s first', (query, title) => expect(titles(query)[0]).toBe(title))

test('the X-Ray examples are found by their question and by the problem', () => {
  for (const { title } of examples) expect(titles(title)[0]).toBe(title)
  expect(titles('z-index not working').slice(0, 3)).toContain(
    'Why is my z-index: 999 still behind?',
  )
  expect(titles('sticky not working').slice(0, 3)).toContain(
    'Why does this sticky heading not stick?',
  )
})

test('nonsense finds nothing', () => {
  expect(titles('qqqqzzzz')).toEqual([])
})

test('an empty search offers only what can be used now', () => {
  expect(
    search(' ').every(({ detail }) =>
      ['Lesson', 'Module', 'Page', 'Property Lab'].includes(detail),
    ),
  ).toBe(true)
})

test('every feature is there, and says so when it has no lesson', () => {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  expect(byId.size).toBe(entries.length)
  for (const { id, progress } of features)
    expect(byId.get(id)?.detail.includes('no lesson yet'), id).toBe(progress === 'none')
})

test('the pages of the Responsive Universe are found by their question', () => {
  for (const { title } of responsivePages) expect(titles(title)[0]).toBe(title)
  expect(titles('responsive universe')[0]).toBe('Responsive Universe')
})

test('the movements of the Motion Studio are found by their question', () => {
  for (const { title } of motionExamples) expect(titles(title)[0]).toBe(title)
  expect(titles('motion studio')[0]).toBe('Motion Studio')
})
