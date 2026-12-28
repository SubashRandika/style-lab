import { expect, test } from '@playwright/test'
import { bench, install, see, start } from './bench'

test.beforeEach(async ({ page }) => {
  await start(page)
  await install(page)
})

const html = `<div id="target"><div id="wide"><b id="deep">x</b></div><div id="fine">y</div></div>`
const base = `body{margin:0} #target{width:200px;height:100px;border:5px solid} #wide{width:300px;height:30px}
  #deep{display:block;width:100%} #fine{height:20px;width:50px}`

test('names what sticks out, and not what is inside of that', async ({ page }) => {
  const seen = await see(page, 'overflow', { html, base })
  expect(seen).toMatchObject({
    x: 'visible',
    cuts: [false, false],
    box: { x: 5, y: 5, width: 200, height: 100 },
    out: [{ path: '0.0', by: [0, 100, 0, 0] }],
    room: [0, 0, 0, 0],
    cut: null,
  })
  // One that sticks out even further is listed as well.
  const css = `#deep{width:350px}`
  const more = await see(page, 'overflow', { html, base, css })
  expect(more.out.map(({ path, by }) => [path, by[1]])).toEqual([
    ['0.0', 100],
    ['0.0.0', 150],
  ])
})

test('says how far it can scroll to each side', async ({ page }) => {
  const css = `#target{overflow:auto;scrollbar-width:none}`
  await see(page, 'overflow', { html, base, css })
  await bench(page)
    .locator('#target')
    .evaluate((one) => one.scrollTo(30, 0))
  const seen = await see(page, 'overflow', { html, base, css })
  expect(seen.room).toEqual([0, 70, 0, 30])
  expect(seen.cuts).toEqual([true, true])
  const rtl = await see(page, 'overflow', { html, base, css: `${css} #target{direction:rtl}` })
  await bench(page)
    .locator('#target')
    .evaluate((one) => one.scrollTo(-20, 0))
  const after = await see(page, 'overflow', { html, base, css: `${css} #target{direction:rtl}` })
  expect(rtl.room[1] + rtl.room[3]).toBe(100)
  expect(after.room).toEqual([0, 20, 0, 80])
})

test('hidden cuts off, and nobody can scroll to it', async ({ page }) => {
  const css = `#target{overflow:hidden}`
  const wide = await see(page, 'overflow', { html, base, css, selected: '0.0' })
  expect(wide.cut).toEqual({ path: '0', by: [0, 100, 0, 0], scrolls: false })
  const scroll = await see(page, 'overflow', {
    html,
    base,
    css: `#target{overflow:auto}`,
    selected: '0.0',
  })
  expect(scroll.cut).toMatchObject({ path: '0', scrolls: true })
})

test('clip works for one direction', async ({ page }) => {
  const css = `#target{overflow-x:clip} #wide{height:150px}`
  const seen = await see(page, 'overflow', { html, base, css })
  expect(seen).toMatchObject({ x: 'clip', y: 'visible', cuts: [true, false] })
  const wide = await see(page, 'overflow', { html, base, css, selected: '0.0' })
  expect(wide.cut!.by).toEqual([0, 100, 0, 0])
})

test('an absolute element escapes a box that it is not positioned against', async ({ page }) => {
  const css = `#target{overflow:hidden} #wide{position:absolute;left:0;top:0}`
  const free = await see(page, 'overflow', { html, base, css, selected: '0.0' })
  expect(free.cut).toBeNull()
  const target = await see(page, 'overflow', { html, base, css })
  expect(target.out).toEqual([])
  const held = await see(page, 'overflow', {
    html,
    base,
    css: `${css} #target{position:relative}`,
    selected: '0.0',
  })
  expect(held.cut!.by).toEqual([0, 100, 0, 0])
})

test('long text sticks out without an element of its own', async ({ page }) => {
  const markup = `<div id="target">Donaudampfschifffahrtsgesellschaftskapitaen</div>`
  const seen = await see(page, 'overflow', { html: markup, base, css: `#target{width:60px}` })
  expect(seen.out).toEqual([])
  expect(seen.text).toBe(true)
  expect(seen.size.width).toBeGreaterThan(100)
})
