import { expect, test, type Page } from '@playwright/test'
import { lessons } from '../src/content/lessons'
import { freeSpace } from '../src/engines/diagnostics/grid'
import type { Change } from '../src/engines/diagnostics/goals'
import { bench, resize, start } from './bench'
import { boxOf, checkLesson, measure, read, shownIn, startOf } from './lesson'

// Every claim the Grid lessons make about what a learner sees, checked in the real browser.

test.beforeEach(({ page }) => start(page))

/** What the explanation after each prediction says. The app itself does not store an answer. */
const answers: Record<string, Change> = {
  'columns-and-rows': 'same',
}
const solutions: Record<string, string[]> = {
  'columns-and-rows': [
    '.products { display: grid; grid-template-columns: 120px 1fr; gap: 8px }',
    '.products { display: grid; grid-template-columns: 120px auto; gap: 8px }',
    '.products { display: grid; grid-template: none / 120px minmax(0, 1fr) }',
  ],
}
const full = lessons.filter(({ module, predict }) => module === 'grid' && predict)

test('every lesson with a question is checked below', () => {
  const slugs = full.map(({ slug }) => slug).sort()
  expect(Object.keys(answers).sort()).toEqual(slugs)
  expect(Object.keys(solutions).sort()).toEqual(slugs)
})
for (const lesson of full)
  test(`${lesson.slug}: the prediction, the task and the comparison do what they say`, ({ page }) =>
    checkLesson(page, lesson, answers[lesson.slug]!, solutions[lesson.slug]!))

const widths = [360, 600, 1200]
const css = (slug: string) => shownIn(lessons.find((one) => one.slug === slug)!)
const compared = (slug: string) => lessons.find((one) => one.slug === slug)!.comparison!

/** The target as a grid: the sizes of its tracks and the space they leave. */
async function gridOf(page: Page, css: string, experiment: string) {
  const { target, targetGrid } = await measure(page, css, experiment)
  const grid = targetGrid!
  return {
    grid,
    target: target!,
    columns: grid.columns.tracks.map(({ size }) => size),
    rows: grid.rows.tracks.map(({ size }) => size),
    free: freeSpace(grid, grid.columns)!,
  }
}
const boxes = (page: Page, selector: string) =>
  bench(page)
    .locator(selector)
    .evaluateAll((all) =>
      all.map((element) => {
        const { left, top, right, bottom, width, height } = element.getBoundingClientRect()
        return { left, top, right, bottom, width, height }
      }),
    )
const close = (value: number, to: number) => expect(value).toBeCloseTo(to, 0)

// ---------------------------------------------------------------- columns and rows

const TRACKS = 'grid-template-columns'

test('items fill the rows in the order of the HTML, and three columns have four lines', async ({
  page,
}) => {
  const { grid, columns, rows } = await gridOf(page, startOf(TRACKS), TRACKS)
  expect(columns).toEqual([64, 64, 64])
  expect(rows).toHaveLength(2)
  expect(grid.rows.explicit).toBe(0)
  expect(grid.items.map((item) => [item.columns?.[0], item.rows?.[0]])).toEqual([
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ])
  expect(grid.columns.names).toHaveLength(4)
})

test('without display: grid the columns are ignored', async ({ page }) => {
  const claim = css('columns-and-rows')('Listing columns without display: grid')
  const { targetGrid } = await measure(page, claim, TRACKS)
  expect(targetGrid).toBeNull()
  const all = await boxes(page, 'li')
  for (const [index, one] of all.slice(1).entries()) {
    close(one.top, all[index]!.bottom)
    expect(one.left).toBe(all[0]!.left)
  }
})

test('fixed columns stick out of a narrow list, and one flexible column fits', async ({ page }) => {
  const claim = css('columns-and-rows')('Fixed columns in a narrow place')
  for (const width of widths) {
    await resize(page, width)
    const { columns, target, free } = await gridOf(page, claim, TRACKS)
    expect(columns).toEqual([120, 120, 120])
    expect(target.rect.width).toBe(240)
    expect(free).toBe(240 - 376)
    const flexible = await gridOf(page, claim.replace('120px 120px 120px', '120px 1fr'), TRACKS)
    close(flexible.free, 0)
  }
})

test('fixed rows are too low for the names, and auto is tall enough', async ({ page }) => {
  const claim = css('columns-and-rows')('Giving rows a fixed height')
  const out = () =>
    bench(page)
      .locator('li')
      .first()
      .evaluate((item) => {
        const range = document.createRange()
        range.selectNodeContents(item)
        return range.getBoundingClientRect().bottom - item.getBoundingClientRect().bottom
      })
  expect((await gridOf(page, claim, TRACKS)).rows).toEqual([20, 20])
  expect(await out()).toBeGreaterThan(5)
  const { rows } = await gridOf(page, claim.replace('20px 20px', 'auto auto'), TRACKS)
  expect(rows[0]).toBeGreaterThan(40)
  expect(await out()).toBeLessThan(0)
})

test('the comparison leaves space beside three columns, and none beside a flexible one', async ({
  page,
}) => {
  const { a, b } = compared('columns-and-rows')
  for (const width of widths) {
    await resize(page, width)
    const fixed = await gridOf(page, a, TRACKS)
    expect(fixed.free, `${width}`).toBeGreaterThan(20)
    expect([fixed.columns.length, fixed.rows.length]).toEqual([3, 2])
    const flexible = await gridOf(page, b, TRACKS)
    close(flexible.free, 0)
    expect(flexible.columns[0]).toBe(64)
    expect([flexible.columns.length, flexible.rows.length]).toEqual([2, 3])
  }
})

test('the browser adds a row as tall as its content', async ({ page }) => {
  const claim = css('columns-and-rows')('Size only the rows that need it')
  const { grid, rows } = await gridOf(page, claim, TRACKS)
  expect(grid.rows.explicit).toBe(1)
  expect(rows).toHaveLength(2)
  expect(rows[0]).toBe(100)
  const plain = await gridOf(page, startOf(TRACKS), TRACKS)
  expect(rows[1]).toBeCloseTo(plain.rows[1]!, 1)
})

test('two columns of 50% stick out by the gap, and 1fr 1fr does not', async ({ page }) => {
  const claim = css('columns-and-rows')('Percentages leave no room for the gap')
  for (const width of widths) {
    await resize(page, width)
    close((await gridOf(page, claim, TRACKS)).free, -8)
    close((await gridOf(page, claim.replace('50% 50%', '1fr 1fr'), TRACKS)).free, 0)
  }
})

test('the widest product decides for its whole column', async ({ page }) => {
  const claim = css('columns-and-rows')('One width for the whole column')
  const { columns } = await gridOf(page, claim, TRACKS)
  const all = await boxes(page, 'li')
  expect(new Set(columns.map(Math.round)).size).toBeGreaterThan(1)
  for (const [index, one] of all.slice(0, 3).entries()) {
    const below = all[index + 3]!
    expect(one.left).toBeCloseTo(below.left, 1)
    expect(one.width).toBeCloseTo(below.width, 1)
  }
})

test('the examples show the problem first, and the columns solve it', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const half = await gridOf(page, startOf('form-labels'), 'form-labels')
    close(half.columns[0]!, half.columns[1]!)
    const solved = await gridOf(
      page,
      startOf('form-labels').replace('1fr 1fr', 'max-content 1fr'),
      'form-labels',
    )
    expect(solved.columns[1], `${width}`).toBeGreaterThan(half.columns[1]! + 40)
    close(solved.free, 0)
    // The longest label stays on one line and decides the width.
    const [, longest] = await boxes(page, 'label')
    close(longest!.width, solved.columns[0]!)
    const fields = await boxes(page, 'input')
    for (const { left } of fields) expect(left).toBeCloseTo(fields[0]!.left, 1)

    const one = await gridOf(page, startOf('product-grid'), 'product-grid')
    expect([one.columns.length, one.rows.length]).toEqual([1, 4])
    const two = await gridOf(
      page,
      '.shelf { display: grid; grid-template-columns: 1fr 1fr; gap: 16px }',
      'product-grid',
    )
    close(two.columns[0]!, two.columns[1]!)
    expect(two.rows).toHaveLength(2)
    expect((await boxOf(page, 'img')).width).toBeCloseTo(two.columns[0]!, 1)
  }
  expect(await read(page, 'img', 'width')).not.toBe('auto')
})
