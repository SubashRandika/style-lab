import { expect, test } from 'vitest'
import { entries, search } from './entries'

const titles = (query: string) => search(query).map(({ title }) => title)

test('an empty search lists everything', () => {
  expect(search('  ')).toHaveLength(entries.length)
})

test('finds by title, value and topic, ignoring case', () => {
  expect(titles('JUSTIFY')[0]).toBe('justify-content')
  expect(titles('space-between')).toContain('justify-content')
  expect(titles('flexbox')).toContain('justify-content')
  expect(titles('dark')).toContain('Settings')
})

test('every word must match, in any order', () => {
  expect(titles('content justify')).toContain('justify-content')
  expect(titles('justify nonsense')).toEqual([])
})

test('a match in the title comes before one in the summary', () => {
  expect(titles('grid')[0]).toMatch(/grid/i)
})

test('each entry can be told apart, and planned ones say so', () => {
  const ids = entries.map(({ kind, title }) => `${kind}:${title}`)
  expect(new Set(ids).size).toBe(ids.length)
  for (const entry of entries.filter(({ path }) => path.startsWith('/#')))
    expect(entry.kind).toBe('Planned module')
})
