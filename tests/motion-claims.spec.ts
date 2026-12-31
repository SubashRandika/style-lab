import { expect, test, type Page } from '@playwright/test'
import { motionData, motionExamples, triggerOf } from '../src/content/motion'
import { holdHover } from '../src/engines/css/hover'
import { simulate } from '../src/engines/css/queries'
import { bench, motion, move, show, start } from './bench'
import { pixels } from './lesson'

// What the text of each example says, measured in the browser.

/** Shows an example as the studio does, with some of its CSS changed. */
async function see(page: Page, id: string, changes: [string, string][] = [], less = false) {
  const example = motionExamples.find((one) => one.id === id)!
  const { base } = motionData(example, []).scene
  const css = changes.reduce((css, [from, to]) => {
    expect(css, 'what is changed').toContain(from)
    return css.replace(from, to)
  }, example.css)
  await show(page, {
    html: example.html,
    base,
    css: holdHover(simulate(css, { motion: less ? 'reduce' : 'no-preference' })),
    motion: triggerOf(example),
  })
  return motion(page)
}
const style = (page: Page, selector: string, name: string, nth = 0) =>
  bench(page)
    .locator(selector)
    .nth(nth)
    .evaluate((one, name) => getComputedStyle(one).getPropertyValue(name), name)
const opacity = async (page: Page, selector: string) =>
  Number(await style(page, selector, 'opacity'))
/** Across and down, in the unit it is written in. */
const shift = async (page: Page, selector: string, nth = 0) => {
  const value = await style(page, selector, 'translate', nth)
  const [x = 0, y = 0] = value === 'none' ? [] : value.split(' ').map(parseFloat)
  return { x, y }
}
const box = (page: Page, selector: string) =>
  bench(page)
    .locator(selector)
    .first()
    .evaluate((one) => {
      const { x, y, width, height } = one.getBoundingClientRect()
      return { x, y, width, height }
    })
/** Unticks the box, and says how long the way back takes. */
const close = (page: Page, selector: string) =>
  bench(page)
    .locator('.toggle')
    .evaluate((toggle, selector) => {
      ;(toggle as HTMLInputElement).checked = false
      const one = document.querySelector(selector)!
      return {
        visibility: getComputedStyle(one).visibility,
        times: [...new Set(one.getAnimations().map(({ effect }) => effect!.getTiming().duration))],
      }
    }, selector)

test.beforeEach(({ page }) => start(page))

test('button: most of the way is early, and going down has its own time', async ({ page }) => {
  await see(page, 'button')
  await move(page, { at: 80 })
  expect((await shift(page, '.button')).y).toBeLessThan(-3 * 0.6)
  await bench(page).locator('.button').hover()
  await page.mouse.down()
  await expect.poll(() => style(page, '.button', 'transition-duration')).toBe('0.06s')
  await page.mouse.up()
})

test('card: the side that faces you is the one that is hit', async ({ page }) => {
  const side = () =>
    bench(page)
      .locator('.space')
      .evaluate((space) => {
        const { x, y, width, height } = space.getBoundingClientRect()
        const hit = document.elementFromPoint(x + width / 2, y + height / 2)
        return hit?.closest('.front, .back')?.className
      })
  await see(page, 'card')
  await move(page, { at: 0 })
  expect(await side()).toBe('front')
  await move(page, { at: 500 })
  expect(await side()).toBe('back')
  // Closer, the turn looks stronger: the near edge of the card is taller.
  const heightOf = async (perspective: string) => {
    await see(page, 'card', [['perspective: 800px', `perspective: ${perspective}`]])
    await move(page, { at: 120 })
    return (await box(page, '.card')).height
  }
  expect(await heightOf('300px')).toBeGreaterThan((await heightOf('800px')) + 5)
})

test('card: each side is only drawn from the front', async ({ page }) => {
  /** The colour at one place in the middle of the card, which stays there when it turns. */
  const color = async () => {
    const { x, y, width, height } = (await bench(page).locator('.space').boundingBox())!
    const clip = {
      x: Math.round(x + width / 2),
      y: Math.round(y + height * 0.6),
      width: 1,
      height: 1,
    }
    return (await pixels(page, clip))[0]![0]
  }
  const green = '31,95,74'
  // One box from behind, as simple as it can be. A browser that draws it cannot say anything here.
  await show(page, {
    html: '<div class="space"></div>',
    css: `.space { height: 200px; background: rgb(${green}); transform: rotateY(180deg); backface-visibility: hidden; }`,
  })
  test.skip((await color()) === green, 'This browser draws the back of everything.')
  await see(page, 'card')
  await move(page, { at: 0 })
  await expect.poll(color).not.toBe(green)
  const front = await color()
  await move(page, { at: 500 })
  await expect.poll(color).toBe(green)
  // Flat, the sides do not share one space, and the front is seen from behind.
  await see(page, 'card', [['transform-style: preserve-3d', 'transform-style: flat']])
  await move(page, { at: 500 })
  await expect.poll(color).toBe(front)
})

test('dropdown: its corner stays, and it fades before it is gone', async ({ page }) => {
  await see(page, 'dropdown')
  await move(page, { at: 0 })
  const small = await box(page, '.menu')
  await move(page, { at: 150 })
  const full = await box(page, '.menu')
  expect(small.width).toBeCloseTo(full.width * 0.85, 1)
  expect(small.x).toBeCloseTo(full.x, 1)
  expect(small.y).toBeCloseTo(full.y, 1)
  expect((await close(page, '.menu')).visibility).toBe('visible')
  await see(page, 'dropdown', [
    ['transform-origin: top left', 'transform-origin: center'],
    ['opacity, scale, visibility', 'opacity, scale'],
  ])
  await move(page, { at: 0 })
  expect((await box(page, '.menu')).x).toBeGreaterThan(full.x + 5)
  await move(page, { at: 150 })
  expect((await close(page, '.menu')).visibility).toBe('hidden')
})

test('dialog: the page is dark before it comes, and it closes faster', async ({ page }) => {
  const { length } = await see(page, 'dialog')
  expect(length).toBe(280 + 60)
  await move(page, { at: 60 })
  expect(await shift(page, '.dialog')).toEqual({ x: 0, y: 24 })
  expect(await opacity(page, '.shade')).toBeGreaterThan(0.2)
  await move(page, { at: 340 })
  expect((await close(page, '.dialog')).times).toEqual([120])
})

test('toast: one animation holds the whole visit', async ({ page }) => {
  await see(page, 'toast')
  for (const [at, value] of [
    [0, 0],
    [320, 1],
    [3680, 1],
    [4000, 0],
  ] as const) {
    await move(page, { at })
    expect(await opacity(page, '.toast'), `${at}ms`).toBe(value)
  }
  await see(page, 'toast', [['  8% {', '  30% {']])
  await move(page, { at: 1100 })
  expect(await opacity(page, '.toast')).toBeLessThan(1)
  await move(page, { at: 1200 })
  expect(await opacity(page, '.toast')).toBe(1)
  await see(page, 'toast', [['animation-fill-mode: both', 'animation-fill-mode: none']])
  await move(page, { at: 4000 })
  expect(await opacity(page, '.toast')).toBe(1)
})

test('sidebar: the menu and the page move as one', async ({ page }) => {
  await see(page, 'sidebar')
  for (const at of [70, 140, 210]) {
    await move(page, { at })
    const menu = 1 + (await shift(page, '.side')).x / 100
    expect((await shift(page, '.page')).x / 48, `${at}ms`).toBeCloseTo(menu, 2)
  }
  await see(page, 'sidebar', [['width: 200px', 'width: 320px']])
  await move(page, { at: 0 })
  const { x, width } = await box(page, '.side')
  expect(width).toBeGreaterThanOrEqual(320)
  expect(x + width).toBeCloseTo(0, 1)
  await see(page, 'sidebar', [['transition-duration: 280ms', 'transition-duration: 600ms']])
  await move(page, { at: 280 })
  expect((await shift(page, '.side')).x).toBe(0)
  expect((await shift(page, '.page')).x).toBeLessThan(40)
})

test('page change: one leaves before the other can be read', async ({ page }) => {
  await see(page, 'page-change')
  await move(page, { at: 110 })
  expect(await opacity(page, '.list')).toBeLessThan(0.25)
  expect(await opacity(page, '.detail')).toBeLessThan(0.15)
  // Both go to the left.
  expect((await shift(page, '.list')).x).toBeLessThan(0)
  expect((await shift(page, '.detail')).x).toBeGreaterThan(0)
  await see(page, 'page-change', [['transition-delay: 100ms', 'transition-delay: 0ms']])
  await move(page, { at: 70 })
  expect(await opacity(page, '.list')).toBeGreaterThan(0.4)
  expect(await opacity(page, '.detail')).toBeGreaterThan(0.4)
})

test('loading: the same hop, each a little later', async ({ page }) => {
  const hop = (nth: number) => shift(page, '.dot', nth).then(({ y }) => y)
  await see(page, 'loading')
  await move(page, { at: 200 })
  const first = await hop(0)
  expect(first).toBeLessThan(-1)
  await move(page, { at: 320 })
  expect(await hop(1)).toBeCloseTo(first, 1)
  await move(page, { at: 440 })
  expect(await hop(2)).toBeCloseTo(first, 1)
  // From 60% on it rests.
  for (const at of [540, 700, 890]) {
    await move(page, { at })
    expect(await hop(0), `${at}ms`).toBeCloseTo(0, 1)
  }
  await move(page, { at: 225 })
  expect(await style(page, '.ring', 'rotate')).toBe('90deg')
  await see(page, 'loading', [
    ['animation-delay: 120ms', 'animation-delay: 0ms'],
    ['animation-delay: 240ms', 'animation-delay: 0ms'],
    ['animation-timing-function: linear', 'animation-timing-function: ease'],
  ])
  await move(page, { at: 200 })
  expect([await hop(1), await hop(2)]).toEqual([await hop(0), await hop(0)])
  // Slow at the start of every round, and fast in its middle.
  const angle = async (at: number) => {
    await move(page, { at })
    return parseFloat(await style(page, '.ring', 'rotate'))
  }
  expect((await angle(300)) - (await angle(200))).toBeGreaterThan(2 * (await angle(50)))
})

test('skeleton: a strip as wide as the line passes over it', async ({ page }) => {
  await see(page, 'skeleton')
  const strip = () =>
    bench(page)
      .locator('.line')
      .first()
      .evaluate((line) => {
        const { translate, width } = getComputedStyle(line, '::after')
        return { translate, same: width === getComputedStyle(line).width }
      })
  await move(page, { at: 0 })
  expect(await strip()).toEqual({ translate: '-100%', same: true })
  await move(page, { at: 700 })
  expect(parseFloat((await strip()).translate)).toBeCloseTo(0, 0)
  await move(page, { at: 1399 })
  expect(parseFloat((await strip()).translate)).toBeGreaterThan(99)
  expect(await style(page, '.line', 'overflow')).toBe('hidden')
  // The lines stay where less motion is asked for.
  expect((await see(page, 'skeleton', [], true)).moves).toEqual([])
  expect((await box(page, '.line')).height).toBe(16)
})

test('scroll: the bar is as far as the reader', async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports('animation-timeline: scroll()'))
  test.skip(!supported, 'This browser has no scroll timelines.')
  const { length } = await see(page, 'scroll')
  expect(length).toBe(0)
  const across = async () => parseFloat(await style(page, '.bar', 'scale'))
  // The page gets longer when its pictures arrive, so the distance is asked for each time.
  const at = async (share: number) => {
    await bench(page)
      .locator('html')
      .evaluate((html, share) => {
        html.scrollTo(0, (html.scrollHeight - html.clientHeight) * share)
      }, share)
    return across()
  }
  expect(await across()).toBe(0)
  for (const share of [0.5, 1, 0]) {
    await expect.poll(() => at(share)).toBeCloseTo(share, 1)
  }
  // With the timeline of time it has none, and is at its end at once.
  await see(page, 'scroll', [['animation-timeline: scroll()', 'animation-timeline: auto']])
  await expect.poll(across).toBe(1)
})

test('where less motion is asked for, nothing changes its place, size or angle', async ({
  page,
}) => {
  for (const { id } of motionExamples) {
    const { length, scroll } = await see(page, id, [], true)
    if (id === 'scroll') {
      // Only the bar is left, and it moves no more than the reader does.
      expect(scroll.most).toBeGreaterThan(0)
      continue
    }
    const seen = new Set<string>()
    for (const share of [0, 0.5, 1]) {
      const { moves } = await move(page, { at: length * share })
      const places = moves.map(({ path, pseudo, name, values }) => [
        path,
        pseudo,
        name,
        values.filter(([property]) => /translate|scale|rotate|transform/.test(property!)),
      ])
      seen.add(JSON.stringify(places))
    }
    expect(seen.size, id).toBe(1)
  }
})
