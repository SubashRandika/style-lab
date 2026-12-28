import { expect, test, type Page } from '@playwright/test'
import { lessons } from '../src/content/lessons'
import {
  cellOf,
  emptyCells,
  freeSpace,
  isImplicit,
  linesOf,
  spaceAround,
} from '../src/engines/diagnostics/grid'
import type { Change } from '../src/engines/diagnostics/goals'
import type { Grid } from '../src/engines/preview/messages'
import { bench, resize, start } from './bench'
import { boxOf, checkLesson, measure, read, shownIn, startOf } from './lesson'

// Every claim the Grid lessons make about what a learner sees, checked in the real browser.

test.beforeEach(({ page }) => start(page))

/** What the explanation after each prediction says. The app itself does not store an answer. */
const answers: Record<string, Change> = {
  'grid-containers-and-items': 'more',
  'columns-and-rows': 'same',
  'fr-unit': 'same',
  'repeat-and-minmax': 'more',
  'auto-fit-and-auto-fill': 'more',
  'content-sized-tracks': 'less',
  'placing-items': 'more',
  'named-lines': 'more',
  'named-areas': 'same',
  'implicit-tracks': 'less',
  'automatic-placement': 'less',
  'aligning-in-cells': 'less',
  'aligning-the-grid': 'same',
  'grid-shorthands': 'same',
  subgrid: 'less',
}
const solutions: Record<string, string[]> = {
  'grid-containers-and-items': [
    '.services { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px }',
    '.services { display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 16px }',
  ],
  'fr-unit': [
    '.products { display: grid; grid-template-columns: 3fr 1fr; gap: 8px }',
    '.products { display: grid; grid-template-columns: 1.5fr 0.5fr; gap: 8px }',
  ],
  'repeat-and-minmax': [
    '.products { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px }',
    '.products { display: grid; grid-template-columns: repeat(3, 1fr) 1fr; gap: 8px }',
  ],
  'auto-fit-and-auto-fill': [
    '.services { display: grid; grid-template-columns: repeat(auto-fit, minmax(64px, 1fr)); gap: 8px }',
    '.services { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px }',
  ],
  'content-sized-tracks': [
    '.details { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; width: 280px }',
    '.details { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 280px } dd { overflow: hidden }',
  ],
  'placing-items': [
    '.new { grid-column: 3 / 5; grid-row: 1 / 3 }',
    '.new { grid-column: -3 / -1; grid-row: 1 / span 2 }',
    '.new { grid-column-start: 3; grid-column-end: -1; grid-row-start: 1; grid-row-end: 3 }',
  ],
  'named-lines': [
    '.photo { grid-column: text-start / full-end }',
    '.photo { grid-column: 2 / -1 }',
  ],
  'named-areas': [
    `.page { display: grid; grid-template-columns: 1fr 2fr; grid-template-areas: "menu header" "menu content" "menu footer"; gap: 8px }`,
    `.page { display: grid; grid-template-columns: 2fr 1fr; grid-template-areas: "header menu" "content menu" "footer menu" }`,
  ],
  'implicit-tracks': [
    '.products { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-rows: 80px; gap: 8px }',
    '.products { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 80px; grid-auto-rows: 80px }',
  ],
  'automatic-placement': [
    '.wall { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-flow: dense; gap: 8px }',
    '.wall { display: grid; grid-template-columns: 1fr 1fr 1fr } .wide { order: -1 }',
  ],
  'aligning-in-cells': [
    '.products { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-rows: 80px; place-items: center; gap: 8px }',
    '.products { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-rows: 80px; justify-items: center; align-items: center }',
  ],
  'aligning-the-grid': [
    '.products { display: grid; grid-template-columns: repeat(3, 64px); justify-content: center; gap: 24px }',
    '.products { display: grid; grid-template-columns: repeat(3, 64px); place-content: center; gap: 8px 24px }',
  ],
  'grid-shorthands': [
    '.products { display: grid; grid: auto-flow 64px / repeat(3, 1fr); gap: 8px }',
    '.products { display: grid; grid: 64px 64px / 1fr 1fr 1fr; gap: 8px }',
  ],
  subgrid: [
    '.card { display: grid; grid-row: span 3; grid-template-rows: subgrid }',
    '.card { display: grid; grid-row: 1 / 4; grid: subgrid / auto }',
  ],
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

// ---------------------------------------------------------------- containers and items

/** The CSS a lesson shows under a title, and what the browser makes of it. */
const claimIn = (slug: string, experiment: string) => (page: Page, title: string) =>
  gridOf(page, css(slug)(title), experiment)
const tall = (all: { top: number }[]) =>
  all.slice(1).every((one, index) => one.top > all[index]!.top)

test('without a template there is one column, and only children are items', async ({ page }) => {
  const claim = claimIn('grid-containers-and-items', 'grid-container')
  const alone = await claim(page, 'Expecting columns from display: grid alone')
  expect([alone.columns.length, alone.rows.length]).toEqual([1, 3])
  await gridOf(page, startOf('grid-container'), 'grid-container')
  const before = await boxes(page, '.service p')
  const deeper = await claim(page, 'Expecting it to reach deeper than the children')
  expect(deeper.grid.items).toHaveLength(3)
  expect(await boxes(page, '.service p')).toEqual(before)
})

test('a flex row follows the items, and a grid gives them equal cells', async ({ page }) => {
  const { a, b } = compared('grid-containers-and-items')
  for (const width of widths) {
    await resize(page, width)
    const { target } = await measure(page, a, 'grid-container')
    const row = await boxes(page, '.service')
    expect(target!.rect.x + target!.rect.width - row.at(-1)!.right).toBeGreaterThan(20)
    await measure(page, b, 'grid-container')
    const cells = await boxes(page, '.service')
    for (const cell of cells) close(cell.width, cells[0]!.width)
    close(cells.at(-1)!.right, target!.rect.x + target!.rect.width)
  }
})

test('grids can be nested, and inline-grid is as wide as its columns', async ({ page }) => {
  const claim = claimIn('grid-containers-and-items', 'grid-container')
  for (const width of widths) {
    await resize(page, width)
    await claim(page, 'A grid inside a grid')
    const [name, price] = [await boxOf(page, '.service h2'), await boxOf(page, '.service p')]
    close(name.top, price.top)
    expect(price.left).toBeGreaterThanOrEqual(name.right - 0.5)
    const inline = await claim(page, 'A grid as wide as its content')
    expect(inline.target.rect.width).toBeLessThan(width - 60)
    close(inline.free, 0)
  }
})

// ---------------------------------------------------------------- fr

test('a column of 1fr keeps the width of its content, and the others share the rest', async ({
  page,
}) => {
  const claim = claimIn('fr-unit', 'fr-unit')
  const { columns } = await claim(page, 'Expecting 1fr to be equal, whatever is inside')
  expect(columns[0]).toBe(120)
  close(columns[1]!, columns[2]!)
  close(columns[1]!, (280 - 16 - 120) / 2)
})

test('rows of fr divide a height, and make one when there is none', async ({ page }) => {
  const claim = claimIn('fr-unit', 'fr-unit')
  const without = await claim(page, 'Sharing a height that is not there')
  const natural = await gridOf(page, startOf('fr-unit'), 'fr-unit')
  close(without.rows[1]!, natural.rows[1]!)
  close(without.rows[0]!, natural.rows[1]! * 3)
  const { rows } = await claim(page, 'Rows that share a height')
  close(rows[0]! / rows[1]!, 3)
  close(rows[0]! + rows[1]!, 232)
})

test('percentages ignore the gaps, and fr does not', async ({ page }) => {
  const { a, b } = compared('fr-unit')
  for (const width of widths) {
    await resize(page, width)
    close((await gridOf(page, a, 'fr-unit')).free, -16)
    const { free, columns } = await gridOf(page, b, 'fr-unit')
    close(free, 0)
    close(columns[2]!, columns[0]! * 2)
    const half = await claimIn('fr-unit', 'fr-unit')(page, 'Less than one share')
    close(half.free, half.columns[0]!)
  }
})

// ---------------------------------------------------------------- repeat and minmax

test('repeat repeats what is in it, and minmax keeps its limits', async ({ page }) => {
  const claim = claimIn('repeat-and-minmax', 'repeat-and-minmax')
  for (const width of widths) {
    await resize(page, width)
    const pair = await gridOf(
      page,
      lessons.find(({ slug }) => slug === 'repeat-and-minmax')!.predict!.css,
      'repeat-and-minmax',
    )
    expect([pair.columns[0], pair.columns[2], pair.columns.length]).toEqual([48, 48, 4])
    expect((await claim(page, 'Using fr as the smallest size')).columns).toHaveLength(1)
    const wide = await claim(page, 'A smallest size that does not fit')
    expect(wide.columns).toEqual([100, 100, 100])
    expect(wide.free).toBe(240 - 316)
    const most = await claim(page, 'A fixed largest size')
    expect(most.columns).toEqual([80, 80, 80])
    expect(most.free).toBeGreaterThan(5)
    expect((await claim(page, 'When the limits contradict each other')).columns).toEqual([
      80, 80, 80,
    ])
    const part = await claim(page, 'Repeating a part of the list')
    expect(part.columns[0]).toBe(48)
    expect(part.columns).toHaveLength(4)
    close(part.columns[1]!, part.columns[3]!)
    const { a, b } = compared('repeat-and-minmax')
    close((await gridOf(page, a, 'repeat-and-minmax')).free, 0)
    expect((await gridOf(page, b, 'repeat-and-minmax')).free).toBeLessThan(-50)
  }
})

// ---------------------------------------------------------------- auto-fit and auto-fill

test('auto-fill keeps empty columns, and auto-fit gives their space away', async ({ page }) => {
  const claim = claimIn('auto-fit-and-auto-fill', 'auto-fit-and-auto-fill')
  const { a, b } = compared('auto-fit-and-auto-fill')
  const there = (columns: number[]) => columns.filter((size) => size > 0)
  for (const width of widths) {
    await resize(page, width)
    const fill = await gridOf(page, a, 'auto-fit-and-auto-fill')
    expect(there(fill.columns).length, `${width}`).toBeGreaterThan(3)
    const fit = await gridOf(page, b, 'auto-fit-and-auto-fill')
    expect(there(fit.columns)).toHaveLength(3)
    close(fit.free, 0)
    const [, , last] = await boxes(page, '.service')
    close(last!.right, fit.target.rect.x + fit.target.rect.width)

    const full = await claim(page, 'Seeing no difference between the two')
    expect(there(full.columns)).toHaveLength(2)
    const same = await gridOf(
      page,
      css('auto-fit-and-auto-fill')('Seeing no difference between the two').replace('fit', 'fill'),
      'auto-fit-and-auto-fill',
    )
    expect(same.columns).toEqual(full.columns)
    expect((await claim(page, 'Leaving out the smallest size')).columns).toHaveLength(1)
    const wide = await claim(page, 'A smallest size wider than the page')
    expect([there(wide.columns), wide.free]).toEqual([[320], -80])
    const safe = await claim(page, 'A smallest size that always fits')
    expect([there(safe.columns), safe.free]).toEqual([[240], 0])

    const middle = await claim(page, 'Columns that do not grow')
    expect(there(middle.columns)).toEqual([64, 64, 64])
    const all = await boxes(page, '.service')
    const { x, width: size } = middle.target.rect
    close((all[0]!.left + all[2]!.right) / 2, x + size / 2)
  }
})

test('the gallery has more columns on a wide page than on a narrow one', async ({ page }) => {
  const counts: number[] = []
  for (const width of widths) {
    await resize(page, width)
    const { columns } = await gridOf(
      page,
      '.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px }',
      'responsive-gallery',
    )
    expect(Math.min(...columns)).toBeGreaterThanOrEqual(100)
    counts.push(columns.length)
  }
  expect(counts[0]).toBeLessThan(counts[1]!)
  expect(counts[1]).toBeLessThan(counts[2]!)
})

// ---------------------------------------------------------------- sizes from the content

test('the content decides, up to a limit, and 1fr does not go below a long word', async ({
  page,
}) => {
  const claim = claimIn('content-sized-tracks', 'content-sized-columns')
  for (const width of widths) {
    await resize(page, width)
    const { a, b } = compared('content-sized-tracks')
    const unequal = await gridOf(page, a, 'content-sized-columns')
    expect(unequal.columns[1]! - unequal.columns[0]!, `${width}`).toBeGreaterThan(20)
    const equal = await gridOf(page, b, 'content-sized-columns')
    close(equal.columns[0]!, equal.columns[1]!)
    const out = await bench(page)
      .locator('dd')
      .last()
      .evaluate((cell) => cell.scrollWidth - cell.clientWidth)
    expect(out).toBeGreaterThan(5)

    expect((await claim(page, 'Using max-content for long text')).free).toBeLessThan(-20)
    const limit = await claim(page, 'Following the content up to a limit')
    expect(limit.columns[0]).toBe(100)
    const [first, , last] = await boxes(page, 'dt')
    expect(last!.height).toBeGreaterThan(first!.height + 10)
    const auto = await claim(page, 'auto also takes what is left')
    close(auto.free, 0)
    expect(auto.columns[1]!).toBeGreaterThan(auto.columns[0]!)
    const longest = await gridOf(page, startOf('content-sized-columns'), 'content-sized-columns')
    const labels = await boxes(page, 'dt')
    for (const label of labels) close(label.width, longest.columns[0]!)
  }
})

test('a page with a menu gives the text what the menu leaves', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const { columns, free } = await gridOf(
      page,
      '.page { display: grid; grid-template-columns: 112px 1fr; gap: 12px }',
      'page-with-menu',
    )
    expect(columns[0]).toBe(112)
    close(free, 0)
  }
})

// ---------------------------------------------------------------- placing items

/** Between which lines the target is, and the grid it is in. */
async function place(page: Page, css: string, experiment: string) {
  const { target, targetGrid } = await measure(page, css, experiment)
  const item = targetGrid!.items.find(({ path }) => path === target!.path)!
  const count = (from: 'columns' | 'rows') => linesOf(targetGrid![from], item[from]!)
  return { grid: targetGrid!, columns: count('columns'), rows: count('rows'), target: target! }
}

test('items go between the lines that the text says', async ({ page }) => {
  const claim = (title: string) => place(page, css('placing-items')(title), 'grid-column')
  for (const width of widths) {
    await resize(page, width)
    expect((await claim('Counting columns instead of lines')).columns).toEqual([1, 2])
    const outside = await claim('Using a line that does not exist')
    expect(outside.columns).toEqual([6, 7])
    expect(outside.grid.columns.tracks).toHaveLength(6)
    const { a, b } = compared('placing-items')
    const fixed = await place(page, a, 'grid-column')
    expect(fixed.columns).toEqual([2, 4])
    expect(fixed.grid.items.some(({ columns, rows }) => !columns![0] && !rows![0])).toBe(false)
    expect((await place(page, b, 'grid-column')).columns).toEqual([1, 3])
    expect((await claim('Counting from the end')).columns).toEqual([3, 5])
    expect((await claim('A start and a number of columns')).columns).toEqual([2, 5])
    await claim('Two items in one cell')
    const [first, last] = [await boxOf(page, '.new'), await boxOf(page, 'li:last-child')]
    expect(first).toEqual(last)
    const front = await bench(page)
      .locator('.new')
      .evaluate((item) => {
        const { left, top } = item.getBoundingClientRect()
        return document.elementFromPoint(left + 4, top + 4)?.textContent
      })
    expect(front).toBe('Wren')
  }
})

test('the chart gets two columns of the dashboard', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    expect((await place(page, startOf('dashboard-chart'), 'dashboard-chart')).columns).toEqual([
      1, 2,
    ])
    const wide = await place(page, '.chart { grid-column: span 2 }', 'dashboard-chart')
    expect([wide.columns, wide.rows]).toEqual([
      [1, 3],
      [2, 3],
    ])
    expect((await place(page, startOf('grid-area'), 'grid-area')).columns).toEqual([1, 2])
    const named = await place(page, '.chart { grid-area: wide }', 'grid-area')
    expect(named.columns).toEqual([1, 3])
  }
})

// ---------------------------------------------------------------- names

test('names stand for lines, and a missing one makes a new column', async ({ page }) => {
  const claim = (title: string) => place(page, css('named-lines')(title), 'named-lines')
  for (const width of widths) {
    await resize(page, width)
    const { a, b } = compared('named-lines')
    expect((await place(page, a, 'named-lines')).columns).toEqual([2, 3])
    expect((await place(page, b, 'named-lines')).columns).toEqual([1, 4])
    const missing = await claim('Using a name that is not in the template')
    expect(missing.columns[0]).toBeGreaterThanOrEqual(4)
    expect(missing.grid.columns.tracks.length).toBeGreaterThan(3)
    const start = await claim('Naming only the start')
    expect(start.columns).toEqual([1, 2])
    expect(start.target.rect.width).toBe(40)
    expect((await claim('The same name several times')).columns).toEqual([2, 5])
    const note = await claim('Two names for one line')
    expect(note.columns).toEqual([2, 3])
    expect(note.target.rect.width).toBe(100)
  }
  const talk = await place(page, '.talk { grid-row: nine / eleven }', 'timetable')
  expect(talk.rows).toEqual([1, 3])
})

test('a map is used whole or not at all', async ({ page }) => {
  const EXPERIMENT = 'grid-template-areas'
  const claim = claimIn('named-areas', EXPERIMENT)
  for (const width of widths) {
    await resize(page, width)
    for (const title of ['An area that is not a rectangle', 'Rows of different lengths'])
      expect((await claim(page, title)).grid.areas).toEqual([])
    const without = await claim(page, 'Leaving an area out of the map')
    expect(without.grid.areas).toHaveLength(3)
    const menu = without.grid.items[1]!
    expect(isImplicit(without.grid.columns, menu.columns![0])).toBe(true)
    expect(isImplicit(without.grid.rows, menu.rows![0])).toBe(true)

    const empty = await claim(page, 'Leaving a cell empty')
    expect(emptyCells(empty.grid)).toBe(1)
    const lines = await claim(page, 'Using the lines of an area')
    expect(linesOf(lines.grid.columns, lines.grid.items[3]!.columns!)).toEqual([2, 3])
    const narrow = await claim(page, 'Another map for narrow screens')
    expect(narrow.columns).toHaveLength(width < 500 ? 1 : 2)

    const { a, b } = compared('named-areas')
    const beside = async () => (await boxOf(page, 'nav')).left - (await boxOf(page, 'main')).left
    await gridOf(page, a, EXPERIMENT)
    expect(await beside()).toBeLessThan(0)
    await gridOf(page, b, EXPERIMENT)
    expect(await beside()).toBeGreaterThan(0)
  }
})

// ---------------------------------------------------------------- added rows and columns

test('the browser adds rows and columns, and the auto properties size them', async ({ page }) => {
  const claim = claimIn('implicit-tracks', 'grid-auto-rows')
  const extra = await claim(page, 'Extra rows that nobody asked for')
  expect(extra.rows).toHaveLength(4)
  expect(extra.grid.items.some(({ rows }) => rows![0] === 2)).toBe(false)
  const one = await claim(page, 'Expecting grid-auto-columns to make columns')
  expect([one.columns, one.rows.length]).toEqual([[64], 6])
  expect((await claim(page, 'Sizes that take turns')).rows).toEqual([40, 80])
  const across = await claim(page, 'Adding columns instead')
  expect([across.columns, across.rows.length]).toEqual([[64, 64, 64], 2])

  const { a, b } = compared('implicit-tracks')
  const out = () =>
    bench(page)
      .locator('li')
      .first()
      .evaluate((item) => {
        const range = document.createRange()
        range.selectNodeContents(item)
        return range.getBoundingClientRect().bottom - item.getBoundingClientRect().bottom
      })
  expect((await gridOf(page, a, 'grid-auto-rows')).rows).toEqual([24, 24])
  expect(await out()).toBeGreaterThan(5)
  expect((await gridOf(page, b, 'grid-auto-rows')).rows[0]).toBeGreaterThan(40)
  expect(await out()).toBeLessThan(0)

  const month = await gridOf(
    page,
    '.month { display: grid; grid-template-columns: repeat(7, 1fr); grid-auto-rows: 48px; gap: 4px }',
    'calendar',
  )
  expect(month.rows).toEqual([48, 48, 48, 48])
  expect(month.columns).toHaveLength(7)
})

test('dense fills the holes, and column needs rows', async ({ page }) => {
  const claim = claimIn('automatic-placement', 'grid-auto-flow')
  const { a, b } = compared('automatic-placement')
  const order = async () => {
    const all = await boxes(page, 'li')
    return all
      .map((box, index) => ({ ...box, index }))
      .sort((one, other) => one.top - other.top || one.left - other.left)
      .map(({ index }) => index)
  }
  const plain = await gridOf(page, a, 'grid-auto-flow')
  expect([plain.rows.length, emptyCells(plain.grid)]).toEqual([3, 3])
  expect(await order()).toEqual([0, 1, 2, 3, 4])
  const dense = await gridOf(page, b, 'grid-auto-flow')
  expect([dense.rows.length, emptyCells(dense.grid)]).toEqual([2, 0])
  // Coast, the fourth, is now before Moor.
  expect(await order()).toEqual([0, 1, 3, 2, 4])
  expect((await claim(page, 'Choosing column without listing rows')).rows).toHaveLength(1)
  const down = await claim(page, 'Filling column by column')
  expect(tall((await boxes(page, 'li')).slice(0, 3))).toBe(true)
  expect(down.columns).toHaveLength(2)
  const placed = await claim(page, 'Items with a place go first')
  const last = placed.grid.items[4]!
  expect([last.columns, last.rows]).toEqual([
    [0, 1],
    [0, 1],
  ])
  expect(placed.grid.items[0]!.columns).toEqual([1, 2])

  const start = await gridOf(page, startOf('gallery-without-holes'), 'gallery-without-holes')
  expect(emptyCells(start.grid)).toBeGreaterThan(0)
  const filled = await gridOf(
    page,
    '.gallery { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-flow: dense; gap: 8px }',
    'gallery-without-holes',
  )
  expect(emptyCells(filled.grid)).toBe(0)
})

// ---------------------------------------------------------------- aligning

/** The space on the left, right, top and bottom of one item in its cell. */
const beside = ({ grid }: { grid: Grid }, index: number) => {
  const item = grid.items[index]!
  return spaceAround(cellOf(grid, item)!, item.rect)
}

test('items move inside their cells, and only when they leave space', async ({ page }) => {
  const claim = claimIn('aligning-in-cells', 'justify-items')
  for (const width of widths) {
    await resize(page, width)
    for (const title of ['Mixing up items and content', 'Items that already fill their cell'])
      expect(beside(await claim(page, title), 0).slice(0, 2)).toEqual([
        expect.closeTo(0, 0),
        expect.closeTo(0, 0),
      ])
    const other = await claim(page, 'One item in another place')
    const [left, right, top, bottom] = beside(other, 1)
    expect(left).toBeGreaterThan(2)
    expect(top).toBeGreaterThan(2)
    close(right, 0)
    close(bottom, 0)
    close(beside(other, 0)[0], 0)
    const auto = beside(await claim(page, 'Auto margins win'), 0)
    close(auto[1], 0)
    expect(auto[0]).toBeGreaterThan(2)

    const { a, b } = compared('aligning-in-cells')
    const inside = await gridOf(page, a, 'justify-items')
    close(inside.grid.columns.tracks[0]!.start, inside.target.content.x)
    close(beside(inside, 0)[0], beside(inside, 0)[1])
    expect(beside(inside, 0)[0]).toBeGreaterThan(2)
    const moved = await gridOf(page, b, 'justify-items')
    expect(moved.grid.columns.tracks[0]!.start).toBeGreaterThan(moved.target.content.x + 10)
    close(beside(moved, 0)[0], 0)
  }
})

test('one declaration puts a label in a corner and a message in the middle', async ({ page }) => {
  const label = await place(page, '.label { place-self: start end }', 'label-on-picture')
  const card = await boxOf(page, '.card')
  close(card.right - label.target.rect.x - label.target.rect.width, 8)
  close(label.target.rect.y - card.top, 8)
  const middle = await gridOf(
    page,
    '.empty { display: grid; height: 200px; place-items: center }',
    'centre-with-place-items',
  )
  const [left, right, top, bottom] = beside(middle, 0)
  close(left, right)
  close(top, bottom)
  expect(top).toBeGreaterThan(20)
})

test('whole columns move only when space is left, and gaps are inside', async ({ page }) => {
  const claim = claimIn('aligning-the-grid', 'aligning-the-grid')
  const EXPERIMENT = 'aligning-the-grid'
  for (const width of widths) {
    await resize(page, width)
    const full = await claim(page, 'Aligning columns that use all the space')
    close(full.free, 0)
    close(full.grid.columns.tracks[0]!.start, full.target.content.x)
    const wide = await claim(page, 'Expecting a gap at the outside')
    close(wide.grid.columns.tracks[0]!.start, wide.target.content.x)
    const [first, second] = wide.grid.columns.tracks
    close(second!.start - first!.start - first!.size, 24)

    const ends = ({ grid, target }: Awaited<ReturnType<typeof gridOf>>) => {
      const last = grid.columns.tracks[2]!
      const { x, width } = target.content
      return [grid.columns.tracks[0]!.start - x, x + width - last.start - last.size] as const
    }
    const { a, b } = compared('aligning-the-grid')
    for (const end of ends(await gridOf(page, a, EXPERIMENT))) close(end, 0)
    const [left, right] = ends(await gridOf(page, b, EXPERIMENT))
    close(left, right)
    expect(left).toBeGreaterThan(10)

    const two = await claim(page, 'Different gaps for rows and columns')
    const apart = ({ tracks }: Grid['rows']) =>
      tracks[1]!.start - tracks[0]!.start - tracks[0]!.size
    close(apart(two.grid.rows), 24)
    close(apart(two.grid.columns), 8)
    const rows = await claim(page, 'Moving the rows as well')
    const above = rows.grid.rows.tracks[0]!.start - rows.target.content.y
    const end = rows.grid.rows.tracks[1]!
    close(above, rows.target.content.y + 200 - end.start - end.size)
    expect(above).toBeGreaterThan(20)
    const auto = await claim(page, 'Columns of auto grow on their own')
    expect(auto.free).toBeGreaterThan(20)
    const grown = await gridOf(
      page,
      '.products { display: grid; grid-template-columns: auto auto auto; gap: 8px }',
      EXPERIMENT,
    )
    close(grown.free, 0)
  }
})

test('the keypad starts at the side, and center puts it in the middle at its own size', async ({
  page,
}) => {
  const KEYS = '.keys { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px }'
  for (const width of widths) {
    await resize(page, width)
    const side = async (css: string) => {
      const { grid, target, columns } = await gridOf(page, css, 'keypad')
      expect(columns).toEqual([56, 56, 56])
      const last = grid.columns.tracks[2]!
      const { x, width } = target.content
      return [grid.columns.tracks[0]!.start - x, x + width - last.start - last.size] as const
    }
    const [left, right] = await side(startOf('keypad'))
    close(left, 0)
    expect(right).toBeGreaterThan(20)
    const [before, after] = await side(KEYS.replace('gap', 'justify-content: center; gap'))
    close(before, after)
  }
})

test('every example fits a phone and a wide screen when it is solved', async ({ page }) => {
  const solved: [string, string][] = [
    [
      'calendar',
      '.month { display: grid; grid-template-columns: repeat(7, 1fr); grid-auto-rows: 48px; gap: 4px }',
    ],
    ['dashboard-chart', '.chart { grid-column: span 2 }'],
    ['grid-area', '.chart { grid-area: wide }'],
    [
      'form-labels',
      '.delivery { display: grid; grid-template-columns: max-content 1fr; gap: 8px }',
    ],
    [
      'form-rows',
      '.row { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; gap: 8px }',
    ],
    [
      'gallery-without-holes',
      '.gallery { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-auto-flow: dense; gap: 8px }',
    ],
    ['label-on-picture', '.label { place-self: start end }'],
    ['page-template', startOf('page-template')],
    ['page-with-menu', '.page { display: grid; grid-template-columns: 112px 1fr; gap: 12px }'],
    ['product-grid', '.shelf { display: grid; grid-template-columns: 1fr 1fr; gap: 16px }'],
    [
      'responsive-gallery',
      '.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px }',
    ],
    ['timetable', '.talk { grid-row: nine / eleven }'],
    ['keypad', startOf('keypad')],
    ['centre-with-place-items', '.empty { display: grid; height: 200px; place-items: center }'],
  ]
  for (const width of [320, ...widths]) {
    await resize(page, width)
    for (const [experiment, css] of solved) {
      const { target } = await measure(page, css, experiment)
      expect(target, experiment).not.toBeNull()
      const extra = await bench(page)
        .locator('body')
        .evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(extra, `${experiment} at ${width}`).toBeLessThanOrEqual(0)
    }
  }
})

// ---------------------------------------------------------------- shorthands and subgrid

test('rows come first, and grid resets more than grid-template', async ({ page }) => {
  const claim = claimIn('grid-shorthands', 'grid')
  const swapped = await claim(page, 'Writing the columns first')
  expect([swapped.columns.length, swapped.grid.rows.explicit]).toEqual([1, 3])
  const reset = await claim(page, 'Setting a longhand before the shorthand')
  expect(reset.rows[0]).toBe(64)
  expect(reset.rows[1]).toBeLessThan(60)
  expect((await claim(page, 'grid-template resets less')).rows).toEqual([64, 100])
  const across = await claim(page, 'Adding columns')
  expect([across.columns, across.rows]).toEqual([
    [64, 64, 64],
    [64, 64],
  ])
  const { a, b } = compared('grid-shorthands')
  const [one, other] = [await gridOf(page, a, 'grid'), await gridOf(page, b, 'grid')]
  expect([one.columns.length, one.rows.length]).toEqual([3, 2])
  expect([other.columns.length, other.rows.length]).toEqual([2, 3])
  const whole = await gridOf(page, startOf('page-template'), 'page-template')
  expect(whole.grid.areas).toHaveLength(4)
  expect(whole.rows[1]).toBe(80)
})

test('cards line up only while they share their rows', async ({ page }) => {
  const claim = claimIn('subgrid', 'subgrid')
  /** How far the texts and the prices of the two cards are apart, downwards. */
  const apart = async () => {
    const differences = []
    for (const selector of ['.card p', '.card b']) {
      const [one, other] = await boxes(page, selector)
      differences.push(Math.abs(one!.top - other!.top))
    }
    return differences
  }
  for (const width of widths) {
    await resize(page, width)
    const { a, b } = compared('subgrid')
    await gridOf(page, a, 'subgrid')
    expect(Math.max(...(await apart()))).toBeGreaterThan(5)
    await gridOf(page, b, 'subgrid')
    for (const difference of await apart()) close(difference, 0)
    const own = await claim(page, 'A gap of its own')
    for (const difference of await apart()) close(difference, 0)
    expect(own.grid.rows.gap).toBe(0)

    await claim(page, 'Not covering enough rows')
    const parts = await boxes(page, '.card:first-child > *')
    close(parts[0]!.top, parts[1]!.top)
    close(parts[1]!.top, parts[2]!.top)
    const orphan = await claim(page, 'Using it without a grid around it')
    expect(tall(await boxes(page, '.card:first-child > *'))).toBe(true)
    expect(orphan.rows).toHaveLength(3)
    await claim(page, 'Only one direction')
    const [heading, text, price] = await boxes(page, '.card:first-child > *')
    close(text!.top, price!.top)
    expect(text!.top).toBeGreaterThanOrEqual(heading!.bottom)

    await measure(page, startOf('form-rows'), 'form-rows')
    const before = await boxes(page, 'input')
    expect(Math.abs(before[0]!.left - before[1]!.left)).toBeGreaterThan(5)
    await measure(
      page,
      '.row { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; gap: 8px }',
      'form-rows',
    )
    const after = await boxes(page, 'input')
    close(after[0]!.left, after[1]!.left)
  }
})
