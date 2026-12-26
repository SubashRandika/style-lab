import { expect, test } from 'vitest'
import { factById, facts } from '@/registry'
import { factSchema } from '@/registry/schema'
import { checkCurriculum, features, progressOf } from './curriculum'
import { lessons } from './lessons'
import { steps } from './lessons/schema'
import { modules } from './modules'
import { scenes } from './scenes'

const lesson = lessons[0]!
const check = (change: object) => () =>
  checkCurriculum({ lessons: [{ ...lesson, ...change }], scenes })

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
  expect(check({ scene: 'nowhere' })).toThrow(/unknown scene/)
  expect(check({ facts: ['property:justify-contents'] })).toThrow(/unknown feature/)
  expect(check({ related: [{ id: 'property:gapp', note: 'x' }] })).toThrow(/unknown feature/)
  expect(check({ requires: [{ ...lesson.requires[0], when: { type: 'guess' } }] })).toThrow()
  expect(() => checkCurriculum({ lessons: [lesson, lesson], scenes })).toThrow(/two lessons/)
  expect(() =>
    checkCurriculum({ lessons: [lesson, { ...lesson, slug: 'other' }], scenes }),
  ).toThrow(/has two lessons/)
  expect(() => checkCurriculum({ lessons, scenes: [{ id: 'site-nav' }] })).toThrow()
})

test('a lesson counts as complete only when every step is done', () => {
  expect(progressOf(undefined)).toBe('none')
  expect(progressOf({ ...lesson, done: steps.slice(1) })).toBe('started')
  expect(progressOf({ ...lesson, done: [...steps] })).toBe('complete')
  expect(features.filter(({ progress }) => progress !== 'none').map(({ name }) => name)).toEqual([
    'justify-content',
  ])
})
