import { expect, test } from '@playwright/test'
import { bench, motion, move, show, start } from './bench'

// The frame alone: whether it holds, moves and plays what the browser made of the CSS.

const css = (selector: string, name: string) => (page: Parameters<typeof bench>[0]) =>
  bench(page)
    .locator(selector)
    .evaluate((one, name) => getComputedStyle(one).getPropertyValue(name), name)

const animated = {
  html: '<div id="target"></div><i id="late"></i>',
  css: `#target { height: 20px; background: tomato; animation: slide 400ms linear both; }
    #late { display: block; height: 4px; animation: slide 200ms linear 300ms; }
    @keyframes slide { from { translate: 0px; opacity: 0; } to { translate: 100px; opacity: 1; } }`,
  motion: { by: 'load', on: '' },
} as const

const ticked = {
  html: '<input type="checkbox" id="box"><div id="target"></div>',
  css: `#target { width: 100px; height: 20px; transition: width 400ms linear, opacity 100ms linear 100ms; }
    #box:checked ~ #target { width: 200px; opacity: 0; }`,
  motion: { by: 'check', on: '#box' },
} as const

test('an animation waits at its start, and can be put at any moment', async ({ page }) => {
  await start(page)
  await show(page, animated)
  await page.waitForTimeout(150)
  expect(await motion(page)).toMatchObject({ playing: false, at: 0, length: 500 })
  expect(await css('#target', 'opacity')(page)).toBe('0')
  const { moves } = await move(page, { at: 100 })
  expect(await css('#target', 'translate')(page)).toBe('25px')
  expect(moves[0]).toMatchObject({
    kind: 'animation',
    name: 'slide',
    duration: 400,
    rounds: 1,
    progress: 0.25,
    values: [
      ['opacity', '0.25'],
      ['translate', '25px'],
    ],
  })
  // The other one has not started yet, and is then in its middle.
  expect(moves[1]).toMatchObject({ delay: 300, end: 500, progress: null })
  expect((await move(page, { at: 400 })).moves[1]!.progress).toBe(0.5)
  expect(await css('#late', 'translate')(page)).toBe('50px')
})

test('a transition starts from the change, and can go back from its end', async ({ page }) => {
  await start(page)
  await show(page, ticked)
  expect(await css('#target', 'width')(page)).toBe('100px')
  expect(await motion(page)).toMatchObject({ length: 400 })
  await move(page, { at: 400 })
  expect(await css('#target', 'width')(page)).toBe('200px')
  const { moves } = await move(page, { at: 150 })
  expect(await css('#target', 'width')(page)).toBe('137.5px')
  expect(Number(await css('#target', 'opacity')(page))).toBeCloseTo(0.5, 2)
  expect(moves.map(({ kind, name }) => `${kind} ${name}`).sort()).toEqual([
    'transition opacity',
    'transition width',
  ])
})

test('it plays to the end and stops, and plays again from the start', async ({ page }) => {
  await start(page)
  for (const content of [animated, ticked]) {
    await show(page, content)
    for (const round of [1, 2]) {
      await move(page, { playing: true })
      await expect
        .poll(async () => (await motion(page)).playing, { message: `round ${round}` })
        .toBe(false)
      const { at, length } = await motion(page)
      expect(at).toBe(length)
    }
  }
  expect(await css('#target', 'width')(page)).toBe('200px')
})

test('the speed changes how long it takes, and a pause keeps its place', async ({ page }) => {
  await start(page)
  await show(page, ticked)
  const from = Date.now()
  await move(page, { playing: true, speed: 0.1 })
  await page.waitForTimeout(300)
  const paused = await move(page, { speed: 0.1 })
  expect(paused.playing).toBe(false)
  // A tenth of the time that passed, which includes the way to the page and back.
  expect(paused.at).toBeGreaterThan(20)
  expect(paused.at).toBeLessThanOrEqual((Date.now() - from) / 10 + 1)
  const width = await css('#target', 'width')(page)
  expect(parseFloat(width)).toBeCloseTo(100 + paused.at / 4, 0)
  await page.waitForTimeout(150)
  expect(await css('#target', 'width')(page)).toBe(width)
})

test('with a loop it starts again and again', async ({ page }) => {
  await start(page)
  await show(page, { ...ticked, css: ticked.css.replaceAll('400ms', '200ms') })
  await move(page, { playing: true, loop: true })
  await page.waitForTimeout(700)
  expect((await motion(page)).playing).toBe(true)
  await move(page, {})
})

test('a change of the CSS keeps the moment', async ({ page }) => {
  await start(page)
  await show(page, ticked)
  await move(page, { at: 100 })
  await show(page, {
    ...ticked,
    css: ticked.css.replace('width 400ms linear', 'width 200ms linear'),
  })
  expect(await motion(page)).toMatchObject({ at: 100, length: 200 })
  expect(await css('#target', 'width')(page)).toBe('150px')
})

test('the pointer can be stood in for, also around the element', async ({ page }) => {
  await start(page)
  await show(page, {
    html: '<div class="card"><b id="target">x</b></div>',
    css: `.card { opacity: 1; transition: opacity 100ms linear; }
      .card:is(:hover, [data-stylelab-hover]) { opacity: 0.5; }`,
    motion: { by: 'hover', on: '#target' },
  })
  const { moves } = await move(page, { at: 50 })
  expect(Number(await css('.card', 'opacity')(page))).toBeCloseTo(0.75, 2)
  expect(moves[0]!.rules).toEqual(['.card', '.card:is(:hover, [data-stylelab-hover])'])
  expect(Object.fromEntries(moves[0]!.lists)).toMatchObject({
    'transition-property': 'opacity',
    'transition-duration': '0.1s',
  })
})

test('one that never ends is shown for two rounds', async ({ page }) => {
  await start(page)
  await show(page, {
    ...animated,
    css: `#target { animation: spin 200ms 50ms infinite; } @keyframes spin { to { rotate: 1turn; } }`,
  })
  expect(await motion(page)).toMatchObject({ length: 450, moves: [{ rounds: null }] })
  expect((await move(page, { at: 300 })).moves[0]).toMatchObject({ round: 1, progress: 0.25 })
})

test('Play leaves alone what animation-play-state holds', async ({ page }) => {
  await start(page)
  await show(page, {
    ...animated,
    css: animated.css.replace('linear both', 'linear both paused'),
  })
  await move(page, { playing: true })
  await expect.poll(async () => (await motion(page)).playing).toBe(false)
  expect((await motion(page)).moves[0]).toMatchObject({ stopped: true, progress: 0 })
  await move(page, { at: 200 })
  expect(await css('#target', 'translate')(page)).toBe('50px')
})

test('what follows scrolling is left to scrolling', async ({ page }) => {
  await start(page)
  const answer = await show(page, {
    html: '<div id="target"></div><div style="height: 1400px"></div>',
    base: 'body { margin: 0 }',
    css: `#target { height: 100px; }
      @supports (animation-timeline: scroll()) {
        #target { animation: slide linear both; animation-timeline: scroll(); }
      }
      @keyframes slide { from { translate: 0px; } to { translate: 100px; } }`,
    motion: { by: 'load', on: '' },
  })
  expect(answer.height).toBe(400)
  const supported = await page.evaluate(() => CSS.supports('animation-timeline: scroll()'))
  const { moves, scroll, length } = await motion(page)
  expect(scroll).toEqual({ at: 0, most: 1100 })
  expect(length).toBe(0)
  expect(moves).toHaveLength(supported ? 1 : 0)
  if (!supported) return
  expect(moves[0]!.scrolls).toBe(true)
  await bench(page)
    .locator('html')
    .evaluate((html) => html.scrollTo(0, 550))
  await expect.poll(() => css('#target', 'translate')(page)).toBe('50px')
  await expect.poll(async () => (await motion(page)).moves[0]!.progress).toBeCloseTo(0.5, 2)
})

test('a page without movements says so, and a strange one breaks nothing', async ({ page }) => {
  await start(page)
  await show(page, { html: '<p id="target">x</p>', motion: { by: 'check', on: '#gone' } })
  expect(await motion(page)).toMatchObject({ length: 0, moves: [] })
  await move(page, { playing: true })
  await expect.poll(async () => (await motion(page)).playing).toBe(false)
  await show(page, {
    html: '<p id="target">x</p>',
    css: `html { animation: a 1s } body { animation: a 1s } #target::before { content: 'y'; animation: a 1s -500ms }
      @keyframes a { from { opacity: 0 } }`,
    motion: { by: 'hover', on: ')(' },
  })
  const { moves } = await move(page, { at: 100 })
  expect(moves.map(({ path, pseudo }) => path + pseudo)).toEqual(
    expect.arrayContaining(['', '0::before']),
  )
  const before = moves.find(({ pseudo }) => pseudo)!
  expect(before.progress).toBe(0.6)
  expect(before.rules).toEqual(['#target::before'])
})

test('a page without the Motion Studio is not held', async ({ page }) => {
  await start(page)
  await show(page, { ...animated, motion: undefined })
  await expect.poll(() => css('#target', 'opacity')(page)).toBe('1')
  await expect(motion(page)).rejects.toThrow()
})
