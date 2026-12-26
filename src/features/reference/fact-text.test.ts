import { expect, test } from 'vitest'
import { factById } from '@/registry'
import { factRows, NOT_LISTED, supportText } from './fact-text'

// Expected values were written from memory, not copied from the generated data. They have not been
// compared with the published specifications yet.
test.each([
  ['justify-content', 'normal', 'no'],
  ['display', 'inline', 'no'],
  ['position', 'static', 'no'],
  ['color', 'CanvasText', 'yes'],
  ['font-size', 'medium', 'yes'],
  ['line-height', 'normal', 'yes'],
  ['flex-shrink', '1', 'no'],
  ['z-index', 'auto', 'no'],
  ['opacity', '1', 'no'],
  ['visibility', 'visible', 'yes'],
])('%s starts as %s and inherits: %s', (name, initial, inherited) => {
  expect(factById.get(`property:${name}`)).toMatchObject({ initial, inherited })
})

test('a missing fact is reported, never left out', () => {
  const rows = factRows({ ...factById.get('property:gap')!, initial: undefined })
  expect(rows.find(({ name }) => name === 'Initial value')?.value).toBe(NOT_LISTED)
})

test('support is put into words', () => {
  expect(supportText({ since: '29' })).toBe('29')
  expect(supportText({ since: '≤37' })).toBe('37 or earlier')
  expect(supportText({ since: '15', note: 'prefix' })).toBe('15, with a vendor prefix')
  expect(supportText({ since: null })).toBe('No')
  expect(supportText({ since: null, note: 'unknown' })).toBe(NOT_LISTED)
  expect(supportText({ since: 'preview', note: 'preview' })).toBe('Preview versions only')
})
