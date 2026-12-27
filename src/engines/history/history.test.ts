import { expect, test } from 'vitest'
import { change, redo, settle, startHistory, undo } from './history'

test('steps go back and forward again', () => {
  const three = change(change(startHistory(1), 2), 3)
  expect(undo(three).present).toBe(2)
  expect(undo(undo(undo(three))).present).toBe(1)
  expect(redo(undo(three))).toEqual(three)
  expect(redo(three).present).toBe(3)
})

test('a new change after undo forgets what was undone', () => {
  const history = change(undo(change(startHistory(1), 2)), 5)
  expect(redo(history).present).toBe(5)
  expect(undo(history).present).toBe(1)
})

test('one drag is one step, and the next drag is another', () => {
  let history = startHistory(0)
  for (const value of [1, 2, 3]) history = change(history, value, 'width')
  history = settle(history)
  for (const value of [4, 5]) history = change(history, value, 'width')
  expect(undo(history).present).toBe(3)
  expect(undo(undo(history)).present).toBe(0)
})

test('nothing changed means no step, and old steps are dropped at the limit', () => {
  const start = startHistory('a')
  expect(change(start, 'a')).toBe(start)
  let history = startHistory(0)
  for (let i = 1; i <= 250; i++) history = change(history, i)
  expect(history.past).toHaveLength(200)
  expect(history.past[0]).toBe(50)
})
