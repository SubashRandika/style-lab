import { expect, test } from 'vitest'
import type { Measurement } from '../preview/messages'
import { differingBoxes, unequal } from './boxes'
import { differingLines } from './lines'

type Box = [path: string, x: number, y: number, width: number, height: number, tag?: string]
const page = (...boxes: Box[]) =>
  ({
    width: 400,
    height: 300,
    scroll: { x: 0, y: 0 },
    elements: boxes.map(([path, , , , , tag = 'div']) => ({ path, tag, className: '', text: '' })),
    rects: boxes.map(([, x, y, width, height]) => ({ x, y, width, height })),
  }) as unknown as Measurement
const found = (a: Measurement, b: Measurement) =>
  differingBoxes(a, b).map(({ element, size, place }) => [element.path, size, place])

test('an element with another size or another place is found', () => {
  expect(found(page(['0', 0, 0, 50, 20]), page(['0', 0, 0, 80, 20]))).toEqual([['0', true, false]])
  expect(found(page(['0', 0, 0, 50, 20]), page(['0', 0, 9, 50, 20]))).toEqual([['0', false, true]])
})

test('parts of a pixel are no difference', () => {
  expect(found(page(['0', 0, 0, 50, 20]), page(['0', 0.4, 0, 50.3, 20]))).toEqual([])
})

test('an element that only moved along with the one around it is left out', () => {
  const a = page(['0', 0, 0, 100, 100], ['0.0', 10, 10, 20, 20], ['0.1', 40, 10, 20, 20])
  const b = page(['0', 0, 30, 100, 100], ['0.0', 10, 40, 20, 20], ['0.1', 60, 40, 20, 20])
  expect(found(a, b)).toEqual([
    ['0', false, true],
    ['0.1', false, true],
  ])
})

test('an element that stayed while the one around it moved has not moved', () => {
  const a = page(['0', 0, 0, 100, 100], ['0.0', 0, 50, 20, 20])
  const b = page(['0', 0, 30, 100, 70], ['0.0', 0, 50, 20, 20])
  expect(found(a, b)).toEqual([['0', true, true]])
})

test('an element that is hidden on one side is found', () => {
  expect(found(page(['0', 5, 5, 50, 20]), page(['0', 0, 0, 0, 0]))).toEqual([['0', true, false]])
})

test('only elements that both sides have are compared', () => {
  const a = page(['0', 0, 0, 50, 20], ['1', 0, 20, 50, 20])
  expect(found(a, page(['0', 0, 0, 90, 20, 'p']))).toEqual([])
})

test('conditions that are not equal are named', () => {
  const [a, b] = [page(), page()]
  expect(unequal(a, b, { a: '<p>', b: '<p>' })).toEqual([])
  const other = { ...b, width: 300, scroll: { x: 0, y: 40 } }
  expect(unequal(a, other, { a: '<p>', b: '<b>' })).toEqual(['html', 'size', 'scroll'])
})

const marked = (a: string, b: string) => {
  const lines = differingLines(a, b)
  const pick = (text: string, marks: boolean[]) => text.split('\n').filter((_, i) => marks[i])
  return [pick(a, lines.a), pick(b, lines.b)]
}

test('only lines that the other code does not have are marked', () => {
  expect(
    marked('.a {\n  gap: 1px;\n  color: red;\n}', '.a {\n  gap: 2px;\n  color: red;\n}'),
  ).toEqual([['  gap: 1px;'], ['  gap: 2px;']])
  expect(marked('a\nb\nc', 'a\nx\nb\ny\nc')).toEqual([[], ['x', 'y']])
  expect(marked('same', 'same')).toEqual([[], []])
  expect(marked('', 'a')).toEqual([[], ['a']])
})

test('spaces and empty lines are no difference', () => {
  expect(marked('a\n  b\nc', 'a\n\nb\nc')).toEqual([[], []])
})

test('very long code is still marked without waiting', () => {
  const long = (name: string) => Array.from({ length: 3000 }, (_, i) => `${name}${i}`).join('\n')
  const { a, b } = differingLines(`x\n${long('a')}\ny`, `x\n${long('b')}\ny`)
  expect(a.filter(Boolean)).toHaveLength(3000)
  expect([a[0], b.at(-1)]).toEqual([false, false])
})
