import { beforeEach, expect, test } from 'vitest'
import {
  cleanPreferences,
  clearPreferences,
  defaults,
  resetLayout,
  setMode,
  setPanel,
  setPart,
  setPredict,
  usePreferences,
} from './preferences'
import { PREFERENCES_KEY } from './keys'

beforeEach(() => clearPreferences())

const store = async (value: string) => {
  localStorage.setItem(PREFERENCES_KEY, value)
  await usePreferences.persist.rehydrate()
  return usePreferences.getState()
}

/** Something was saved, so somebody was here before the X-Ray was on from the start. */
const before = { ...defaults, xray: false }

test.each([null, 'text', 3])('without a record there are only defaults: %j', (saved) =>
  expect(cleanPreferences(saved)).toEqual(defaults),
)

test.each([[[]], [{ mode: 'expert', inspector: { open: 'yes', size: 900 }, code: 1 }]])(
  'damaged data falls back to defaults: %j',
  (saved) => expect(cleanPreferences(saved)).toEqual(before),
)

test('valid parts survive next to damaged ones', () => {
  expect(
    cleanPreferences({
      mode: 'engineer',
      inspector: { open: false, size: NaN },
      lastLesson: '//x',
    }),
  ).toEqual({
    ...before,
    mode: 'engineer',
    inspector: { open: false, size: defaults.inspector.size },
    predict: false,
  })
})

test('the X-Ray is on for a new visitor, and only then', () => {
  expect(defaults.xray).toBe(true)
  expect(cleanPreferences(undefined).xray).toBe(true)
  // Whoever has used the app before keeps what they had, and nobody can say that they chose it.
  expect(cleanPreferences({ xray: false }).xray).toBe(false)
  expect(cleanPreferences({ mode: 'engineer' }).xray).toBe(false)
})

test('everything saved before the redesign still counts, except the sidebar that is gone', () => {
  const saved = {
    ...defaults,
    mode: 'experimenter',
    sidebarOpen: false,
    xray: false,
    inspector: { open: true, size: 45 },
    code: { open: true, size: 30 },
  }
  const clean = cleanPreferences(saved)
  expect(clean).toMatchObject({
    mode: 'experimenter',
    xray: false,
    inspector: { open: true, size: 45 },
    code: { open: true, size: 30 },
  })
  expect(clean).not.toHaveProperty('sidebarOpen')
})

test('storage that is not JSON does not stop the app', async () => {
  expect(await store('{oops')).toMatchObject(defaults)
})

test('data from another version keeps what is still valid', async () => {
  const state = await store(JSON.stringify({ version: 0, state: { mode: 'engineer', old: 1 } }))
  expect(state).toEqual({ ...before, mode: 'engineer', predict: false })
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

test('parts of a drawing stay turned off until they or the layout are reset', async () => {
  const hidden = () => usePreferences.getState().hidden
  setPart('box:margin', false)
  setPart('box:margin', false)
  setPart('grid:gap', false)
  expect(hidden()).toEqual(['box:margin', 'grid:gap'])
  setPart('box:margin', true)
  expect(hidden()).toEqual(['grid:gap'])
  const saved = { version: 1, state: { hidden: ['box:border', '"]{}', 3, null] } }
  expect((await store(JSON.stringify(saved))).hidden).toEqual(['box:border'])
  resetLayout()
  expect(hidden()).toEqual([])
})

test('predictions follow the mode until they are chosen', async () => {
  const predict = () => usePreferences.getState().predict
  expect(predict()).toBe(true)
  setMode('engineer')
  expect(predict()).toBe(false)
  setPredict(true)
  expect(predict()).toBe(true)
  // Saved before predictions existed: the mode decides.
  const saved = async (state: object) =>
    (await store(JSON.stringify({ version: 1, state }))).predict
  expect(await saved({ mode: 'engineer' })).toBe(false)
  expect(await saved({ mode: 'explorer' })).toBe(true)
  expect(await saved({ mode: 'explorer', predict: false })).toBe(false)
})
