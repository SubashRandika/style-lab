import { expect, test } from 'vitest'
import { experimentPath } from '../experiments/path'
import { properties } from '../experiments/properties'
import { checkResponsive, responsiveData, responsiveGroups, responsivePages } from '.'
import { responsiveKey, responsiveOf, responsivePath } from './path'

const everything = { property: () => true, feature: () => true }

test('every group has a page, and a page about queries has one with a size', () => {
  for (const { id } of responsiveGroups)
    expect(
      responsivePages.some(({ group }) => group === id),
      id,
    ).toBe(true)
  const [one] = responsivePages
  expect(() => checkResponsive(responsivePages, everything)).not.toThrow()
  expect(() => checkResponsive([{ ...one!, css: '.cards { gap: 1px }' }], everything)).toThrow(
    'no query with a size',
  )
  expect(() => checkResponsive([{ ...one!, start: '.gone' }], everything)).toThrow(
    'Responsive page media-queries: has no rule for .gone',
  )
})

test('a page runs no script, sends nothing and loads nothing from outside', () => {
  for (const { id, html, css } of responsivePages)
    expect(html + css, id).not.toMatch(
      /<script|<iframe|\son\w+=|action=|@import|https?:(?!\/\/www\.w3\.org)/i,
    )
})

test('work on a page is found again under its own name', () => {
  for (const one of responsivePages) {
    const key = responsiveKey(one.id)
    expect(responsiveData(one, properties).experiment.id).toBe(key)
    expect(responsiveOf(key)).toBe(one.id)
    expect(experimentPath(key)).toBe(responsivePath(one.id))
  }
})
