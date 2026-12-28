import { expect, test, type Page } from '@playwright/test'
import { bench, install, see, start } from './bench'
import { pixels } from './lesson'

// The Stacking view works out from the rules of CSS what is a stacking context. Here the browser is
// asked every time: something with z-index: -1 goes behind the background of the element around the
// target, unless the target is a context and keeps it. (Not behind the target itself: a context that is
// inline paints its own background later.)

test.beforeEach(async ({ page }) => {
  await start(page)
  await install(page)
})

const html = `<div id="around"><div id="target"><i id="probe"></i>text</div></div>`
const base = `body{margin:0} #around{height:150px;background:#eee} #target{width:100px;height:100px;padding-left:30px;background:#ccc}
  #probe{position:absolute;z-index:-1;width:20px;height:20px;margin-left:-25px;background:red}`

/** Whether the browser itself keeps the probe in the target. */
const really = (page: Page) =>
  bench(page)
    .locator('#target')
    .evaluate((target) => {
      const probe = target.querySelector('#probe')!
      const { x, y } = probe.getBoundingClientRect()
      const order = document.elementsFromPoint(x + 5, y + 8)
      return order.indexOf(probe) < order.indexOf(target.parentElement!)
    })

const contexts = [
  'position:relative;z-index:0',
  'position:absolute;z-index:3',
  'position:fixed',
  'position:sticky;top:0',
  'opacity:0.99',
  'transform:translateX(0)',
  'translate:1px',
  'rotate:0deg',
  'scale:1',
  'perspective:100px',
  'transform-style:preserve-3d',
  'filter:blur(0)',
  'backdrop-filter:blur(1px)',
  'clip-path:inset(0)',
  'mask-image:linear-gradient(#000,#000)',
  'mix-blend-mode:multiply',
  'isolation:isolate',
  'contain:layout',
  'contain:paint',
  'contain:strict',
  'contain:content',
  'content-visibility:auto',
  'will-change:opacity',
  'will-change:transform',
  'offset-path:path("M100 100H200")',
  // Browsers have changed their minds about these. The view says what the one in use does.
  'container-type:size',
  'container-type:inline-size',
  'view-transition-name:one',
  'will-change:z-index',
  'will-change:top',
  // These look as if they would.
  'position:relative',
  'position:static;z-index:5',
  'z-index:5',
  'opacity:1',
  'transform:none',
  'overflow:hidden',
  'overflow:auto',
  'display:flex',
  'float:left',
  'contain:size',
  'contain:style',
  'will-change:scroll-position',
  'display:inline;opacity:0.5',
  'display:inline;transform:translateX(5px)',
  'display:inline;contain:paint',
  'display:inline;will-change:transform',
]
test('says for every declaration what the browser does with it', async ({ page }) => {
  for (const css of contexts) {
    const { nodes } = await see(page, 'stacking', { html, base, css: `#target{${css}}` })
    const found = nodes.find(({ path }) => path === '0.0')
    expect.soft(Boolean(found?.why.length), css).toBe(await really(page))
  }
})

test('items of a flex or grid container need no position', async ({ page }) => {
  for (const [display, item] of [
    ['flex', 'flex'],
    ['inline-grid', 'grid'],
  ]) {
    const css = `#around{display:${display}} #target{z-index:1}`
    const { nodes } = await see(page, 'stacking', { html, base, css })
    expect(nodes.find(({ path }) => path === '0.0')?.why).toEqual([`${item} item with z-index: 1`])
    expect(await really(page)).toBe(true)
  }
})

test('an animation that sets opacity or transform makes one', async ({ page }) => {
  for (const change of ['opacity:1', 'transform:none', 'color:red']) {
    const css = `@keyframes a{to{${change}}} #target{animation:a 100s infinite}`
    const { nodes } = await see(page, 'stacking', { html, base, css })
    const found = nodes.find(({ path }) => path === '0.0')
    expect.soft(Boolean(found?.why.length), change).toBe(await really(page))
  }
})

const two = `<div id="a"><div id="target">target</div></div><div id="b">b</div>`
const over = `body{margin:0} #a,#b,#target{width:100px;height:100px} #b{position:absolute;left:20px;top:20px;background:#ccc}`

test('z-index: 999 stays behind when the context around it is lower', async ({ page }) => {
  const css = `#a{position:relative;z-index:1} #target{position:relative;z-index:999} #b{z-index:2}`
  const { nodes, own, rival } = await see(page, 'stacking', { html: two, base: over, css })
  expect(nodes.map(({ path, z, inside }) => [path, z, inside])).toEqual([
    [null, null, null],
    ['0', 1, 0],
    ['0.0', 999, 1],
    ['1', 2, 0],
  ])
  expect(own).toBe(2)
  expect(rival).toEqual({ path: '1', front: true, common: 0, mine: 1, theirs: 3, agrees: true })

  const free = `#target{position:relative;z-index:999} #b{z-index:2}`
  const after = await see(page, 'stacking', { html: two, base: over, css: free })
  expect(after.rival).toMatchObject({ path: '1', front: false, common: 0, agrees: true })
})

test('the order of the page decides between equals, and order can change it', async ({ page }) => {
  const markup = `<div id="row"><div id="target"></div><div id="b"></div></div>`
  const css = `body{margin:0} #row{display:flex} #target,#b{width:80px;height:80px;z-index:1}
    #target{background:#f00} #b{margin-left:-40px;background:#00f}`
  const first = await see(page, 'stacking', { html: markup, css })
  expect(first.nodes.map(({ path }) => path)).toEqual([null, '0.0', '0.1'])
  expect(first.rival).toMatchObject({ path: '0.1', front: true, agrees: true })
  const turned = `${css} #target{order:1;margin-left:-40px} #b{margin:0}`
  const after = await see(page, 'stacking', { html: markup, css: turned })
  expect(after.nodes.map(({ path }) => path)).toEqual([null, '0.1', '0.0'])
  // Safari puts the boxes elsewhere, but paints them in the order of the HTML. Then the view says that
  // the rules lead to something else.
  const [row] = await pixels(page, { x: 60, y: 20, width: 1, height: 1 })
  const front = row![0] === '0,0,255'
  expect(after.rival).toMatchObject({ path: '0.1', front, agrees: !front })
})

test('negative, plain and positive are painted in this order', async ({ page }) => {
  const markup = `<p id="plain"></p><p id="target"></p><p id="low"></p><p id="none"></p>`
  const css = `p{position:absolute;inset:0 auto auto 0;margin:0;width:50px;height:50px}
    #plain{position:static} #target{z-index:1} #low{z-index:-1}`
  const { nodes } = await see(page, 'stacking', { html: markup, css })
  expect(nodes.map(({ path }) => path)).toEqual([null, '2', '3', '1'])
  const behind = await see(page, 'stacking', { html: markup, css, target: '#low' })
  expect(behind.rival).toMatchObject({ front: true, agrees: true })
  const plain = await see(page, 'stacking', { html: markup, css, target: '#plain' })
  // Drawn with the page around it, so what is positioned lies over it.
  expect(plain.own).toBe(0)
  expect(plain.rival).toMatchObject({ path: '1', front: true, mine: null, agrees: true })
})

test('finds what lies on top although it ignores the pointer', async ({ page }) => {
  const css = `#b{pointer-events:none}`
  const { rival } = await see(page, 'stacking', { html: two, base: over, css })
  expect(rival).toMatchObject({ path: '1', front: true })
  const now = bench(page).locator('#b')
  await expect(now).toHaveCSS('pointer-events', 'none')
})

test('the top layer lies over every z-index', async ({ page }) => {
  const markup = `<div id="b"></div><div id="target" popover>open</div>`
  const css = `#b{position:fixed;inset:0;z-index:2147483647}`
  await see(page, 'stacking', { html: markup, css })
  await bench(page)
    .locator('#target')
    .evaluate((one: HTMLElement) => one.showPopover())
  const { nodes, rival } = await see(page, 'stacking', { html: markup, css })
  expect(nodes.at(-1)).toMatchObject({ path: '1', top: true, inside: 0 })
  expect(nodes.at(-1)!.why[0]).toBe('top layer')
  expect(rival).toMatchObject({ path: '0', front: false, agrees: true })
})
