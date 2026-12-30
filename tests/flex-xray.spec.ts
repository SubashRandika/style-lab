import { expect, test, type Page } from '@playwright/test'
import { besides, changeIn, leftOver, sizeOf } from '../src/engines/diagnostics/flex'
import type { Flex, Way } from '../src/engines/preview/messages'
import { bench, drawn, openDrawings, show, start } from './bench'

// The Flexbox X-Ray, checked against results worked out by hand from the rules of CSS, never
// against the way the preview measures them.

test.beforeEach(({ page }) => start(page))

const page100 = 'body { margin: 0; padding: 20px }'
/** A container with 500px inside, and one element for each list of declarations. */
const look = (page: Page, container: string, items: string[], extra = '') =>
  show(page, {
    html: `<div id="target">${items.map((_, index) => `<i class="i${index}"></i>`).join('')}</div>`,
    css: `${page100}
      #target { display: flex; width: 500px; padding: 10px; ${container} }
      i { height: 40px }
      ${items.map((css, index) => `.i${index} { ${css} }`).join(' ')} ${extra}`,
    xray: 'items',
  }).then((measurement) => measurement.flex!)

const summary = (flex: Flex) =>
  flex.lines.map((line) => ({
    room: line.room,
    start: line.items.map(({ base }) => base),
    change: line.items.map((item) => changeIn(flex, item)),
    held: line.items.map(({ held }) => held),
    left: leftOver(flex, line),
  }))
const closeTo = (numbers: number[]) => numbers.map((number) => expect.closeTo(number, 1))

const sharing: [string, string, string[], ReturnType<typeof summary>[number]][] = [
  [
    'growing',
    'gap: 10px',
    ['width: 100px; flex-grow: 1', 'width: 50px; flex-grow: 3', 'width: 50px'],
    { room: 280, start: [100, 50, 50], change: [70, 210, 0], held: [null, null, null], left: 0 },
  ],
  [
    'factors below 1, which leave some space',
    '',
    ['width: 100px; flex-grow: 0.25', 'width: 100px; flex-grow: 0.25'],
    { room: 300, start: [100, 100], change: [75, 75], held: [null, null], left: 150 },
  ],
  [
    'shrinking, where larger items give up more',
    '',
    ['width: 300px', 'width: 300px', 'width: 100px'],
    {
      room: -200,
      start: [300, 300, 100],
      change: [-85.71, -85.71, -28.57],
      held: [null, null, null],
      left: 0,
    },
  ],
  [
    'an item that reaches its min-width',
    '',
    ['width: 300px; min-width: 280px', 'width: 300px', 'width: 100px'],
    {
      room: -200,
      start: [300, 300, 100],
      change: [-20, -135, -45],
      held: ['min', null, null],
      left: 0,
    },
  ],
  [
    'an item that may not shrink',
    '',
    ['width: 400px; flex-shrink: 0', 'width: 200px'],
    { room: -100, start: [400, 200], change: [0, -100], held: [null, null], left: 0 },
  ],
  [
    'items that stick out',
    '',
    ['width: 400px; flex-shrink: 0', 'width: 200px; flex-shrink: 0'],
    { room: -100, start: [400, 200], change: [0, 0], held: [null, null], left: -100 },
  ],
  [
    'an item that reaches its max-width',
    '',
    ['width: 100px; flex-grow: 1; max-width: 150px', 'width: 100px; flex-grow: 1'],
    { room: 300, start: [100, 100], change: [50, 250], held: ['max', null], left: 0 },
  ],
  [
    'a width above the max-width',
    '',
    ['width: 300px; max-width: 200px', 'width: 100px; flex-grow: 1'],
    { room: 200, start: [200, 100], change: [0, 200], held: ['max', null], left: 0 },
  ],
  [
    'flex: 1, which starts from nothing',
    '',
    ['flex: 1; min-width: 300px', 'flex: 1'],
    { room: 500, start: [0, 0], change: [300, 200], held: ['min', null], left: 0 },
  ],
  [
    'padding and border inside the items',
    '',
    ['width: 100px; padding: 0 10px; border: 5px solid; flex: 1 1 auto', 'flex: 1 1 100px'],
    { room: 270, start: [130, 100], change: [135, 135], held: [null, null], left: 0 },
  ],
  [
    'an auto margin, which takes everything first',
    'gap: 10px',
    ['width: 100px; margin-right: 5px', 'width: 100px; margin-left: auto'],
    { room: 285, start: [100, 100], change: [0, 0], held: [null, null], left: 0 },
  ],
  [
    'an auto margin that a growing item leaves nothing for',
    '',
    ['width: 100px; flex-grow: 1', 'width: 100px; margin-left: auto'],
    { room: 300, start: [100, 100], change: [300, 0], held: [null, null], left: 0 },
  ],
  [
    'a gap in percent',
    'gap: 10%',
    ['width: 100px', 'width: 100px'],
    { room: 250, start: [100, 100], change: [0, 0], held: [null, null], left: 250 },
  ],
  [
    'a column',
    'flex-direction: column; height: 300px; row-gap: 20px',
    ['height: 40px; flex-grow: 1', 'height: 40px'],
    { room: 200, start: [40, 40], change: [200, 0], held: [null, null], left: 0 },
  ],
  [
    'items in another order',
    '',
    ['width: 100px; order: 2; flex-grow: 1', 'width: 50px'],
    { room: 350, start: [50, 100], change: [0, 350], held: [null, null], left: 0 },
  ],
]
for (const [name, container, items, expected] of sharing)
  test(`it measures ${name}`, async ({ page }) => {
    const [line, ...more] = summary(await look(page, container, items))
    expect(more).toEqual([])
    expect(line).toEqual({
      room: expect.closeTo(expected.room!, 1),
      start: closeTo(expected.start),
      change: closeTo(expected.change),
      held: expected.held,
      left: expect.closeTo(expected.left!, 1),
    })
  })

test('a long word stops an item from shrinking', async ({ page }) => {
  const html = '<div id="target"><b>Waterproofingrepairservice</b><b>two short words</b></div>'
  const css = `${page100} #target { display: flex; width: 150px } b { flex: 1 1 200px }`
  const { flex } = await show(page, { html, css, xray: 'items' })
  expect(flex!.lines[0]!.items.map(({ held }) => held)[0]).toBe('min')
  const free = await show(page, { html, css: `${css} b { min-width: 0 }`, xray: 'items' })
  expect(free.flex!.lines[0]!.items.map(({ held }) => held)).toEqual([null, null])
})

const directions: [string, Way, Way][] = [
  ['', 'right', 'down'],
  ['flex-direction: row-reverse', 'left', 'down'],
  ['direction: rtl', 'left', 'down'],
  ['direction: rtl; flex-direction: row-reverse', 'right', 'down'],
  ['flex-direction: column', 'down', 'right'],
  ['flex-direction: column-reverse', 'up', 'right'],
  ['direction: rtl; flex-direction: column', 'down', 'left'],
  ['flex-wrap: wrap-reverse', 'right', 'up'],
  ['writing-mode: vertical-rl', 'down', 'left'],
  ['writing-mode: vertical-lr; flex-direction: column', 'right', 'down'],
  ['writing-mode: vertical-rl; flex-direction: column', 'left', 'down'],
  ['writing-mode: vertical-rl; direction: rtl', 'up', 'left'],
]
for (const [css, main, cross] of directions)
  test(`the arrows follow the items: ${css || 'row'}`, async ({ page }) => {
    // Six items of 40px need two lines in 150px, so both axes show which way they run.
    const flex = await look(
      page,
      `width: 150px; height: 150px; flex-wrap: wrap; ${css}`,
      Array(6).fill('width: 40px'),
    )
    expect([flex.main, flex.cross]).toEqual([main, cross])
    const [first, second] = await Promise.all(
      [0, 1].map((index) =>
        bench(page)
          .locator(`.i${index}`)
          .evaluate((item) => item.getBoundingClientRect().toJSON() as DOMRect),
      ),
    )
    const last = await bench(page)
      .locator('.i5')
      .evaluate((item) => item.getBoundingClientRect().toJSON() as DOMRect)
    const goes = (way: Way, from: DOMRect, to: DOMRect) =>
      ({ right: to.x - from.x, left: from.x - to.x, down: to.y - from.y, up: from.y - to.y })[way]
    expect(goes(main, first!, second!)).toBeGreaterThan(0)
    expect(goes(cross, first!, last)).toBeGreaterThan(0)
    expect(flex.lines.map(({ items }) => items.length)).toEqual([3, 3])
  })

const across: [string, [number, number][]][] = [
  // From the top of the content, which is 30px down the page. Both lines hold items of 40px.
  [
    '',
    [
      [0, 150],
      [150, 150],
    ],
  ],
  [
    'align-content: flex-start',
    [
      [0, 40],
      [40, 40],
    ],
  ],
  [
    'align-content: center; row-gap: 20px',
    [
      [100, 40],
      [160, 40],
    ],
  ],
  [
    'align-content: space-between',
    [
      [0, 40],
      [260, 40],
    ],
  ],
  [
    'align-items: center',
    [
      [0, 150],
      [150, 150],
    ],
  ],
]
for (const [css, lines] of across)
  test(`it finds where wrapped lines are: ${css || 'stretch'}`, async ({ page }) => {
    const items = Array(4).fill('width: 200px')
    const flex = await look(page, `height: 300px; flex-wrap: wrap; ${css}`, items)
    expect(flex.lines.map((line) => line.across)).toEqual(
      lines.map(([start, size]) => ({
        start: expect.closeTo(start + 30, 1),
        size: expect.closeTo(size, 1),
      })),
    )
  })

test('it measures the space beside each item in its line', async ({ page }) => {
  const items = ['', 'align-self: center', 'align-self: flex-end', 'margin: auto 0 auto']
  const flex = await look(page, 'height: 100px; align-items: flex-start', items)
  const line = flex.lines[0]!
  const sides = line.items.map((item) => besides(flex, item, line.across!))
  expect(sides).toEqual([
    [0, 60],
    [30, 30],
    [60, 0],
    [30, 30],
  ])
  const back = await look(page, 'height: 100px; flex-wrap: wrap-reverse', [
    'align-self: flex-start',
  ])
  expect(besides(back, back.lines[0]!.items[0]!, back.lines[0]!.across!)).toEqual([0, 60])
})

test('lines on a baseline have no measured edges, but only when there can be several', async ({
  page,
}) => {
  const one = await look(page, 'align-items: baseline', ['width: 10px'])
  expect(one.lines[0]!.across).not.toBeNull()
  const several = await look(page, 'align-items: baseline; flex-wrap: wrap', ['width: 10px'])
  expect(several.lines[0]!.across).toBeNull()
})

test('only real items count', async ({ page }) => {
  const html = `<div id="target"><b>a</b><span style="display: contents"><b>b</b><b>c</b></span>
    <b style="position: absolute">d</b><b style="display: none">e</b></div>`
  const css = '#target { display: flex }'
  const { flex } = await show(page, { html, css, xray: 'items' })
  expect(flex!.lines[0]!.items.map(({ path }) => path)).toEqual(['0.0', '0.1.0', '0.1.1'])
  expect(flex!.loose).toBe(false)

  const text = await show(page, { html: html.replace('<b>a</b>', 'a'), css, xray: 'items' })
  expect([text.flex!.loose, text.flex!.lines[0]!.room]).toEqual([true, null])
  const extra = `${css} #target::before { content: "x" }`
  const before = await show(page, { html, css: extra, xray: 'items' })
  expect(before.flex!.loose).toBe(true)
})

test('it shows the container of a selected item, and says when there is none', async ({ page }) => {
  const html = '<div><p id="target">a</p><p>b</p></div>'
  const css = 'div { display: flex } #target { flex-grow: 1 }'
  const item = await show(page, { html, css, xray: 'items', around: true })
  expect([item.container, item.itemOf]).toEqual(['0', '0'])
  expect(item.around).toEqual(item.flex)
  const hidden = await show(page, { html, css })
  expect([hidden.container, hidden.flex, hidden.around]).toEqual(['0', null, null])
  const block = await show(page, { html, css: '', xray: 'items', around: true })
  expect([block.container, block.itemOf, block.flex, block.around]).toEqual([
    null,
    null,
    null,
    null,
  ])
  const turned = await show(page, { html, css: `${css} div { rotate: 3deg }`, xray: 'items' })
  expect([turned.container, turned.flex]).toEqual(['0', null])
})

test('measuring leaves nothing behind', async ({ page }) => {
  const html = `<div id="target">${'<p style="color: red">Some words</p>'.repeat(12)}</div>`
  const css = `body { margin: 0 } p { flex: 1 0 150px; transition: all 50ms; margin: 0 }
    #target { display: flex; flex-wrap: wrap; width: 200px; height: 120px; overflow: auto }`
  await show(page, { html, css })
  const state = () =>
    bench(page)
      .locator('#target')
      .evaluate((target) => ({
        html: target.innerHTML,
        moving: document.getAnimations().length,
        top: target.scrollTop,
        height: target.scrollHeight,
      }))
  await bench(page)
    .locator('#target')
    .evaluate((target) => (target.scrollTop = target.scrollHeight))
  const before = await state()
  expect(before.top).toBeGreaterThan(50)
  await show(page, { html, css, xray: 'items', around: true })
  expect(await state()).toEqual(before)
})

test('measuring a scrolled page does not start itself again', async ({ page }) => {
  const html = `<div id="target">${'<p>Some words</p>'.repeat(30)}</div>`
  const css = '#target { display: flex; flex-wrap: wrap } p { flex: 1 0 60%; height: 50px }'
  await show(page, { html, css })
  await bench(page)
    .locator('html')
    .evaluate(() => scrollTo(0, 9999))
  await show(page, { html, css, xray: 'items' })
  // The overlay is drawn anew for every measurement, and nothing else in the page changes.
  const again = await bench(page)
    .locator('html')
    .evaluate(async () => {
      let events = 0
      const at = scrollY
      addEventListener('scroll', () => events++, true)
      await new Promise((done) => setTimeout(done, 300))
      return { events, moved: scrollY - at }
    })
  expect(again.moved).toBe(0)
  expect(again.events).toBeLessThan(2)
})

test('every part adds up to the size of the container, whatever the styles', async ({ page }) => {
  const containers = [
    '',
    'gap: 7px',
    'flex-wrap: wrap; gap: 5px',
    'flex-direction: column; height: 260px',
  ]
  const sets = [
    ['flex: 1', 'flex: 2 1 30%', 'width: 33.3%; margin: 3px'],
    ['width: 180px; flex-grow: 0.3', 'width: 190px', 'width: 200px; margin-left: auto'],
    ['width: 400px; min-width: 50%', 'width: 7em', 'flex: 1 3 80px; padding: 9px'],
  ]
  for (const container of containers)
    for (const items of sets) {
      const flex = await look(page, container, items)
      const level = flex.main === 'right'
      const [first, last] = level ? [3, 1] : [0, 2]
      for (const line of flex.lines) {
        const used = line.items.reduce(
          (sum, item) => sum + sizeOf(flex, item) + item.margin[first]! + item.margin[last]!,
          flex.gap! * (line.items.length - 1),
        )
        const all = flex.content[level ? 'width' : 'height']
        expect(used + leftOver(flex, line)!, `${container} ${items}`).toBeCloseTo(all, 0)
      }
    }
})

const MEASURE = 'rgb(10, 86, 173)'
/** The measured lines: where each one is, which way it runs, and the colour of its number. */
const measuredLines = (page: Page) =>
  bench(page)
    .locator('html')
    .evaluate((html, colour) => {
      const root = [...html.children].find((one) => one.shadowRoot)!.shadowRoot!
      return [...root.querySelectorAll<HTMLElement>('[data-line]')].map((line) => {
        const { x, y, width, height } = line.getBoundingClientRect()
        const style = getComputedStyle(line)
        const level = style.borderLeftWidth !== '0px'
        const ends = level
          ? [style.borderLeftStyle, style.borderLeftColor, style.borderRightColor]
          : [style.borderTopStyle, style.borderTopColor, style.borderBottomColor]
        const number = line.nextElementSibling as HTMLElement | null
        return {
          part: line.closest('[data-part]')!.getAttribute('data-part'),
          level,
          size: Math.round((level ? width : height) * 10) / 10,
          at: Math.round((level ? x : y) * 10) / 10,
          solid: ends.join() === ['solid', colour, colour].join(),
          number: number && [number.textContent, getComputedStyle(number).color],
        }
      })
    }, MEASURE)

test('gaps and free space are measured lines, in the direction they were measured', async ({
  page,
}) => {
  await openDrawings(page)
  await start(page)
  await look(page, 'gap: 40px', ['width: 100px', 'width: 100px'])
  // 30px into the page, then one item. What is left over follows the second one.
  expect(await measuredLines(page)).toEqual([
    { part: 'gap', level: true, size: 40, at: 130, solid: true, number: ['40', MEASURE] },
    { part: 'free', level: true, size: 260, at: 270, solid: true, number: ['free 260', MEASURE] },
  ])
  // The patterns still say which space is which.
  const pieces = await drawn(bench(page))
  expect(pieces.filter(({ part }) => part === 'gap').map(({ rect }) => rect)).toContainEqual([
    130, 30, 40, 40,
  ])

  await look(page, 'flex-direction: column; gap: 40px', ['', ''])
  const [gap] = await measuredLines(page)
  expect(gap).toMatchObject({ part: 'gap', level: false, size: 40, at: 70, solid: true })

  // Too little room for a number, but the line still shows how far it is.
  await look(page, 'gap: 12px', ['width: 100px', 'width: 100px'])
  expect((await measuredLines(page))[0]).toMatchObject({ size: 12, solid: true, number: null })
})
