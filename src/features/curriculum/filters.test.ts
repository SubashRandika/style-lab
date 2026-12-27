import { expect, test } from 'vitest'
import { features } from '@/content/curriculum'
import { modules } from '@/content/modules'
import { filterFeatures, isFiltered, readFilters } from './filters'

const filters = (search: string) => readFilters(new URLSearchParams(search), modules)
const names = (search: string) => filterFeatures(features, filters(search)).map(({ name }) => name)

test('no filters show everything', () => {
  expect(isFiltered(filters(''))).toBe(false)
  expect(names('')).toHaveLength(features.length)
})

test('filters combine', () => {
  expect(names('lesson=yes&module=flexbox&q=justify')).toEqual(['justify-content'])
  expect(names('lesson=note&q=min-size')).toEqual(['min-size'])
  expect(names('lesson=no&module=box-model')).toEqual([])
  expect(names('module=flexbox&q=WRAP')).toEqual(['flex-wrap'])
  expect(names('module=flexbox&kind=selector')).toEqual([])
  expect(names('support=deprecated&kind=property')).toContain('clip')
})

test('values that do not exist are ignored', () => {
  expect(isFiltered(filters('module=nope&kind=1&support=%3Cb%3E'))).toBe(false)
})
