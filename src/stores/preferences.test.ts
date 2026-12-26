import { beforeEach, expect, test } from 'vitest'
import {
  cleanPreferences,
  clearPreferences,
  defaults,
  resetLayout,
  setMode,
  setPanel,
  usePreferences,
} from './preferences'
import { PREFERENCES_KEY } from './keys'

beforeEach(() => clearPreferences())

const store = async (value: string) => {
  localStorage.setItem(PREFERENCES_KEY, value)
  await usePreferences.persist.rehydrate()
  return usePreferences.getState()
}

test.each([
  null,
  'text',
  3,
  [],
  { mode: 'expert', inspector: { open: 'yes', size: 900 }, code: 1 },
])('damaged data falls back to defaults: %j', (saved) =>
  expect(cleanPreferences(saved)).toEqual(defaults),
)

test('valid parts survive next to damaged ones', () => {
  expect(
    cleanPreferences({
      mode: 'engineer',
      inspector: { open: false, size: NaN },
      lastLesson: '//x',
    }),
  ).toEqual({
    ...defaults,
    mode: 'engineer',
    inspector: { open: false, size: defaults.inspector.size },
  })
})

test('storage that is not JSON does not stop the app', async () => {
  expect(await store('{oops')).toMatchObject(defaults)
})

test('data from another version keeps what is still valid', async () => {
  const state = await store(JSON.stringify({ version: 0, state: { mode: 'engineer', old: 1 } }))
  expect(state).toEqual({ ...defaults, mode: 'engineer' })
})

test('changing mode opens or closes code and keeps its size', () => {
  setPanel('code', { size: 50 })
  setMode('engineer')
  expect(usePreferences.getState().code).toEqual({ open: true, size: 50 })
  setMode('explorer')
  expect(usePreferences.getState().code).toEqual({ open: false, size: 50 })
})

test('resetting the layout keeps the mode', () => {
  setMode('engineer')
  setPanel('inspector', { size: 55 })
  resetLayout()
  expect(usePreferences.getState()).toMatchObject({
    mode: 'engineer',
    inspector: defaults.inspector,
  })
})
