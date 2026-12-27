import { expect, test } from 'vitest'
import { factById, facts } from '@/registry'
import { factSchema } from '@/registry/schema'
import { checkCurriculum, features, progressOf } from './curriculum'
import { experiments } from './experiments'
import { properties } from './experiments/properties'
import { lessons } from './lessons'
import { steps } from './lessons/schema'
import { modules } from './modules'
import { scenes } from './scenes'

const lesson = lessons[0]!
const all = { lessons, scenes, experiments, properties }
const check = (change: object) => () =>
  checkCurriculum({ ...all, lessons: [{ ...lesson, ...change }] })

test('every feature is in exactly one module, and every module has features', () => {
  expect(new Set(facts.map(({ id }) => id)).size).toBe(facts.length)
  const total = modules.map(({ slug }) => facts.filter((fact) => fact.module === slug).length)
  expect(Math.min(...total)).toBeGreaterThan(0)
  expect(total.reduce((sum, count) => sum + count)).toBe(facts.length)
})

test('a broken fact is refused', () => {
  const fact = factById.get('property:gap')!
  expect(factSchema.safeParse(fact).success).toBe(true)
  for (const change of [
    { kind: 'propety' },
    { id: 'property:other' },
    { baseline: 'high' },
    { support: { ...fact.support, safari: undefined } },
    { surprise: 1 },
  ])
    expect(factSchema.safeParse({ ...fact, ...change }).success, JSON.stringify(change)).toBe(false)
})

test('a broken lesson is refused', () => {
  expect(check({})).not.toThrow()
  expect(check({ summary: ' ' })).toThrow()
  expect(check({ module: 'flexbocks' })).toThrow(/unknown module/)
  expect(check({ experiment: 'nothing' })).toThrow(/unknown experiment/)
  expect(check({ facts: ['property:justify-contents'] })).toThrow(/unknown feature/)
  expect(check({ related: [{ id: 'property:gapp', note: 'x' }] })).toThrow(/unknown feature/)
  expect(check({ examples: [{ experiment: 'nothing', note: 'x' }] })).toThrow(/unknown experiment/)
  expect(check({ comparison: { text: 'x', a: '.other {}', b: '.site-nav {}' } })).toThrow(
    /complete rule for its target/,
  )
  expect(check({ done: [...steps] })).toThrow(/counts as complete but has no visual/)
  expect(() => checkCurriculum({ ...all, lessons: [lesson, lesson] })).toThrow(/two lessons/)
  expect(() =>
    checkCurriculum({ ...all, lessons: [lesson, { ...lesson, slug: 'other' }] }),
  ).toThrow(/has two lessons/)
})

test('a broken experiment is refused', () => {
  const [experiment] = experiments
  const [first] = properties
  const attempt = (change: object) => () =>
    checkCurriculum({
      ...all,
      experiments: [{ ...experiment, ...change }, ...experiments.slice(1)],
    })
  expect(attempt({})).not.toThrow()
  expect(attempt({ scene: 'nowhere' })).toThrow(/unknown scene/)
  expect(attempt({ also: ['float'] })).toThrow(/no control for float/)
  expect(attempt({ css: '.card { color: red' })).toThrow(/complete rule/)
  expect(attempt({ id: 'width', property: 'width' })).toThrow(/two experiments/)
  expect(attempt({ id: 'fills' })).toThrow(/needs a title/)
  expect(attempt({ id: 'fills', title: 'Fills' })).not.toThrow()
  const rule = { id: 'x', kind: 'context', when: { type: 'guess' }, explain: 'x' }
  expect(() =>
    checkCurriculum({
      ...all,
      properties: [{ ...first, requires: [rule] }, ...properties.slice(1)],
    }),
  ).toThrow()
  expect(() => checkCurriculum({ ...all, scenes: [{ id: 'site-nav' }] })).toThrow()
})

test('a lesson counts as complete only when every step is done', () => {
  expect(progressOf(undefined)).toBe('none')
  expect(progressOf({ ...lesson, done: steps.slice(1) })).toBe('started')
  expect(progressOf({ ...lesson, done: [...steps] })).toBe('complete')
  expect(features.filter(({ progress }) => progress !== 'none').map(({ name }) => name)).toEqual([
    'box-sizing',
    'justify-content',
  ])
})
