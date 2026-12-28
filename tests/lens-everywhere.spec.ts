import { expect, test, type Page } from '@playwright/test'
import { baseOf, components } from '../src/content/components'
import { isCertain, judge } from '../src/engines/css/cascade'
import type { CascadeList, Lens, Seen } from '../src/engines/preview/messages'
import { bench, drawn, install, look, openDrawings, show, start } from './bench'

// The views on every element of real pages, and drawings that stay where the elements are.

/** Asks one view about every element of every component. */
async function sweep<V extends Lens>(
  page: Page,
  view: V,
  focuses: (string | undefined)[],
  check: (seen: Extract<Seen, { view: V }>, where: string) => void,
) {
  test.setTimeout(180_000)
  await start(page)
  await install(page)
  for (const { id, html, css, wide, start: target } of components) {
    const content = { html, css, base: baseOf({ wide }), target }
    const { elements } = await show(page, content)
    for (const { path, tag, className } of elements)
      for (const focus of focuses) {
        const { lens, selected } = await look(page, view, { ...content, selected: path, focus })
        // Closed parts have no place on the page, and the app says so.
        if (selected!.undrawable === 'none' && view !== 'cascade') continue
        check(lens, `${id}: ${tag}.${className} ${focus ?? ''}`)
      }
  }
}

/** Whether the view can say where the value comes from. */
const isExplained = (layers: string[][]) => (list: CascadeList) => {
  const { now, plain, from, moves } = list
  const same = (a: string[] | null | undefined) => a?.join('\n') === now.join('\n')
  const [first] = judge(list.entries, layers)
  return moves || (first ? isCertain(first, now) : (from && same(from.now)) || same(plain))
}

test('the cascade explains every value in every component', async ({ page }) => {
  await sweep(page, 'cascade', ['color', 'display'], ({ lists, layers }, where) =>
    expect.soft(lists.every(isExplained(layers)), where).toBe(true),
  )
})
test('the cascade explains shorthands in every component', async ({ page }) => {
  await sweep(page, 'cascade', ['padding', 'font-size'], ({ lists, layers }, where) =>
    expect.soft(lists.every(isExplained(layers)), where).toBe(true),
  )
})
test('the reason for what is in front leads to what the browser paints', async ({ page }) => {
  await sweep(page, 'stacking', [undefined], ({ rival }, where) =>
    expect.soft(rival?.agrees, where).not.toBe(false),
  )
})
test('the box that something is positioned against belongs to the element named', async ({
  page,
}) => {
  await sweep(page, 'position', [undefined], ({ kind, owner }, where) => {
    if (kind === 'absolute' || kind === 'fixed') expect.soft(owner.agrees, where).toBe(true)
  })
})
test('nothing in a component is cut off without a way to reach it', async ({ page }) => {
  // Counted, so that a view that finds nothing at all is noticed.
  let found = 0
  await sweep(page, 'overflow', [undefined], ({ out }) => void (found += out.length))
  expect(found).toBeGreaterThan(0)
})
test('every condition in a component is listed', async ({ page }) => {
  const seen = new Map<string, number>()
  await sweep(page, 'responsive', [undefined], ({ conditions }, where) => {
    seen.set(where.split(':')[0]!, conditions.length)
  })
  for (const { id, css } of components) {
    const queries = new Set(css.match(/@(media|container)[^{]+/g))
    if (queries.size) expect.soft(seen.get(id), id).toBeGreaterThan(0)
  }
})

// ---- Drawings stay on their elements

const html = `<div id="around"><div id="target">target<i id="wide"></i></div><div id="b">b</div></div><p id="tall"></p>`
const css = `body { margin: 0 } #tall { height: 2000px; width: 1500px; margin: 0 }
  #around { container-type: inline-size; position: relative; z-index: 1; margin: 30px 10%; height: 260px; overflow: auto; border: 3px solid }
  #target { position: absolute; z-index: 2; left: 15%; top: 40px; width: 40%; height: 90px; border: 2px solid; background: #ddd }
  #wide { display: block; width: 140%; height: 20px }
  #b { position: absolute; z-index: 3; left: 25%; top: 90px; width: 50%; height: 400px }
  @media (min-width: 500px) { #b { left: 30% } }`

/** What each view draws, by hand: the part, and the element whose edge it follows. */
const edges: [Lens, string, string, string, inside: boolean][] = [
  ['position', 'the box around it', 'block', '#around', true],
  ['stacking', 'a context', 'contexts', '#b', false],
  ['overflow', 'its own box', 'edge', '#target', true],
  ['responsive', 'a container', 'containers', '#around', false],
]
const edgeOf = (page: Page, selector: string, inside: boolean) =>
  bench(page)
    .locator(selector)
    .evaluate((one, inside) => {
      const { x, y, width, height } = one.getBoundingClientRect()
      // What is inside a box that scrolls counts from its content, which moves.
      const [left, top] = [one.clientLeft - one.scrollLeft, one.clientTop - one.scrollTop]
      return inside ? [x + left, y + top, one.clientWidth, one.clientHeight] : [x, y, width, height]
    }, inside)

async function staysOn(page: Page, change: () => Promise<unknown>) {
  for (const [xray, name, part, selector, inside] of edges) {
    await show(page, { html, css, xray })
    await change()
    await expect(async () => {
      const edge = await edgeOf(page, selector, inside)
      const pieces = (await drawn(bench(page))).filter((one) => one.part === part)
      const near = pieces.some(({ rect }) =>
        rect.every((size, index) => Math.abs(size - edge[index]!) <= 1),
      )
      expect(near, `${xray}: ${name} ${JSON.stringify([edge, pieces])}`).toBe(true)
    }).toPass({ timeout: 5000 })
  }
}

test.describe('a drawing stays on its element', () => {
  test.beforeEach(async ({ page }) => {
    await openDrawings(page)
    await start(page)
    await install(page)
  })
  const scroll = (page: Page, selector: string) => {
    let far = 0
    return () => {
      far += 25
      return bench(page)
        .locator(selector)
        .evaluate((one, far) => one.scrollTo(far / 5, far), far)
    }
  }
  test('when the page scrolls', async ({ page }) => {
    await staysOn(page, scroll(page, 'html'))
  })
  test('when a box inside it scrolls', async ({ page }) => {
    await staysOn(page, scroll(page, '#around'))
  })
  test('when the preview gets another size', async ({ page }) => {
    let width = 600
    await staysOn(page, async () => {
      width -= 47
      await page.locator('#bench').evaluate((frame, to) => (frame.style.width = `${to}px`), width)
    })
  })
  test('when the page is zoomed by its own CSS', async ({ page }) => {
    for (const [xray, , part] of edges) {
      const { selected } = await show(page, { html, css: `${css} body { zoom: 1.5 }`, xray })
      expect(selected).toBeDefined()
      expect(
        (await drawn(bench(page))).some((one) => one.part === part),
        xray,
      ).toBe(true)
    }
  })
})
for (const deviceScaleFactor of [1.25, 2])
  test(`a drawing stays on its element at a zoom of ${deviceScaleFactor * 100}%`, async ({
    browser,
  }) => {
    // What a browser does when someone zooms: fewer and larger pixels.
    const context = await browser.newContext({
      deviceScaleFactor,
      viewport: { width: Math.round(1280 / deviceScaleFactor), height: 600 },
    })
    const page = await context.newPage()
    await openDrawings(page)
    await start(page)
    await install(page)
    await staysOn(page, () =>
      bench(page)
        .locator('html')
        .evaluate(() => scrollBy(3, 7)),
    )
    await context.close()
  })
