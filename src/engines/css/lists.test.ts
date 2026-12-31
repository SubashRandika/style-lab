import { describe, expect, it } from 'vitest'
import { splitList, writeEntry } from './lists'

describe('splitList', () => {
  it('splits at commas that are not inside brackets', () => {
    expect(splitList('ease, cubic-bezier(0, 0, 1, 1) , steps(2, end)')).toEqual([
      'ease',
      'cubic-bezier(0, 0, 1, 1)',
      'steps(2, end)',
    ])
  })
})

describe('writeEntry', () => {
  it('changes one entry', () => {
    expect(writeEntry('1s, 2s, 3s', 1, 3, '5s')).toBe('1s, 5s, 3s')
  })
  it('first repeats a list that is too short, as the browser does', () => {
    expect(writeEntry('1s, 2s', 2, 3, '5s')).toBe('1s, 2s, 5s')
    expect(writeEntry('1s', 0, 3, '5s')).toBe('5s, 1s, 1s')
  })
  it('leaves out what is more than there are entries', () => {
    expect(writeEntry('1s, 2s, 3s', 0, 1, '5s')).toBe('5s')
  })
  it('takes an entry out, and gives null for the last one', () => {
    expect(writeEntry('1s, 2s', 2, 3, null)).toBe('1s, 2s')
    expect(writeEntry('1s', 0, 1, null)).toBeNull()
  })
})
