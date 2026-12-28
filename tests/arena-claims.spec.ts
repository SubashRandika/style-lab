import { expect, test, type Page } from '@playwright/test'
import { comparisons, pageOf } from '../src/content/comparisons'
import { differingBoxes } from '../src/engines/compare/boxes'
import { bench, resize, show, start } from './bench'

// Each comparison explains why its two sides differ. These tests ask the browser whether that is so.

const find = (id: string) => comparisons.find((one) => one.id === id)!

async function side(page: Page, id: string, which: 'a' | 'b') {
  const comparison = find(id)
  return show(page, {
    html: comparison.html,
    base: pageOf(comparison),
    css: comparison[which].css,
    target: comparison.start,
    all: true,
  })
}
const box = (page: Page, selector: string, index = 0) =>
  bench(page)
    .locator(selector)
    .nth(index)
    .evaluate((element) => {
      const { x, y, width, height, right, bottom } = element.getBoundingClientRect()
      return { x, y, width, height, right, bottom }
    })
const style = (page: Page, selector: string, property: string, index = 0) =>
  bench(page)
    .locator(selector)
    .nth(index)
    .evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)
/** How many elements differ between the two sides. */
async function differing(page: Page, id: string, width: number) {
  await resize(page, width)
  return differingBoxes(await side(page, id, 'a'), await side(page, id, 'b')).length
}

test.beforeEach(({ page }) => start(page))

test('every comparison differs in a preview, and is complete in both', async ({ page }) => {
  // At rest these two only differ in how they look or move.
  const still = ['contain-or-cover', 'transition-or-animation']
  for (const { id } of comparisons) {
    const count = await differing(page, id, 410)
    expect(count > 0, id).toBe(!still.includes(id))
  }
})

test('Flexbox or Grid: only the cards of a last row that is not full differ', async ({ page }) => {
  const id = 'flexbox-or-grid'
  await resize(page, 410)
  await side(page, id, 'a')
  const [first, last, list] = [
    await box(page, '.card'),
    await box(page, '.card', 4),
    await box(page, '.list'),
  ]
  expect(last.width).toBeCloseTo(list.width, 0)
  expect(last.width).toBeGreaterThan(first.width)
  await side(page, id, 'b')
  expect((await box(page, '.card', 4)).width).toBeCloseTo((await box(page, '.card')).width, 0)
  // Five in a row, and one in a row.
  expect(await differing(page, id, 800)).toBe(0)
  expect(await differing(page, id, 240)).toBe(0)
})

test('A card with Flexbox or Grid: the long name moves the price in one of them', async ({
  page,
}) => {
  const id = 'card-with-flexbox-or-grid'
  await resize(page, 410)
  await side(page, id, 'a')
  const short = await box(page, '.card')
  expect((await box(page, '.price')).y).toBeCloseTo((await box(page, '.name')).y, 0)
  expect((await box(page, '.price', 1)).y).toBeGreaterThanOrEqual(
    (await box(page, '.name', 1)).bottom,
  )
  await side(page, id, 'b')
  expect(await box(page, '.card')).toEqual(short)
  const [name, price] = [await box(page, '.name', 1), await box(page, '.price', 1)]
  expect(price.y).toBeCloseTo(name.y, 0)
  expect(price.x).toBeGreaterThanOrEqual(name.right)
  // On more than one line.
  expect(name.height).toBeGreaterThan((await box(page, '.name')).height * 1.5)
})

test('Media or container query: which cards lie depends on what is asked', async ({ page }) => {
  const id = 'media-or-container-query'
  const lying = async (width: number, which: 'a' | 'b') => {
    await resize(page, width)
    await side(page, id, which)
    return [await style(page, '.card', 'display'), await style(page, '.card', 'display', 1)]
  }
  expect(await lying(379, 'a')).toEqual(['block', 'block'])
  expect(await lying(380, 'a')).toEqual(['flex', 'flex'])
  expect(await lying(320, 'b')).toEqual(['block', 'block'])
  expect(await lying(480, 'b')).toEqual(['flex', 'block'])
  expect(await lying(700, 'b')).toEqual(['flex', 'flex'])
  expect((await box(page, '.side')).width).toBeGreaterThanOrEqual(200)
})

test('Breakpoints or clamp(): equal at 480px and 800px, and not between them', async ({ page }) => {
  const id = 'breakpoints-or-clamp'
  const sizes = async (width: number) => {
    await resize(page, width)
    const found = []
    for (const which of ['a', 'b'] as const) {
      await side(page, id, which)
      found.push(Number.parseFloat(await style(page, '.title', 'font-size')))
    }
    return found
  }
  expect(await sizes(300)).toEqual([24, 24])
  expect(await sizes(480)).toEqual([32, 32])
  expect(await sizes(640)).toEqual([32, 40])
  expect(await sizes(800)).toEqual([48, 48])
  expect(await sizes(1000)).toEqual([48, 48])
})

test('auto-fit or auto-fill: only empty columns make a difference', async ({ page }) => {
  const id = 'auto-fit-or-auto-fill'
  await resize(page, 410)
  await side(page, id, 'a')
  const list = await box(page, '.shelf')
  expect((await box(page, '.book', 1)).right).toBeCloseTo(list.right, 0)
  await side(page, id, 'b')
  const last = await box(page, '.book', 1)
  expect(list.right - last.right).toBeGreaterThan(80)
  expect(last.width).toBeGreaterThanOrEqual(80)
  // Two columns fit, and both have an item.
  expect(await differing(page, id, 240)).toBe(0)
})

test('contain or cover: the same square, with empty bands in one of them', async ({ page }) => {
  await resize(page, 410)
  /** Colours at the top, in the middle and at the left edge of the picture. */
  const colours = async (which: 'a' | 'b') => {
    await side(page, 'contain-or-cover', which)
    const photo = bench(page).locator('.photo')
    const { width, height } = await box(page, '.photo')
    expect(width).toBeCloseTo(height, 0)
    await photo.evaluate((image: HTMLImageElement) => image.decode())
    const url = `data:image/png;base64,${(await photo.screenshot()).toString('base64')}`
    return page.evaluate(async (source) => {
      const image = new Image()
      image.src = source
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const at = (x: number, y: number) =>
        [...context.getImageData(image.width * x, image.height * y, 1, 1).data].slice(0, 3)
      return { top: at(0.5, 0.08), bottom: at(0.5, 0.92), left: at(0.03, 0.5) }
    }, url)
  }
  const near = (one: number[], other: number[]) =>
    one.every((value, index) => Math.abs(value - other[index]!) < 12)
  const [background, picture] = [
    [0x1c, 0x24, 0x30],
    [0xe3, 0xe9, 0xe4],
  ]
  const contain = await colours('a')
  expect(near(contain.top, background!) && near(contain.bottom, background!)).toBe(true)
  expect(near(contain.left, picture!)).toBe(true)
  const cover = await colours('b')
  for (const colour of Object.values(cover)) expect(near(colour, background!)).toBe(false)
})

test('content-box or border-box: one field is 36px wider than the form', async ({ page }) => {
  await side(page, 'content-box-or-border-box', 'a')
  const form = await box(page, '.form')
  expect((await box(page, '.field')).width).toBeCloseTo(form.width + 36, 0)
  await side(page, 'content-box-or-border-box', 'b')
  expect((await box(page, '.field')).width).toBeCloseTo(form.width, 0)
})

test('relative or absolute: one badge keeps its line, the other gives it up', async ({ page }) => {
  const id = 'relative-or-absolute'
  await side(page, id, 'a')
  const [card, name, badge] = [
    await box(page, '.card'),
    await box(page, '.name'),
    await box(page, '.badge'),
  ]
  // 12px to the left of its place inside a padding of 16px.
  expect(badge.x).toBeCloseTo(card.x + 16 - 12, 0)
  // 12px down, so the name starts above its lower edge but below the line it keeps.
  expect(name.y).toBeGreaterThanOrEqual(card.y + 16 + badge.height - 1)
  await side(page, id, 'b')
  const other = await box(page, '.badge')
  expect(other.right).toBeCloseTo(card.right - 12, 0)
  expect(other.y).toBeCloseTo(card.y + 12, 0)
  expect((await box(page, '.name')).y).toBeCloseTo(card.y + 16, 0)
})

test('fixed or sticky: different at the start, equal after the introduction', async ({ page }) => {
  const id = 'fixed-or-sticky'
  const places = async (scroll: number) => {
    const found = []
    for (const which of ['a', 'b'] as const) {
      await side(page, id, which)
      await bench(page)
        .locator('html')
        .evaluate((root, top) => root.scrollTo(0, top), scroll)
      found.push((await box(page, '.bar')).y)
    }
    return found
  }
  const [fixed, sticky] = await places(0)
  expect(fixed).toBe(0)
  await side(page, id, 'b')
  await bench(page)
    .locator('html')
    .evaluate((root) => root.scrollTo(0, 0))
  expect(sticky).toBeCloseTo((await box(page, '.intro')).bottom, 0)
  await side(page, id, 'a')
  await bench(page)
    .locator('html')
    .evaluate((root) => root.scrollTo(0, 0))
  expect((await box(page, '.list')).y).toBeCloseTo((await box(page, '.intro')).bottom, 0)
  expect(await places(200)).toEqual([0, 0])
})

test('margin or gap: only the margin leaves space after the last row', async ({ page }) => {
  const id = 'margin-or-gap'
  for (const width of [320, 410, 600]) {
    await resize(page, width)
    await side(page, id, 'a')
    const below = async () =>
      (await box(page, '.tags')).bottom - (await box(page, '.tag', 7)).bottom
    expect(await below()).toBeCloseTo(8, 0)
    await side(page, id, 'b')
    expect(await below()).toBeCloseTo(0, 0)
  }
})

test('transition or animation: the same at rest and at the end', async ({ page }) => {
  const id = 'transition-or-animation'
  const toast = bench(page).locator('.toast')
  const running = () =>
    toast.evaluate((element) => element.getAnimations().map((one) => one.constructor.name))
  const ends = []
  for (const which of ['a', 'b'] as const) {
    await side(page, id, which)
    // Changing the code can itself start a transition.
    await expect.poll(running).toEqual([])
    const rest = await box(page, '.toast')
    const read = () => style(page, '.toast', 'opacity')
    expect(await read()).toBe('0')
    const flip = (on: boolean) =>
      toast.evaluate((element, next) => {
        const input = element.parentElement!.querySelector<HTMLInputElement>('.switch')!
        input.checked = next
        return element.getAnimations().map((one) => one.constructor.name)
      }, on)
    const kind = which === 'a' ? 'CSSTransition' : 'CSSAnimation'
    expect(new Set(await flip(true))).toEqual(new Set([kind]))
    await expect.poll(running).toEqual([])
    expect(await read()).toBe('1')
    ends.push([rest, await box(page, '.toast')])
    // Back again: one moves, the other is gone at once.
    const back = await flip(false)
    expect(back.length > 0).toBe(which === 'a')
    if (which === 'b') expect(await read()).toBe('0')
    await expect.poll(running).toEqual([])
  }
  expect(ends[0]).toEqual(ends[1])
})

test('physical or logical: only the note read from the right differs', async ({ page }) => {
  const id = 'physical-or-logical'
  await resize(page, 410)
  const a = await side(page, id, 'a')
  const line = (which: 'left' | 'right', index: number) =>
    style(page, '.note', `border-${which}-width`, index)
  expect([await line('left', 0), await line('left', 1)]).toEqual(['6px', '6px'])
  const b = await side(page, id, 'b')
  expect([await line('left', 0), await line('right', 1), await line('left', 1)]).toEqual([
    '6px',
    '6px',
    '0px',
  ])
  expect(differingBoxes(a, b).map(({ element }) => element.path)).toEqual(['1'])
})

test('em or rem: one button grows with the text around it', async ({ page }) => {
  const heights = async (which: 'a' | 'b') => {
    await side(page, 'em-or-rem', which)
    return [(await box(page, '.button')).height, (await box(page, '.button', 1)).height] as const
  }
  const [normal, large] = await heights('a')
  expect(large / normal).toBeCloseTo(1.5, 1)
  const [first, second] = await heights('b')
  expect(first).toBeCloseTo(normal, 0)
  expect(second).toBeCloseTo(first, 0)
})

test('fr or %: the percentages stick out by the gap', async ({ page }) => {
  const id = 'fr-or-percent'
  for (const width of [410, 800]) {
    await resize(page, width)
    await side(page, id, 'a')
    const out = async () => (await box(page, '.content')).right - (await box(page, '.page')).right
    expect(await out()).toBeCloseTo(0, 0)
    await side(page, id, 'b')
    expect(await out()).toBeCloseTo(16, 0)
  }
})
