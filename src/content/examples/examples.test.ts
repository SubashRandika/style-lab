import { expect, test } from 'vitest'
import { experimentPath } from '../experiments/path'
import { properties } from '../experiments/properties'
import { checkExamples, exampleData, examples, viewOf } from '.'
import { exampleKey, exampleOf, examplePath } from './path'
import { exampleSchema, views } from './schema'

const everything = { property: () => true, feature: () => true }

test('every view has an example, and an example opens in its view', () => {
  for (const view of Object.keys(views))
    expect(
      examples.some((one) => one.view === view),
      view,
    ).toBe(true)
  expect(viewOf({ view: 'grid' })).toBe('items')
  expect(viewOf({ view: 'stacking' })).toBe('stacking')
})

test('an example that refers to something missing stops the build', () => {
  const [one, ...others] = examples
  const check = (change: object) => () =>
    checkExamples([{ ...one!, ...change }, ...others], everything)
  expect(check({})).not.toThrow()
  expect(check({ id: others[0]!.id })).toThrow('same name')
  expect(check({ css: '.note {' })).toThrow('open bracket')
  expect(check({ start: '.gone' })).toThrow('no rule for .gone')
  expect(check({ tries: [{ text: 'x', on: '.gone' }] })).toThrow('no element .gone')
  const without = (change: object) => () => checkExamples(examples, { ...everything, ...change })
  expect(without({ property: () => false })).toThrow('no control for')
  expect(without({ feature: () => false })).toThrow('unknown')
  expect(() => checkExamples([one!], everything)).toThrow('No X-Ray example shows')
  expect(exampleSchema.safeParse({ ...one, view: 'depth' }).success).toBe(false)
})

test('an example runs no script, sends nothing and loads nothing from outside', () => {
  for (const { id, html, css } of examples)
    expect(html + css, id).not.toMatch(
      /<script|<iframe|\son\w+=|action=|@import|https?:(?!\/\/www\.w3\.org)/i,
    )
})

test('work on an example is found again under its own name', () => {
  for (const one of examples) {
    const key = exampleKey(one.id)
    expect(exampleData(one, properties).experiment.id).toBe(key)
    expect(exampleOf(key)).toBe(one.id)
    expect(experimentPath(key)).toBe(examplePath(one.id))
  }
})
