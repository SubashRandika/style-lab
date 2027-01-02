import { expect, test } from 'vitest'
import { factById, facts } from '@/registry'
import { factSchema } from '@/registry/schema'
import { checkCurriculum, features, modulesByLessons, progressOf } from './curriculum'
import { experiments } from './experiments'
import { properties } from './experiments/properties'
import { lessons, type Lesson } from './lessons'
import { steps } from './lessons/schema'
import { modules } from './modules'
import { notes } from './notes'
import { phrases } from './phrases'
import { scenes } from './scenes'

const found = lessons.find(({ slug }) => slug === 'justify-content')!
// Without links to other lessons, so that it can be checked on its own, and not finished.
const lesson: Lesson = {
  ...found,
  related: found.related.filter(({ id }) => id.startsWith('property:')),
  predict: undefined,
  done: ['lesson'],
}
const all = { lessons, scenes, experiments, properties, notes, phrases: [] as typeof phrases }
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

test('no lesson tells you to turn on the X-Ray, because it can be on already', () => {
  // The button below the text does it when it is off.
  const telling = lessons.filter((one) => /turn on x-ray/i.test(JSON.stringify(one)))
  expect(telling.map(({ slug }) => slug)).toEqual([])
})

test('a broken lesson is refused', () => {
  expect(check({})).not.toThrow()
  expect(check({ summary: ' ' })).toThrow()
  expect(check({ module: 'flexbocks' })).toThrow(/unknown module/)
  expect(check({ experiment: 'nothing' })).toThrow(/unknown experiment/)
  expect(check({ facts: ['property:justify-contents'] })).toThrow(/unknown feature/)
  expect(check({ related: [{ id: 'property:gapp', note: 'x' }] })).toThrow(/unknown feature/)
  expect(check({ related: [{ id: 'lesson:box-model/gone', note: 'x' }] })).toThrow(
    /unknown feature/,
  )
  expect(check({ facts: [notes[0]!.id] })).toThrow(/a lesson and a note/)
  expect(check({ examples: [{ experiment: 'nothing', note: 'x' }] })).toThrow(/unknown experiment/)
  expect(check({ comparison: { text: 'x', a: '.other {}', b: '.site-nav {}' } })).toThrow(
    /complete rule for its target/,
  )
  expect(check({ done: [...steps] })).toThrow(/counts as complete but has no predict/)
  expect(() => checkCurriculum({ ...all, lessons: [lesson, lesson] })).toThrow(/same address/)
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
  // A colour has no list of values to replace.
  expect(
    attempt({
      values: [
        { value: 'a', note: 'x' },
        { value: 'b', note: 'x' },
      ],
    }),
  ).toThrow(/no list/)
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
})

test('every feature of a finished module has a complete lesson or a note', () => {
  const left = features.filter(
    ({ module, progress }) =>
      ['box-model', 'flexbox', 'grid'].includes(module) && !['complete', 'note'].includes(progress),
  )
  expect(left).toEqual([])
  expect(notes).toHaveLength(18)
})

test('modules with lessons come first, with how many they have', () => {
  const { ready, later } = modulesByLessons()
  expect(ready.map(({ module, count }) => [module.slug, count])).toEqual([
    ['fundamentals', 7],
    ['selectors', 1],
    ['box-model', 13],
    ['flexbox', 15],
    ['grid', 15],
  ])
  expect(later).toHaveLength(19)
})

test('a phrase about nothing is refused', () => {
  expect(() => checkCurriculum({ ...all, phrases })).not.toThrow()
  for (const id of ['property:gapp', 'lesson:grid/gone'])
    expect(() => checkCurriculum({ ...all, phrases: [['x', [id]]] })).toThrow(/refers to unknown/)
})

test('a note about nothing is refused', () => {
  const note = { id: 'property:sizes', text: 'x', instead: [] }
  expect(() => checkCurriculum({ ...all, notes: [note] })).toThrow(/a note refers to unknown/)
})
