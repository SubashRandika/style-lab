import { beforeEach, expect, test, vi } from 'vitest'
import { createExperiment, MAX_SOURCE, newStep, redoable, undoable } from './experiment'
import { readSaved } from './saved'

beforeEach(() => void vi.stubGlobal('CSS', { supports: () => true }))
const css = '.a {\n  gap: 1px;\n}'
const start = () => createExperiment({ html: '<p class="a">', css }, '.a')

test('a control changes the CSS text, and undo brings it back', () => {
  const store = start()
  const { setValue, undo, redo } = store.getState()
  setValue('gap', '5px')
  setValue('color', 'red')
  expect(store.getState().history.present.css).toBe('.a {\n  gap: 5px;\n  color: red;\n}')
  setValue('gap', null)
  expect(store.getState().history.present.css).toBe('.a {\n  color: red;\n}')
  for (let i = 0; i < 3; i++) undo()
  expect(store.getState().history.present.css).toBe(css)
  redo()
  expect(store.getState().history.present.css).toContain('5px')
})

test('reset returns to the start and can itself be undone', () => {
  const store = start()
  store.getState().edit({ html: '<b>', css: '' })
  store.getState().reset()
  expect(store.getState().history.present).toEqual({ html: '<p class="a">', css })
  store.getState().undo()
  expect(store.getState().history.present.html).toBe('<b>')
})

test('no step is recorded when nothing changed, the CSS is broken or it is too long', () => {
  const store = start()
  const { setValue, edit } = store.getState()
  setValue('gap', '1px')
  edit({ css })
  edit({ css: 'x'.repeat(MAX_SOURCE + 1) })
  expect(store.getState().history.past).toHaveLength(0)
  edit({ css: '.a {' })
  setValue('gap', '9px')
  expect(store.getState().history.present.css).toBe('.a {')
})

test('damaged saved work is refused as a whole', () => {
  const good = {
    version: 1,
    id: 'current:gap',
    property: 'gap',
    name: null,
    html: '',
    css: '',
    created: 1,
    modified: 2,
  }
  expect(readSaved({ ...good, extra: 1 })).toEqual(good)
  const other = { html: '<i>', css: 'x' }
  expect(readSaved({ ...good, other })).toEqual({ ...good, other })
  for (const change of [
    { version: 2 },
    { css: 5 },
    { html: 'x'.repeat(MAX_SOURCE + 1) },
    { name: undefined },
    { modified: 'today' },
    { other: { html: '' } },
    { other: null },
  ])
    expect(readSaved({ ...good, ...change }), JSON.stringify(change).slice(0, 50)).toBeUndefined()
  for (const value of [null, undefined, 'text', []]) expect(readSaved(value)).toBeUndefined()
})

test('changes go into the rule of the selected element, and only that one is reset', () => {
  const both = '.a {\n  gap: 1px;\n}\n\n.b {\n  gap: 2px;\n}'
  const store = createExperiment({ html: '', css: both }, '.a')
  const { setValue, pick, choose, resetTarget, undo } = store.getState()
  setValue('gap', '5px')
  pick('0.1')
  choose('.b')
  setValue('gap', '6px')
  expect(store.getState().history.present.css).toBe(
    both.replace('1px', '5px').replace('2px', '6px'),
  )
  resetTarget()
  expect(store.getState().history.present.css).toBe(both.replace('1px', '5px'))
  undo()
  expect(store.getState().history.present.css).toContain('6px')
  // The next element chooses its own rule again.
  pick('0.0')
  expect(store.getState().wanted).toBeNull()
})

test('two sides have one order of steps, and a change to both is one of them', () => {
  const [a, b] = [start(), start()]
  const pair = [a, b]
  const gaps = () => pair.map((one) => /gap: (\w+)/.exec(one.getState().history.present.css)![1])
  const both = (value: string, key?: string, step = newStep()) =>
    pair.forEach((one) => one.getState().setValue('gap', value, key, step))
  const undo = () => undoable(pair).forEach((one) => one.getState().undo())
  const redo = () => redoable(pair).forEach((one) => one.getState().redo())

  a.getState().setValue('gap', '2px')
  // A drag: three changes, one step.
  for (const value of ['3px', '4px', '5px']) both(value, 'gap')
  pair.forEach((one) => one.getState().settle())
  b.getState().setValue('gap', '9px')
  expect(gaps()).toEqual(['5px', '9px'])
  undo()
  expect(gaps()).toEqual(['5px', '5px'])
  undo()
  expect(gaps()).toEqual(['2px', '1px'])
  undo()
  expect(gaps()).toEqual(['1px', '1px'])
  expect(undoable(pair)).toEqual([])
  redo()
  redo()
  expect(gaps()).toEqual(['5px', '5px'])
  // A new change on one side also ends what could be redone on the other.
  a.getState().setValue('gap', '7px')
  expect(redoable(pair)).toEqual([])
})
