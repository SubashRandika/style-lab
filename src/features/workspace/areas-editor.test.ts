import { expect, test } from 'vitest'
import { brokenArea, readMap } from './areas-editor'

test('a map is read row by row, whatever stands around the names', () => {
  expect(readMap('"header header"\n    "menu  content"')).toEqual([
    ['header', 'header'],
    ['menu', 'content'],
  ])
  // Any number of dots is one empty cell.
  expect(readMap(`'a ...' ". b"`)).toEqual([
    ['a', '.'],
    ['.', 'b'],
  ])
  for (const none of [undefined, '', 'none', 'inherit']) expect(readMap(none)).toEqual([])
})

test('an area has to be one rectangle, and empty cells do not', () => {
  const broken = (map: string) => brokenArea(readMap(map))
  expect(broken('"a a" "b c"')).toBeUndefined()
  expect(broken('". a" "a a"')).toBe('a')
  expect(broken('"a b a"')).toBe('a')
  expect(broken('". a ." "b a ."')).toBeUndefined()
})
