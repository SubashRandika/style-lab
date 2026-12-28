import { expect, test } from '@playwright/test'
import { bench, install, see, start } from './bench'

test.beforeEach(async ({ page }) => {
  await start(page)
  await install(page)
})

const html = `<section id="outer"><div id="inner"><p id="target">x</p></div></section>`
const base = `body{margin:0} #outer{margin:20px;border:5px solid;padding:10px;width:300px;height:200px}
  #inner{height:100px;border:2px solid} #target{margin:0;width:50px;height:20px}`

test('an absolute element counts from the padding box around it', async ({ page }) => {
  const css = `#outer{position:relative} #target{position:absolute;right:15px;top:30px;margin:4px}`
  const seen = await see(page, 'position', { html, base, css })
  expect(seen).toMatchObject({
    kind: 'absolute',
    block: { x: 25, y: 25, width: 320, height: 220 },
    owner: { path: '0', why: 'position: relative', to: 'element', agrees: true },
    offsets: [30, 15, 162, 247],
    // Below the padding of the one and the border of the other.
    home: { x: 41, y: 41, width: 50, height: 20 },
  })
  // Nothing stays behind.
  expect(await bench(page).locator('#target').getAttribute('style')).toBeNull()
})

test('without a positioned element it is the first screen, which scrolls away', async ({
  page,
}) => {
  const tall = `${base} body{height:2000px}`
  const css = `#target{position:absolute;left:10px;top:20px}`
  const first = await see(page, 'position', { html, base: tall, css })
  expect(first.owner).toMatchObject({ path: null, to: 'page', agrees: true })
  await bench(page)
    .locator('html')
    .evaluate((root) => root.scrollTo(0, 150))
  const later = await see(page, 'position', { html, base: tall, css })
  expect(later.block!.y).toBe(-150)
  expect(later.offsets![0]).toBe(20)
  expect(later.owner.agrees).toBe(true)
})

test('what makes a box one that fixed and absolute elements count from', async ({ page }) => {
  for (const cause of [
    'transform:translateX(0)',
    'translate:0px',
    'perspective:1px',
    'filter:blur(0)',
    'backdrop-filter:blur(1px)',
    'will-change:transform',
    'will-change:filter',
    'will-change:opacity',
    'contain:layout',
    'contain:paint',
    'contain:size',
    'container-type:inline-size',
    'content-visibility:auto',
    'transform-style:preserve-3d',
    'opacity:0.5',
    'isolation:isolate',
    'position:relative',
    'display:grid;position:relative',
  ])
    for (const kind of ['fixed', 'absolute']) {
      const css = `#outer{${cause}} #target{position:${kind};left:7px;top:7px}`
      const { owner, block } = await see(page, 'position', { html, base, css })
      // Measured, so this says what the browser does, whatever we think of it.
      const isOuter = block!.x === 25
      expect.soft(owner.path, `${kind} in ${cause}`).toBe(isOuter ? '0' : null)
      expect.soft(owner.agrees, `${kind} in ${cause}`).toBe(true)
    }
})

test('a fixed element stays where the window is', async ({ page }) => {
  const css = `#target{position:fixed;right:0;bottom:0}`
  const seen = await see(page, 'position', { html, base, css })
  expect(seen.owner).toMatchObject({ path: null, to: 'window', agrees: true })
  expect(seen.block).toMatchObject({ x: 0, y: 0 })
  expect(seen.offsets![1]).toBe(0)
  expect(seen.offsets![2]).toBe(0)
})

test('it counts from the content that scrolls, not from the edge of the scroller', async ({
  page,
}) => {
  const css = `#outer{position:relative;overflow:auto} #inner{height:900px} #target{position:absolute;top:50px;left:0}`
  await see(page, 'position', { html, base, css })
  await bench(page)
    .locator('#outer')
    .evaluate((one) => one.scrollTo(0, 40))
  const seen = await see(page, 'position', { html, base, css })
  expect(seen.block!.y).toBe(-15)
  expect(seen.offsets![0]).toBe(50)
  expect(seen.owner.agrees).toBe(true)
  expect(
    await bench(page)
      .locator('#outer')
      .evaluate((one) => one.scrollTop),
  ).toBe(40)
})

test('relative moves away from its own place, and nothing else notices', async ({ page }) => {
  const css = `#target{position:relative;left:30px;top:10px}`
  const seen = await see(page, 'position', { html, base, css })
  expect(seen.rect).toEqual({ x: 67, y: 47, width: 50, height: 20 })
  expect(seen.home).toEqual({ x: 37, y: 37, width: 50, height: 20 })
  expect(seen.offsets).toBeNull()
  expect(seen.owner).toMatchObject({ path: '0.0', to: 'flow' })
})

test('sticky says what has to scroll and how far it can travel', async ({ page }) => {
  const markup = `<div id="outer"><div id="inner"><p id="target">x</p></div><p>more</p></div>`
  const css = `#outer{overflow:auto} #inner{height:120px;border:0} #outer>p{height:600px} #target{position:sticky;top:0}`
  const before = await see(page, 'position', { html: markup, base, css })
  expect(before.sticky).toEqual({
    to: '0',
    sides: ['top'],
    scrolls: true,
    travel: { x: before.block!.width - 50, y: 100 },
  })
  await bench(page)
    .locator('#outer')
    .evaluate((one) => one.scrollTo(0, 60))
  const after = await see(page, 'position', { html: markup, base, css })
  // Browsers count from inside the padding of what scrolls.
  expect(after.rect.y).toBe(35)
  expect(after.rect.y - after.home!.y).toBe(60)
  // Without a side it never sticks, and inside something that does not scroll it cannot.
  const none = await see(page, 'position', { html: markup, base, css: `${css} #target{top:auto}` })
  expect(none.sticky!.sides).toEqual([])
  const still = await see(page, 'position', {
    html: markup,
    base,
    css: `${css} #inner{overflow:hidden}`,
  })
  expect(still.sticky).toMatchObject({ to: '0.0', scrolls: false })
})

test('a static element fills its place in the block around it', async ({ page }) => {
  const seen = await see(page, 'position', { html, base })
  expect(seen).toMatchObject({ kind: 'static', home: null, offsets: null, sticky: null })
  expect(seen.owner).toMatchObject({ path: '0.0', to: 'flow' })
  expect(seen.block).toMatchObject({ x: 37, y: 37, width: 296, height: 100 })
})
