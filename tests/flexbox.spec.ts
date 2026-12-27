import { expect, test, type Page } from '@playwright/test'
import { lessons } from '../src/content/lessons'
import { flexGrow } from '../src/content/lessons/flex-grow'
import { changeIn, findItem, leftOver } from '../src/engines/diagnostics/flex'
import type { Change } from '../src/engines/diagnostics/goals'
import { resize, start } from './bench'
import { boxOf, checkLesson, measure, shownIn, startOf } from './lesson'

// Every claim the Flexbox lessons make about what a learner sees, checked in the real browser.

test.beforeEach(({ page }) => start(page))

/** What the explanation after each prediction says. The app itself does not store an answer. */
const answers: Record<string, Change> = { 'flex-grow': 'same' }
const solutions: Record<string, string[]> = {
  'flex-grow': [
    '.search { flex-grow: 3 } .shop { flex-grow: 1 }',
    '.search { flex-grow: 0.75 } .shop { flex-grow: 0.25 }',
  ],
}
const full = lessons.filter(({ module, predict }) => module === 'flexbox' && predict)

test('every lesson with a question is checked below', () => {
  const slugs = full.map(({ slug }) => slug).sort()
  expect(Object.keys(answers).sort()).toEqual(slugs)
  expect(Object.keys(solutions).sort()).toEqual(slugs)
})
for (const lesson of full)
  test(`${lesson.slug}: the prediction, the task and the comparison do what they say`, ({ page }) =>
    checkLesson(page, lesson, answers[lesson.slug]!, solutions[lesson.slug]!))

/** The target as an item: its line, what it gained and what is still free. */
async function item(page: Page, css: string, experiment: string) {
  const { target, around } = await measure(page, css, experiment)
  const { flex, line, item } = findItem(around, target!.path)!
  const changes = line.items.map((one) => changeIn(flex, one))
  return {
    room: line.room!,
    gained: changeIn(flex, item),
    changes,
    left: leftOver(flex, line)!,
    item,
  }
}

// ---------------------------------------------------------------- flex-grow

const widths = [360, 600, 1200]
const inLesson = shownIn(flexGrow)

test('flex-grow: 0 gives nothing, and the space stays free', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const none = await item(page, '.search { flex-grow: 0 }', 'flex-grow')
    expect(none.gained).toBe(0)
    expect(none.room, `${width}`).toBeGreaterThan(30)
    expect(none.left).toBeCloseTo(none.room, 1)
    const unset = await item(page, '.search { }', 'flex-grow')
    expect(unset.gained).toBe(0)
    const one = await item(page, startOf('flex-grow'), 'flex-grow')
    expect(one.gained).toBeCloseTo(none.room, 1)
    expect(one.left).toBeCloseTo(0, 1)
  }
})

test('equal numbers give equal gains but not equal widths, and flex: 1 comes close', async ({
  page,
}) => {
  for (const width of widths) {
    await resize(page, width)
    const css = inLesson('Expecting equal numbers to give equal widths')
    const { changes } = await item(page, css, 'flex-grow')
    for (const change of changes) expect(change).toBeCloseTo(changes[0]!, 1)
    expect(changes[0]).toBeGreaterThan(5)
    const name = await boxOf(page, '.shop')
    const go = await boxOf(page, '.go')
    expect(name.width - go.width).toBeGreaterThan(20)
    // On a phone the name is wider than a third of the bar.
    if (width === 360) continue
    await measure(page, '.search { flex: 1 } .shop, .go { flex: 1 }', 'flex-grow')
    const sizes = await Promise.all(['.shop', '.search', '.go'].map((one) => boxOf(page, one)))
    // Only their padding and border differ: 16, 18 and 24px.
    expect(sizes.map(({ width }) => width - sizes[0]!.width)).toEqual(
      [0, 2, 8].map((more) => expect.closeTo(more, 0)),
    )
  }
})

test('on the container it does nothing', async ({ page }) => {
  await measure(page, '.search { flex-grow: 0 }', 'flex-grow')
  const before = await boxOf(page, '.bar')
  const css = inLesson('Setting it on the container')
  expect((await item(page, css, 'flex-grow')).gained).toBe(0)
  expect(await boxOf(page, '.bar')).toEqual(before)
})

test('the comparison shows halves, and three quarters', async ({ page }) => {
  for (const width of [360, 600]) {
    await resize(page, width)
    const a = await item(page, flexGrow.comparison!.a, 'flex-grow')
    const b = await item(page, flexGrow.comparison!.b, 'flex-grow')
    expect(a.gained / a.room).toBeCloseTo(0.5, 1)
    expect(b.gained / b.room).toBeCloseTo(0.75, 1)
  }
})

test('numbers below 1 leave a part of the space empty', async ({ page }) => {
  const { gained, room, left } = await item(page, inLesson('Numbers below 1'), 'flex-grow')
  expect(gained / room).toBeCloseTo(0.5, 2)
  expect(left / room).toBeCloseTo(0.5, 2)
})

test('what an item cannot take goes to the others', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const css = inLesson('When an item reaches its limit')
    const one = await item(page, css, 'flex-grow')
    expect(one.item.rect.width).toBe(100)
    expect(one.item.held, `${width}`).toBe('max')
    // The name is the first item.
    expect(one.changes[0]).toBeGreaterThan(one.room / 2)
    expect(one.left).toBeCloseTo(0, 1)
  }
})

test('in a column items grow in height, but only in a container with space', async ({ page }) => {
  const css = inLesson('Growing in a column')
  const tall = await item(page, css, 'flex-grow')
  expect(tall.gained).toBeGreaterThan(50)
  expect(tall.item.rect.height).toBeGreaterThan(tall.item.base + 50)
  const auto = await item(page, css.replace(/height: 240px;?/, ''), 'flex-grow')
  expect([auto.room, auto.gained]).toEqual([0, 0])
})

test('the examples show the problem first, and flex-grow solves it', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const end = async () =>
      (await boxOf(page, '.row')).right - (await boxOf(page, '.row button')).right
    await measure(page, startOf('form-row'), 'form-row')
    expect(await end(), `${width}`).toBeGreaterThan(20)
    const { width: button } = await boxOf(page, '.row button')
    await measure(page, '.email { flex-grow: 1 }', 'form-row')
    expect(await end()).toBeCloseTo(0, 0)
    expect((await boxOf(page, '.row button')).width).toBeCloseTo(button, 1)

    const buttons = async () => {
      const [first, second] = await Promise.all(
        ['.card:first-child button', '.card:last-child button'].map((one) => boxOf(page, one)),
      )
      return second!.top - first!.top
    }
    await measure(page, startOf('card-buttons'), 'card-buttons')
    expect(await buttons(), `${width}`).toBeGreaterThan(20)
    await measure(page, '.about { flex-grow: 1 }', 'card-buttons')
    expect(await buttons()).toBeCloseTo(0, 1)
  }
})
