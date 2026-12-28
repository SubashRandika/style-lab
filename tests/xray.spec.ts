import { expect, test, type Page } from '@playwright/test'
import { bench, show, start } from './bench'

// The X-Ray in the preview frame, checked against boxes the browser lays out itself.

const near = (actual: number, expected: number, what: string) =>
  expect(Math.abs(actual - expected), `${what}: ${actual} and ${expected}`).toBeLessThan(0.1)

/**
 * Reads the layers from the page without using computed sizes: a box around the target ends at its
 * margins, one stretched over it covers the padding, and one that fills it covers the content.
 */
const probe = (page: Page) =>
  bench(page)
    .locator('#target')
    .evaluate((target) => {
      const rect = (element: Element) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        return { x, y, width, height }
      }
      const fill = document.createElement('div')
      fill.style.cssText = 'all:initial;display:block;width:100%;height:100%'
      const stretch = document.createElement('div')
      stretch.style.cssText = 'all:initial;position:absolute;inset:0'
      const outer = rect(target.parentElement!)
      const border = rect(target)
      target.append(stretch)
      const padding = rect(stretch)
      target.replaceChildren(fill)
      return { outer, border, padding, content: rect(fill) }
    })

const cases: [string, string][] = [
  ['content-box', 'width: 200px; height: 90px; padding: 10px 20px 30px 40px; border: 3px solid'],
  [
    'border-box',
    'box-sizing: border-box; width: 200px; height: 90px; padding: 10px 20px; border: 5px solid',
  ],
  ['fractions', 'width: 33.3%; height: 71.4px; padding: 3.3%; margin: 1.7% 0; border: 1px solid'],
  ['margins', 'width: 100px; height: 40px; margin: 11px 0 22px 33px'],
  ['auto margins', 'width: 100px; height: 40px; margin: 0 auto'],
  ['negative margins', 'width: 100px; height: 40px; margin: -10px 0 -15px -20px'],
  ['a scrollbar', 'width: 200px; height: 90px; padding: 10px; border: 2px solid; overflow: scroll'],
  [
    'a scrollbar on the left',
    'direction: rtl; width: 200px; height: 90px; padding: 5px 10px 15px 20px; overflow-y: scroll',
  ],
  ['padding larger than the width', 'box-sizing: border-box; width: 20px; padding: 30px'],
  [
    'logical sides in vertical text',
    'writing-mode: vertical-rl; width: 90px; height: 90px; padding-inline: 5px 15px; margin-block: 8px 0; border-inline-start: 4px solid',
  ],
]
for (const [name, css] of cases)
  test(`the X-Ray measures ${name} as the browser draws it`, async ({ page }) => {
    await start(page)
    const { target } = await show(page, {
      html: `<div id="around"><div id="target"></div></div>`,
      css: `body { margin: 0; padding: 25px } #around { display: flow-root; width: 500px } #target { position: relative; ${css} }`,
      xray: 'box',
    })
    const { rect, margin, border, padding, content, undrawable } = target!
    expect(undrawable).toBeNull()
    const real = await probe(page)
    for (const side of ['x', 'y', 'width', 'height'] as const) {
      near(rect[side], real.border[side], `box ${side}`)
      near(content[side], real.content[side], `content ${side}`)
    }
    near(rect.y - margin[0], real.outer.y, 'margin above')
    near(rect.x - margin[3], real.outer.x, 'margin on the left')
    near(rect.y + rect.height + margin[2], real.outer.y + real.outer.height, 'margin below')
    if (name === 'auto margins') expect(margin).toEqual([0, 200, 0, 200])
    // A scrollbar on the left sits between the border and the padding.
    if (name !== 'a scrollbar on the left')
      near(rect.x + border[3], real.padding.x, 'border on the left')
    near(rect.y + border[0], real.padding.y, 'border above')
    near(content.y - rect.y - border[0], padding[0], 'padding above')
  })

const hidden: [string, string, string | null][] = [
  ['no box', 'display: none', 'none'],
  ['a box in two columns', 'columns: 2; height: 40px', null],
  ['a turned box', 'rotate: 3deg', 'turned'],
  ['a scaled box', 'transform: scale(1.2)', 'turned'],
  ['a zoomed box', 'zoom: 1.5', 'turned'],
  ['a box that is only moved', 'transform: translate(20px, 10px); translate: 5px', null],
  ['a table cell', 'display: table-cell', 'table'],
]
for (const [name, css, reason] of hidden)
  test(`${name} ${reason ? 'is not drawn as layers' : 'can be drawn'}`, async ({ page }) => {
    await start(page)
    const html = '<div><p id="target">Some words that need a line</p></div>'
    const { target } = await show(page, { html, css: `#target { ${css} }`, xray: 'box' })
    expect(target!.undrawable).toBe(reason)
  })

test('text split over lines and boxes inside a turned one are not drawn as layers', async ({
  page,
}) => {
  await start(page)
  const inline = '<div><span id="target">Some words that need two lines</span></div>'
  const split = await show(page, { html: inline, css: 'div { width: 90px }', xray: 'box' })
  expect(split.target!.undrawable).toBe('split')
  const turned = await show(page, { html: inline, css: 'div { rotate: 90deg }', xray: 'box' })
  expect(turned.target!.undrawable).toBe('turned')
})

test('margins above and below inline text count only when they take effect', async ({ page }) => {
  await start(page)
  const css = '#target { margin: 20px }'
  const text = await show(page, { html: '<span id="target">x</span>', css, xray: 'box' })
  expect(text.target!.margin).toEqual([0, 20, 0, 20])
  const image = await show(page, {
    html: '<svg id="target" width="9" height="9"></svg>',
    css,
    xray: 'box',
  })
  expect(image.target!.margin).toEqual([20, 20, 20, 20])
})

/** The colours along a row of pixels in the frame, which is at the top left of the window. */
async function row(page: Page, y: number, points: number[]) {
  // Some screens draw several pixels for each one in CSS.
  const scale = await page.evaluate(() => devicePixelRatio)
  const image = (await page.screenshot()).toString('base64')
  const blank = await page.context().newPage()
  const colours = await blank.evaluate(
    async ([source, y, points, scale]) => {
      const picture = new Image()
      picture.src = `data:image/png;base64,${source}`
      await picture.decode()
      const canvas = document.createElement('canvas')
      canvas.width = picture.width
      canvas.height = picture.height
      const context = canvas.getContext('2d')!
      context.drawImage(picture, 0, 0)
      return points.map((x) =>
        [...context.getImageData(x * scale, y * scale, 1, 1).data.slice(0, 3)].join(),
      )
    },
    [image, y, points, scale] as const,
  )
  await blank.close()
  return colours
}
const hex = (colour: string) => [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16)).join()

const EDGES = [0, 50, 60, 80]
const DRAWN = ['#9a450a', '#6e5600', '#2c6620', '#1d5fa8'].map(hex)
// At x: margin 0, border 50, padding 60, content 80.
const box = `body { margin: 0; height: 2000px; background: #fff }
  #target { margin: 40px 0 0 50px; width: 200px; height: 120px; padding: 20px; border: 10px solid #fff }`
const html = '<p id="target"></p>'
const styles: [string, string][] = [
  ['ordinary styles', ''],
  ['an element above everything', '#target { position: relative; z-index: 2147483647 }'],
  ['a see-through element', '#target { opacity: 0.99 }'],
  ['a see-through page', 'html { opacity: 0.99 }'],
  ['rules that hide every div', 'div, html > div, div[popover] { display: none !important }'],
  [
    'rules that move every div',
    'div, div[popover] { transform: scale(0) !important; inset: 90% !important; opacity: 0 !important }',
  ],
]
for (const [name, extra] of styles)
  test(`every edge is drawn where it was measured, with ${name}`, async ({ page }) => {
    await start(page)
    const css = box + extra
    await show(page, { html, css })
    const before = await row(page, 85, EDGES)
    for (const colour of DRAWN) expect(before).not.toContain(colour)
    await show(page, { html, css, xray: 'box' })
    expect(await row(page, 85, EDGES)).toEqual(DRAWN)
  })

test('the X-Ray stays in place when the page scrolls', async ({ page }) => {
  await start(page)
  await show(page, { html, css: box, xray: 'box' })
  await bench(page)
    .locator('html')
    .evaluate(() => scrollTo(0, 30))
  const { target } = await show(page, { html, css: box, xray: 'box' })
  expect(target!.rect.y).toBe(10)
  // The top edge of the content was at 70 and is now at 40.
  expect(await row(page, 40, [100])).toEqual([hex('#1d5fa8')])
})

test('what is inside a closed part of the page has no box', async ({ page }) => {
  await start(page)
  const details = (open: string) =>
    `<details ${open}><summary>more</summary><p id="target">text</p></details>`
  const closed = await show(page, { html: details(''), xray: 'box' })
  expect(closed.target!.undrawable).toBe('none')
  const shown = await show(page, { html: details('open'), xray: 'box' })
  expect(shown.target!.undrawable).toBeNull()
})
