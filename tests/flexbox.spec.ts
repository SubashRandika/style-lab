import { expect, test, type Page } from '@playwright/test'
import { lessons } from '../src/content/lessons'
import { flexGrow } from '../src/content/lessons/flex-grow'
import { changeIn, findItem, leftOver } from '../src/engines/diagnostics/flex'
import type { Change } from '../src/engines/diagnostics/goals'
import { measureAcross, measureFlow } from '../src/engines/diagnostics/flow'
import { bench, resize, start } from './bench'
import { boxOf, checkLesson, measure, read, shownIn, startOf } from './lesson'

// Every claim the Flexbox lessons make about what a learner sees, checked in the real browser.

test.beforeEach(({ page }) => start(page))

/** What the explanation after each prediction says. The app itself does not store an answer. */
const answers: Record<string, Change> = {
  'containers-and-items': 'more',
  'flex-direction': 'more',
  'justify-content': 'same',
  'align-items': 'same',
  gap: 'same',
  'flex-wrap': 'less',
  'align-content': 'more',
  'flex-grow': 'same',
  'flex-shrink': 'more',
  'flex-basis': 'same',
  flex: 'less',
  'minimum-size': 'less',
  'auto-margins': 'less',
  order: 'less',
}
const solutions: Record<string, string[]> = {
  'containers-and-items': [
    '.site-nav { display: flex; gap: 12px }',
    '.site-nav { display: inline-flex } .site-nav a + a { margin-left: 12px }',
  ],
  'flex-direction': ['.site-nav { display: flex; flex-direction: column; gap: 4px }'],
  'justify-content': [
    '.site-nav { display: flex; justify-content: center; gap: 16px }',
    '.site-nav { display: flex; justify-content: space-between; width: max-content; margin: auto; gap: 16px }',
  ],
  'align-items': [
    '.line { display: flex; align-items: center; gap: 12px }',
    '.line > * { align-self: center }',
  ],
  gap: [
    '.tags { display: flex; flex-wrap: wrap; gap: 16px 8px }',
    '.tags { display: flex; flex-wrap: wrap; gap: 8px; row-gap: 16px }',
  ],
  'flex-wrap': [
    '.tags { display: flex; flex-wrap: wrap; gap: 8px }',
    '.tags { display: flex; flex-flow: wrap; gap: 8px }',
  ],
  'align-content': [
    '.tags { display: flex; flex-wrap: wrap; align-content: space-between; gap: 8px; height: 240px }',
    '.tags { display: flex; flex-wrap: wrap; place-content: space-between; gap: 8px; height: 240px }',
  ],
  'flex-grow': [
    '.search { flex-grow: 3 } .shop { flex-grow: 1 }',
    '.search { flex-grow: 0.75 } .shop { flex-grow: 0.25 }',
  ],
  'flex-shrink': [
    '.face { flex-shrink: 0; width: 64px; height: 64px }',
    '.face { min-width: 64px; width: 64px; height: 64px }',
  ],
  'flex-basis': ['.side { flex-basis: 40% }', '.side { width: 40% }'],
  flex: ['.fact { flex: 1 }', '.fact { flex: 1 1 0px }'],
  'minimum-size': ['.about { min-width: 0 }', '.about { overflow: hidden }'],
  'auto-margins': ['.bag { margin-left: auto }', '.bag { margin: 0 0 0 auto }'],
  order: ['.photo { order: -1 }', '.post h2, .post p { order: 3 } .photo { order: 2 }'],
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

const widths = [360, 600, 1200]
const css = (slug: string) => shownIn(lessons.find((one) => one.slug === slug)!)
const compared = (slug: string) => lessons.find((one) => one.slug === slug)!.comparison!
/** The target as a container. */
async function flowOf(page: Page, css: string, experiment: string) {
  const { target } = await measure(page, css, experiment)
  return { ...measureFlow(target!)!, across: measureAcross(target!)!, target: target! }
}
/** The boxes of several elements, in the order of the HTML. */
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

// ---------------------------------------------------------------- containers and items

test('only direct children become items, and an item can be a container', async ({ page }) => {
  const claim = css('containers-and-items')
  await resize(page, 600)
  await measure(page, startOf('display'), 'display')
  const [before] = await boxes(page, '.site-nav a')
  await measure(page, claim('Expecting it to reach deeper than the children'), 'display')
  const [nav, title] = [await boxOf(page, '.site-nav'), await boxOf(page, 'h1')]
  expect(title.left).toBeGreaterThan(nav.left + 20)
  close(title.top - 32, nav.top)
  expect(await read(page, '.site-nav a', 'display')).toBe('inline')
  close((await boxes(page, '.site-nav a'))[0]!.width, before!.width)

  await measure(page, startOf('card-buttons'), 'card-buttons')
  const [one, two] = await boxes(page, '.card')
  expect(one!.top).toBe(two!.top)
  const [heading, text] = await boxes(page, '.card:first-child > *')
  expect(text!.top).toBeGreaterThanOrEqual(heading!.bottom)
})

test('float does nothing on an item, inline items become blocks, and ::before is an item', async ({
  page,
}) => {
  const claim = css('containers-and-items')
  await measure(page, '.site-nav { display: flex; gap: 8px }', 'display')
  const plain = await boxes(page, '.site-nav a')
  await measure(page, claim('Using float to move an item'), 'display')
  expect(await boxes(page, '.site-nav a')).toEqual(plain)

  await measure(page, claim('Items become blocks'), 'display')
  expect(await read(page, '.site-nav a', 'display')).toBe('block')
  for (const { width } of await boxes(page, '.site-nav a')) expect(width).toBeCloseTo(72, 1)

  await measure(page, claim('Text and generated content are items too'), 'display')
  const [first] = await boxes(page, '.site-nav a')
  expect(first!.left - plain[0]!.left).toBeGreaterThan(30)
})

test('flex takes the full width, and inline-flex only that of its items', async ({ page }) => {
  for (const width of [360, 600]) {
    await resize(page, width)
    const a = await measure(page, compared('containers-and-items').a, 'display')
    expect(a.target!.rect.width).toBeCloseTo(a.available, 1)
    const b = await measure(page, compared('containers-and-items').b, 'display')
    expect(b.target!.rect.width).toBeLessThan(b.available - 20)
    const all = await boxes(page, '.site-nav a')
    close(b.target!.rect.width, all.at(-1)!.right - all[0]!.left)
  }
})

// ---------------------------------------------------------------- flex-direction

test('in a column items are stretched, and justify-content works downwards', async ({ page }) => {
  const claim = css('flex-direction')
  const start = await measure(
    page,
    '.site-nav { display: flex; flex-direction: column }',
    'flex-direction',
  )
  for (const { width } of start.target!.items) close(width, start.target!.content.width)
  const centred = claim('Expecting justify-content to centre sideways in a column')
  const { free } = await flowOf(page, centred, 'flex-direction')
  expect(free).toBe(0)
  const before = await boxes(page, '.site-nav a')
  await measure(page, centred.replace(/justify-content: center;/, ''), 'flex-direction')
  expect(await boxes(page, '.site-nav a')).toEqual(before)
  await measure(page, centred.replace('justify-content', 'align-items'), 'flex-direction')
  expect((await boxes(page, '.site-nav a'))[0]!.left).toBeGreaterThan(before[0]!.left + 20)

  const tall = await flowOf(page, claim('Free space in a column'), 'flex-direction')
  expect(tall.free).toBeGreaterThan(20)
  expect([tall.before, tall.after]).toEqual([0, 0])
  expect(tall.between[0]).toBeGreaterThan(10)
})

test('the reverse values and the language turn a row around', async ({ page }) => {
  const claim = css('flex-direction')
  for (const title of ['Reversing the order that people read', 'A row follows the language']) {
    const { target } = await measure(page, claim(title), 'flex-direction')
    const all = await boxes(page, '.site-nav a')
    close(all[0]!.right, target!.content.x + target!.content.width)
    for (const [index, one] of all.slice(1).entries())
      expect(one.right).toBeLessThan(all[index]!.left)
  }
  expect(await bench(page).locator('.site-nav a').first().innerText()).toBe('Northwind')
})

test('buttons in a column get the full width', async ({ page }) => {
  await measure(page, startOf('stacked-buttons'), 'stacked-buttons')
  const [row] = await boxes(page, '.actions button')
  const { target } = await measure(
    page,
    '.actions { display: flex; flex-direction: column; gap: 8px }',
    'stacked-buttons',
  )
  expect(row!.width).toBeLessThan(target!.rect.width / 2)
  for (const { width } of await boxes(page, '.actions button')) close(width, target!.rect.width)
})

// ---------------------------------------------------------------- justify-content

test('justify-content moves items along the row only, and only with free space', async ({
  page,
}) => {
  const claim = css('justify-content')
  for (const width of widths) {
    await resize(page, width)
    const tall = await flowOf(
      page,
      claim('Using it to centre something vertically in a row'),
      'justify-content',
    )
    close(tall.before, tall.after)
    expect(tall.before).toBeGreaterThan(10)
    expect(tall.across.before).toBe(0)
    expect(tall.across.after).toBeGreaterThan(50)

    const full = claim('Using it when nothing is left over')
    expect((await flowOf(page, full, 'justify-content')).free).toBeCloseTo(0, 0)
    const before = await boxes(page, '.site-nav a')
    await measure(page, full.replace(': center', ': flex-end'), 'justify-content')
    const after = await boxes(page, '.site-nav a')
    for (const [index, { left }] of after.entries()) close(left, before[index]!.left)

    const around = await flowOf(page, compared('justify-content').a, 'justify-content')
    close(around.before * 2, around.between[0]!)
    const evenly = await flowOf(page, compared('justify-content').b, 'justify-content')
    close(evenly.before, evenly.between[0]!)
  }
})

test('centred items stick out on both sides, and safe keeps them reachable', async ({ page }) => {
  const claim = css('justify-content')('When the items do not fit')
  const { target } = await measure(page, claim, 'justify-content')
  const first = async () => (await boxes(page, '.site-nav a'))[0]!.left
  expect(await first()).toBeLessThan(0)
  expect((await boxes(page, '.site-nav a')).at(-1)!.right).toBeGreaterThan(
    target!.rect.x + target!.rect.width,
  )
  await measure(page, claim.replace(': center', ': safe center'), 'justify-content')
  close(await first(), target!.rect.x)
})

test('only Chromium has another name for flex-start', async ({ page, browserName }) => {
  await measure(page, css('justify-content')('The other name for flex-start'), 'justify-content')
  const name = await read(page, '.site-nav', 'justify-content')
  expect(name).toBe(browserName === 'chromium' ? 'flow-start' : 'flex-start')
  const known = await page.evaluate(() => CSS.supports('justify-content', 'flow-start'))
  expect(known).toBe(browserName === 'chromium')
})

test('the buttons of a question can go to its end', async ({ page }) => {
  await measure(page, startOf('question-buttons'), 'question-buttons')
  expect((await boxes(page, '.actions button'))[0]!.left).toBe((await boxOf(page, '.actions')).left)
  await measure(
    page,
    '.actions { display: flex; justify-content: flex-end; gap: 8px }',
    'question-buttons',
  )
  close((await boxes(page, '.actions button'))[1]!.right, (await boxOf(page, '.actions')).right)
})

// ---------------------------------------------------------------- align-items and align-self

test('the tallest item fills the line, and others move only when they are not stretched', async ({
  page,
}) => {
  const claim = css('align-items')
  for (const width of widths) {
    await resize(page, width)
    const base = await flowOf(page, startOf('align-items'), 'align-items')
    // The photo has a height, and the button does not.
    for (const { height } of await boxes(page, '.line > *')) close(height, 72)
    expect(base.across.size).toBe(72)

    const end = await flowOf(page, claim('Expecting the tallest item to move'), 'align-items')
    const [photo, ...others] = end.across.beside!
    expect(photo).toEqual([0, 0])
    for (const [before, after] of others) {
      expect(before, `${width}`).toBeGreaterThan(5)
      close(after, 0)
    }
    await measure(page, claim('Wondering why an item is not stretched'), 'align-items')
    close((await boxOf(page, '.edit')).height, 32)
    close((await boxOf(page, '.price')).height, 72)
  }
})

test('one item can go its own way, and a taller container has room for all', async ({ page }) => {
  const claim = css('align-items')
  const { across } = await flowOf(page, claim('One item on its own'), 'align-items')
  const [, name, price] = across.beside!
  close(name![0], name![1])
  close(price![1], 0)
  expect(price![0]).toBeGreaterThan(20)
  const tall = await flowOf(page, claim('More room than the items need'), 'align-items')
  for (const [before, after] of tall.across.beside!) {
    close(before, after)
    expect(before).toBeGreaterThan(30)
  }
  const own = await item(page, '.price { align-self: flex-end }', 'align-self')
  expect(own.item.rect.height).toBeLessThan(50)
  close(own.item.rect.y + own.item.rect.height, (await boxOf(page, '.thumb')).bottom)
})

test('baseline puts letters of different sizes on one line', async ({ page }) => {
  // An empty inline block stands on the baseline.
  const baselines = async (css: string) => {
    await measure(page, css, 'align-items')
    return bench(page)
      .locator('.name, .price, .edit')
      .evaluateAll((all) =>
        all.map((element) => {
          const mark = element.appendChild(document.createElement('i'))
          mark.style.display = 'inline-block'
          const { bottom } = mark.getBoundingClientRect()
          mark.remove()
          return bottom
        }),
      )
  }
  const spread = (values: number[]) => Math.max(...values) - Math.min(...values)
  expect(spread(await baselines(compared('align-items').b))).toBeLessThan(0.6)
  expect(spread(await baselines(compared('align-items').a))).toBeGreaterThan(0.6)
})

test('a message can be put in the middle in both directions', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const sides = async (css: string, experiment = 'empty-bag') => {
      await measure(page, css, experiment)
      const [outer, inner] = [await boxOf(page, '.empty'), await boxOf(page, '.message')]
      return [
        inner.left - outer.left,
        outer.right - inner.right,
        inner.top - outer.top,
        outer.bottom - inner.bottom,
      ] as const
    }
    const [left, , top] = await sides(startOf('empty-bag'))
    expect([left, top]).toEqual([0, 0])
    const middle = await sides(
      '.empty { display: flex; justify-content: center; align-items: center; min-height: 240px }',
    )
    close(middle[0], middle[1])
    close(middle[2], middle[3])
    expect(middle[2]).toBeGreaterThan(30)
    // In a block, align-content moves the content down only.
    const block = await sides(
      '.empty { display: block; align-content: center; min-height: 240px }',
      'middle-of-a-block',
    )
    close(block[2], block[3])
    expect([block[0], block[1]]).toEqual([0, 0])
  }
})

// ---------------------------------------------------------------- gap

test('a gap goes between items, and a margin also counts at the edge', async ({ page }) => {
  const claim = css('gap')
  for (const width of widths) {
    await resize(page, width)
    const normal = await flowOf(page, startOf('gap'), 'gap')
    expect(normal.lines, `${width}`).toBeGreaterThan(1)
    expect([normal.before, normal.between[0], normal.across.between[0]]).toEqual([0, 8, 8])
    const { target } = await measure(page, claim('Using margins on the items instead'), 'gap')
    const [first, second] = await boxes(page, '.tags li')
    close(first!.left - target!.content.x, 4)
    close(second!.left - first!.right, 8)

    const half = await flowOf(page, claim('Forgetting the gap in the widths'), 'gap')
    expect(half.lines).toBe(8)
    const fixed = '.tags { display: flex; flex-wrap: wrap; gap: 8px } .tags li { flex: 1 1 40% }'
    expect((await flowOf(page, fixed, 'gap')).lines).toBe(4)

    const two = await flowOf(page, compared('gap').b, 'gap')
    expect([two.between[0], two.across.between[0]]).toEqual([8, 24])
    const percent = await flowOf(page, claim('A percentage'), 'gap')
    close(percent.between[0]!, percent.target.content.width * 0.05)
  }
  const column = await flowOf(page, claim('In a column'), 'gap')
  expect(new Set(column.between)).toEqual(new Set([4]))
})

// ---------------------------------------------------------------- wrapping

test('items wrap only when allowed, and a line is filled before anything shrinks', async ({
  page,
}) => {
  const claim = css('flex-wrap')
  for (const width of widths) {
    await resize(page, width)
    const one = await flowOf(page, startOf('flex-wrap'), 'flex-wrap')
    expect(one.lines).toBe(1)
    expect(one.target.overflow.x, `${width}`).toBeGreaterThan(20)
    const many = await flowOf(page, '.tags { display: flex; flex-wrap: wrap }', 'flex-wrap')
    expect(many.lines).toBeGreaterThan(1)

    const column = await flowOf(page, claim('Expecting a column to wrap by itself'), 'flex-wrap')
    expect([column.lines, column.between.length]).toEqual([1, 7])

    const wide = await flowOf(page, claim('Wrapping comes before shrinking'), 'flex-wrap')
    expect(wide.lines).toBe(8)
    expect(wide.target.content.width).toBeGreaterThan(288 - 1)
    expect(wide.target.content.width).toBeLessThan(408)

    const flowed = await flowOf(page, claim('Direction and wrapping together'), 'flex-wrap')
    expect(flowed.lines).toBeGreaterThan(1)

    const reversed = await flowOf(page, compared('flex-wrap').b, 'flex-wrap')
    const all = await boxes(page, '.tags li')
    expect(all[0]!.top).toBeGreaterThan(all.at(-1)!.top)
    close(all[0]!.bottom, reversed.target.content.y + reversed.target.content.height)
  }
})

test('every line shares out its own free space', async ({ page }) => {
  for (const width of widths) {
    await resize(page, width)
    const { target } = await measure(
      page,
      css('flex-wrap')('Expecting the last line to look like the others'),
      'flex-wrap',
    )
    const right = target!.content.x + target!.content.width
    const all = await boxes(page, '.tags li')
    const tops = [...new Set(all.map(({ top }) => top))]
    expect(tops.length).toBeGreaterThan(1)
    for (const top of tops)
      close(Math.max(...all.filter((one) => one.top === top).map((one) => one.right)), right)

    await measure(page, startOf('last-row'), 'last-row')
    const colours = await boxes(page, '.colour')
    expect(colours[4]!.width, `${width}`).toBeGreaterThan(colours[0]!.width + 20)
    await measure(page, '.colour { flex: 1 1 120px; flex-grow: 0 }', 'last-row')
    for (const { width } of await boxes(page, '.colour')) close(width, 120)
  }
})

test('balance spreads items over the lines where the browser has it', async ({ page }) => {
  const count = async (css: string, experiment = 'flex-line-count') => {
    await measure(page, css, experiment)
    const tops = (await boxes(page, '.tags li')).map(({ top }) => top)
    return [...new Set(tops)].map((top) => tops.filter((one) => one === top).length)
  }
  const wrap = await count('.tags { display: flex; flex-wrap: wrap; gap: 8px }')
  const balanced = await count(css('flex-wrap')('Lines of similar length'), 'flex-wrap')
  const claim = css('flex-line-count')
  const three = await count(claim('Relying on it in every browser'))
  expect(await count(claim('Using it with an ordinary wrap'))).toEqual(wrap)
  const has = await page.evaluate(() => [
    CSS.supports('flex-wrap', 'balance'),
    CSS.supports('flex-line-count', '3'),
  ])
  expect(has[0]).toBe(has[1])
  if (!has[0]) {
    expect(balanced).toEqual(wrap)
    expect(three).toEqual(wrap)
    return
  }
  const spread = (list: number[]) => Math.max(...list) - Math.min(...list)
  expect(balanced).toHaveLength(wrap.length)
  expect(spread(balanced)).toBeLessThanOrEqual(spread(wrap))
  expect(three).toHaveLength(3)
  expect(spread(three)).toBeLessThan(2)
  // It is the least. The items get more lines when they need them.
  await resize(page, 360)
  const needed = (await count('.tags { display: flex; flex-wrap: wrap; gap: 8px }')).length
  expect(needed).toBeGreaterThan(1)
  expect(await count(startOf('flex-line-count'))).toHaveLength(needed)
})

// ---------------------------------------------------------------- align-content

test('align-content needs several lines and a taller container', async ({ page }) => {
  const claim = css('align-content')
  for (const width of widths) {
    await resize(page, width)
    const single = claim('Using it without wrapping')
    await measure(page, single, 'align-content')
    const before = await boxes(page, '.tags li')
    await measure(page, single.replace('center', 'flex-end'), 'align-content')
    expect(await boxes(page, '.tags li')).toEqual(before)

    const short = claim('Using it on a container without extra height')
    await measure(page, short, 'align-content')
    const centred = await boxes(page, '.tags li')
    await measure(page, short.replace('center', 'flex-start'), 'align-content')
    expect(await boxes(page, '.tags li')).toEqual(centred)

    const one = await flowOf(page, claim('With one value'), 'align-content')
    close(one.across.before, one.across.after)
    close(one.before, one.after)
    expect(one.across.before).toBeGreaterThan(10)
    const both = await flowOf(page, claim('Both directions at once'), 'align-content')
    close(both.across.before, both.across.after)
    expect([both.before, both.after]).toEqual([0, 0])

    // Stretched lines leave more between items that are centred in them.
    const a = await flowOf(page, compared('align-content').a, 'align-content')
    const b = await flowOf(page, compared('align-content').b, 'align-content')
    expect(b.across.between[0]).toBe(8)
    expect(a.across.between[0]).toBeGreaterThan(12)
  }
})

// ---------------------------------------------------------------- flex-shrink

test('items give up space in proportion to their size, down to their content', async ({ page }) => {
  const claim = css('flex-shrink')
  for (const width of widths) {
    await resize(page, width)
    const wish = await item(page, claim('Thinking that width is a promise'), 'flex-shrink')
    expect(wish.item.base).toBe(64)
    expect(wish.room).toBeLessThan(-100)
    expect(wish.item.rect.width, `${width}`).toBeLessThan(50)

    const all = await item(page, claim('Large items give up more'), 'flex-shrink')
    const [face, said] = all.changes
    const text = await boxOf(page, '.said')
    expect(said).toBeLessThan(face! * 5)
    expect(all.item.held, `${width}`).toBeNull()
    expect(face! / 64).toBeCloseTo(said! / (text.width - said!), 2)

    const least = await item(page, claim('When it stops'), 'flex-shrink')
    expect(least.item.held).toBe('min')
    expect(least.item.rect.width).toBeGreaterThan(15)

    await measure(page, claim('Turning it off for everything'), 'flex-shrink')
    expect((await boxOf(page, '.said')).right).toBeGreaterThan(
      (await boxOf(page, '.review')).right + 100,
    )
    const quarter = await item(page, compared('flex-shrink').b, 'flex-shrink')
    expect(quarter.gained).toBeGreaterThan(all.gained + 5)
  }
})

// ---------------------------------------------------------------- flex-basis

test('flex-basis is where an item starts, and limits win over it', async ({ page }) => {
  const claim = css('flex-basis')
  for (const width of widths) {
    await resize(page, width)
    expect((await item(page, startOf('flex-basis'), 'flex-basis')).item.rect.width).toBe(160)
    const grown = await item(page, claim('Expecting the item to stay at this size'), 'flex-basis')
    expect(grown.item.base).toBe(160)
    expect(grown.gained / grown.room).toBeCloseTo(0.5, 1)
    const limited = await item(page, claim('A limit wins'), 'flex-basis')
    expect(limited.item.rect.width).toBe(120)
    expect((await item(page, compared('flex-basis').a, 'flex-basis')).item.rect.width).toBe(120)
    expect((await item(page, compared('flex-basis').b, 'flex-basis')).item.rect.width).toBe(180)

    const column = await item(
      page,
      claim('Forgetting that it turns with the main axis'),
      'flex-basis',
    )
    expect(column.item.rect.height).toBe(160)
    expect(column.item.rect.width).toBeGreaterThan(300)

    const content = await item(page, claim('Starting from the content'), 'flex-basis')
    expect(content.item.base, `${width}`).toBeGreaterThan(130)
    await measure(page, '.side { width: max-content }', 'flex-basis')
    close((await boxOf(page, '.side p')).width + 24, content.item.base)
  }
})

// ---------------------------------------------------------------- flex

test('the flex shorthand sets three properties', async ({ page }) => {
  const claim = css('flex')
  const three = async (value: string) => {
    await measure(page, `.fact { ${value} }`, 'flex')
    return Promise.all(
      ['grow', 'shrink', 'basis'].map((name) => read(page, '.fact', `flex-${name}`)),
    )
  }
  expect(await three('flex: initial')).toEqual(['0', '1', 'auto'])
  expect(await three('flex: auto')).toEqual(['1', '1', 'auto'])
  expect(await three('flex: none')).toEqual(['0', '0', 'auto'])
  const one = await three('flex: 1')
  expect(one.slice(0, 2)).toEqual(['1', '1'])
  expect(['0%', '0px']).toContain(one[2])
  expect(await three('flex-basis: 200px; flex: 1')).toEqual(one)

  for (const width of widths) {
    await resize(page, width)
    const grow = await item(
      page,
      claim('Thinking that flex: 1 is the same as flex-grow: 1'),
      'flex',
    )
    const sizes = (await boxes(page, '.fact')).map(({ width }) => width)
    expect(sizes[0]! - sizes[1]!, `${width}`).toBeGreaterThan(20)
    expect(grow.left).toBeCloseTo(0, 0)
    await measure(page, claim('Setting flex-basis first and flex after it'), 'flex')
    const equal = (await boxes(page, '.fact')).map(({ width }) => width)
    for (const one of equal) close(one, equal[0]!)

    const { target } = await measure(page, claim('Two numbers for unequal parts'), 'flex')
    if (width !== 360) {
      const line = await boxOf(page, '.facts')
      expect(target!.rect.width / line.width).toBeCloseTo(0.5, 1)
    }
  }
})

test('items with a starting size wrap by themselves, and rigid ones stick out', async ({
  page,
}) => {
  const wrapping = css('flex')('Columns that decide when to wrap')
  const lines = async (width: number) => {
    await resize(page, width)
    await measure(page, wrapping, 'flex')
    return new Set((await boxes(page, '.fact')).map(({ top }) => top)).size
  }
  expect(await lines(600)).toBe(1)
  expect(await lines(360)).toBe(2)
  await measure(page, compared('flex').a, 'flex')
  expect((await boxes(page, '.fact')).at(-1)!.right).toBeGreaterThan(
    (await boxOf(page, '.facts')).right + 20,
  )
  await measure(page, compared('flex').b, 'flex')
  close((await boxes(page, '.fact')).at(-1)!.right, (await boxOf(page, '.facts')).right)
})

// ---------------------------------------------------------------- the smallest size

test('an item refuses to get smaller than its content until it may', async ({ page }) => {
  const claim = css('minimum-size')
  for (const width of widths) {
    await resize(page, width)
    const out = async (css: string) => {
      const { item: one } = await item(page, css, 'minimum-size')
      const [file, button] = [await boxOf(page, '.file'), await boxOf(page, 'button')]
      return { by: button.right - file.right, held: one.held, width: one.rect.width }
    }
    const start = await out(startOf('minimum-size'))
    expect(start.by, `${width}`).toBeGreaterThan(10)
    expect(start.held).toBe('min')
    for (const title of ['Raising flex-shrink', 'Setting min-width on the text'])
      expect(await out(claim(title))).toEqual(start)
    for (const css of ['.about { min-width: 0 }', claim('Other ways to allow it')]) {
      const now = await out(css)
      close(now.by, -12)
      expect(now.held).toBeNull()
    }
    expect(await read(page, '.name', 'text-overflow')).toBe('ellipsis')
  }
  const tall = claim('In a column it is the height')
  await measure(page, tall, 'minimum-size')
  const file = await boxOf(page, '.file')
  close(file.height, 100)
  expect((await boxOf(page, 'button')).bottom).toBeGreaterThan(file.bottom + 5)
  await measure(
    page,
    tall.replace('min-height: auto', 'min-height: 0; overflow: auto'),
    'minimum-size',
  )
  close((await boxOf(page, 'button')).bottom, file.bottom - 12)
  const scrolls = await bench(page)
    .locator('.about')
    .evaluate((one) => one.scrollHeight > one.clientHeight)
  expect(scrolls).toBe(true)
})

// ---------------------------------------------------------------- auto margins

test('auto margins take the free space before justify-content', async ({ page }) => {
  const claim = css('auto-margins')
  for (const width of widths) {
    await resize(page, width)
    const start = await item(page, startOf('auto-margins'), 'auto-margins')
    close(start.item.auto, start.room)
    expect(start.left).toBeCloseTo(0, 1)
    const plain = await boxes(page, '.links a')
    await measure(page, claim('Combining it with justify-content'), 'auto-margins')
    expect(await boxes(page, '.links a')).toEqual(plain)

    const wrong = await item(page, claim('Putting it on the wrong side'), 'auto-margins')
    close(wrong.item.rect.x, plain[1]!.right + 8)
    const two = await item(page, '.bag { margin-left: auto; margin-right: auto }', 'auto-margins')
    close(two.item.margin[1], two.item.margin[3])

    const { target } = await measure(page, claim('Up and down as well'), 'auto-margins')
    const links = await boxOf(page, '.links')
    close(target!.rect.y + target!.rect.height, links.bottom)
    close(target!.rect.x + target!.rect.width, links.right)

    const full = await item(page, claim('When there is no free space'), 'auto-margins')
    expect(full.item.margin[3]).toBeCloseTo(0, 1)

    await measure(page, startOf('toolbar-end'), 'toolbar-end')
    const near = await boxOf(page, '.done')
    await measure(page, '.done { margin-left: auto }', 'toolbar-end')
    const far = await boxOf(page, '.done')
    expect(far.left).toBeGreaterThan(near.left + 10)
    close(far.right, (await boxOf(page, '.tools')).right - 4)
  }
})

// ---------------------------------------------------------------- order

test('order changes what is seen and nothing else', async ({ page }) => {
  const claim = css('order')
  const placed = async (css: string) => {
    await measure(page, css, 'order')
    const all = await bench(page)
      .locator('.post > *')
      .evaluateAll((all) =>
        all.map((one) => ({ tag: one.tagName, top: one.getBoundingClientRect().top })),
      )
    return all.sort((a, b) => a.top - b.top).map(({ tag }) => tag)
  }
  expect(await placed(startOf('order'))).toEqual(['H2', 'P', 'IMG'])
  expect(await placed(claim('Thinking that 1 means first'))).toEqual(['H2', 'P', 'IMG'])
  expect(await placed('.photo { order: -1 }')).toEqual(['IMG', 'H2', 'P'])
  expect(await placed(claim('Between two items'))).toEqual(['H2', 'IMG', 'P'])
  expect(await placed(claim('Equal numbers'))).toEqual(['H2', 'IMG', 'P'])
})

test('the Tab key follows the HTML and not the order', async ({ page }) => {
  await measure(page, startOf('toolbar-order'), 'toolbar-order')
  const buttons = bench(page).locator('.tools button')
  const [bold, , , done] = await boxes(page, '.tools button')
  expect(done!.right).toBeLessThan(bold!.left)
  await buttons.first().focus()
  const names = []
  for (let i = 0; i < 4; i++) {
    names.push(await bench(page).locator(':focus').innerText())
    await page.keyboard.press('Tab')
  }
  expect(names).toEqual(['Bold', 'Italic', 'Link', 'Done'])
})
