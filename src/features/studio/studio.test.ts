import { expect, test } from 'vitest'
import {
  componentData,
  components,
  componentsWith,
  checkComponents,
  usersOf,
} from '@/content/components'
import { componentOf, workKey } from '@/content/components/path'
import { categories } from '@/content/components/schema'
import { experimentPath } from '@/content/experiments/path'
import { properties } from '@/content/experiments/properties'
import { transforms } from '@/content/experiments/transforms'
import type { Measurement } from '@/engines/preview/messages'
import { filterCards } from './filter'
import { relevant } from './relevant'

const measure = (
  tag: string,
  computed: Record<string, string>,
  rest: Partial<Measurement> = {},
  border = [0, 0, 0, 0],
) =>
  ({
    target: { path: '0', computed, border },
    elements: [{ path: '0', tag, className: '', text: '' }],
    inside: null,
    hasText: false,
    ...rest,
  }) as unknown as Measurement
const list = (...of: Parameters<typeof relevant>) =>
  relevant(...of).flatMap((one) => one.properties)

test('what is listed depends on what the browser made of the element', () => {
  const flex = list(measure('div', { display: 'flex', 'flex-wrap': 'nowrap' }), 'experimenter')
  expect(flex).toContain('justify-content')
  expect(flex).not.toContain('align-content')
  expect(flex).not.toContain('grid-template-columns')
  expect(flex).not.toContain('font-size')
  expect(flex).not.toContain('border-color')
  const item = measure('p', { display: 'block' }, { inside: 'grid', hasText: true }, [1, 0, 0, 0])
  expect(list(item, 'experimenter')).toEqual(
    expect.arrayContaining(['grid-column', 'font-size', 'text-align', 'border-color', 'width']),
  )
  const word = list(measure('a', { display: 'inline' }, { hasText: true }), 'experimenter')
  expect(word).toContain('color')
  expect(word).not.toContain('width')
  expect(word).not.toContain('text-align')
  expect(list(measure('img', { display: 'block' }), 'experimenter')).toContain('object-fit')
  expect(list(measure('div', { display: 'none' }), 'engineer')).toEqual(['display'])
})

test('z-index is listed only where it does something', () => {
  const z = (position: string, inside: Measurement['inside']) =>
    list(measure('p', { display: 'block', position }, { inside }), 'experimenter').includes(
      'z-index',
    )
  expect(z('static', null)).toBe(false)
  expect(z('relative', null)).toBe(true)
  expect(z('static', 'flex')).toBe(true)
  expect(z('static', 'grid')).toBe(true)
})

test('Explorer lists fewer, and nothing is listed twice', () => {
  const one = measure('p', { display: 'grid' }, { inside: 'flex', hasText: true }, [1, 1, 1, 1])
  const few = list(one, 'explorer')
  const all = list(one, 'experimenter')
  expect(few.length).toBeLessThan(all.length / 2)
  expect(new Set(all).size).toBe(all.length)
  expect(all).toEqual(expect.arrayContaining(few))
  expect(list(one, 'engineer')).toEqual(all)
})

test('every property that can be listed has a control', () => {
  const known = [...properties, ...transforms].map(({ property }) => property)
  for (const tag of ['p', 'img', 'input'])
    for (const display of ['flex', 'grid', 'block', 'inline', 'table-cell', 'none'])
      for (const inside of ['flex', 'grid', null] as const)
        for (const name of list(
          measure(tag, { display, 'flex-wrap': 'wrap' }, { inside, hasText: true }, [1, 1, 1, 1]),
          'engineer',
        ))
          expect(known).toContain(name)
})

test('there are at least 20 components, with some in every category', () => {
  expect(components.length).toBeGreaterThanOrEqual(20)
  for (const { id } of categories)
    expect(components.filter(({ category }) => category === id).length).toBeGreaterThan(0)
})

test('a component without scripts, forms that send or addresses outside', () => {
  for (const { html, css } of components) {
    expect(html).not.toMatch(/<script|\son\w+=|javascript:|https?:(?!\/\/www\.w3\.org)/i)
    expect(css).not.toMatch(/@import|https?:/i)
  }
})

test('mistakes in a component stop the build', () => {
  const [one] = components
  expect(() => checkComponents([one!, one!])).toThrow('same name')
  expect(() => checkComponents([{ ...one!, start: '.gone' }])).toThrow('no rule')
  expect(() => checkComponents([{ ...one!, css: '.a {' }])).toThrow('open bracket')
  expect(() => checkComponents([{ ...one!, html: '<p></p>' }])).toThrow('no element')
})

test('a component opened for a property starts at the rule that has it', () => {
  const pricing = components.find(({ id }) => id === 'pricing-table')!
  const { selector } = usersOf('font-size', [pricing])[0]!
  expect(componentData(pricing, properties, 'font-size').scene.target).toBe(selector)
  expect(componentData(pricing, properties).scene.target).toBe(pricing.start)
  expect(componentData(pricing, properties, 'order').scene.target).toBe(pricing.start)
  expect(componentsWith('font-size').map(({ path }) => path)).toContain(
    '/studios/components/pricing-table?property=font-size',
  )
})

test('work on a component is found again under its own name', () => {
  expect(componentOf(workKey('tabs'))).toBe('tabs')
  expect(componentOf('gap')).toBeUndefined()
  expect(experimentPath(workKey('tabs'))).toBe('/studios/components/tabs')
  expect(experimentPath('gap')).toBe('/lab/gap')
})

test('the library finds components by any of their words', () => {
  const find = (q: string, category = '') =>
    filterCards(components, q, category).map(({ id }) => id)
  expect(find('pricing')).toContain('pricing-table')
  expect(find('  NAVBAR ')).toContain('navigation-bar')
  expect(find('', 'forms').length).toBeGreaterThan(1)
  expect(find('pricing', 'forms')).toEqual([])
  expect(find('')).toHaveLength(components.length)
})
