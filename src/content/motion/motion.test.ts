import { expect, test } from 'vitest'
import { experimentPath } from '../experiments/path'
import { properties } from '../experiments/properties'
import { checkMotion, motionData, motionExamples, motionGroups, stillOf } from '.'
import { motionKey, motionOf, motionPath } from './path'

const everything = { property: () => true, feature: () => true }

test('the ten movements of the brief are there, with some in every group', () => {
  expect(motionExamples.map(({ id }) => id).sort()).toEqual([
    'button',
    'card',
    'dialog',
    'dropdown',
    'loading',
    'page-change',
    'scroll',
    'sidebar',
    'skeleton',
    'toast',
  ])
  for (const { id } of motionGroups)
    expect(
      motionExamples.some(({ group }) => group === id),
      id,
    ).toBe(true)
})

test('a mistake in an example stops the build', () => {
  const button = motionExamples.find(({ id }) => id === 'button')!
  const toast = motionExamples.find(({ id }) => id === 'toast')!
  expect(() => checkMotion(motionExamples, everything)).not.toThrow()
  for (const [wrong, message] of [
    [{ ...button, starts: { by: 'hover', on: '.gone' } }, 'has no element .gone'],
    [{ ...button, starts: { by: 'check' } }, 'does not say what sets it off'],
    [{ ...button, css: '.button { top: 0 }' }, 'less movement'],
    [{ ...toast, css: toast.css.replace('@keyframes visit', '@keyframes other') }, 'visit'],
  ] as const)
    expect(() => checkMotion([wrong as typeof button], everything)).toThrow(message)
})

test('a movement runs no script, sends nothing and loads nothing from outside', () => {
  for (const { id, html, css } of motionExamples)
    expect(html + css, id).not.toMatch(
      /<script|<iframe|\son\w+=|action=|@import|https?:(?!\/\/www\.w3\.org)/i,
    )
})

test('its picture stands still, in the state it leads to', () => {
  const still = (id: string) => stillOf(motionExamples.find((one) => one.id === id)!)
  expect(still('dialog')).toMatch(/<input checked class="toggle"/)
  expect(still('button')).toMatch(/<button data-stylelab-hover class="button"/)
  expect(still('loading')).toContain(
    '.dot:nth-child(2) { animation-delay: calc(120ms + var(--still)) !important; }',
  )
  for (const { id } of motionExamples)
    expect(still(id)).toContain('animation-play-state: paused !important')
})

test('work on a movement is found again under its own name', () => {
  for (const one of motionExamples) {
    const key = motionKey(one.id)
    expect(motionData(one, properties).experiment.id).toBe(key)
    expect(motionOf(key)).toBe(one.id)
    expect(experimentPath(key)).toBe(motionPath(one.id))
  }
})
