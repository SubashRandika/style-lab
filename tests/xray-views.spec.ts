import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { componentPath } from '../src/content/components/path'
import { comparisonPath } from '../src/content/comparisons/path'
import { examples } from '../src/content/examples'
import { examplePath } from '../src/content/examples/path'
import { drawn, openDrawings } from './bench'

// The CSS X-Ray as somebody uses it: every example does what its text says, and the views work in
// lessons, the Lab, the Studio and the Arena.

type Mode = 'explorer' | 'experimenter' | 'engineer'
const VIEWS = ['Position', 'Stacking', 'Cascade', 'Overflow', 'Responsive']

let errors: string[] = []
test.use({ viewport: { width: 1440, height: 1000 } })
test.beforeEach(({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // Playwright's own recording script, stopped by the pictures of the gallery that run none.
    if (message.text().includes("Blocked script execution in 'about:srcdoc'")) return
    if (message.type() === 'error') errors.push(message.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

async function open(page: Page, path: string, mode: Mode = 'explorer', more = {}) {
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode, code: { open: false, size: 35 }, ...more } }),
  )
  await page.goto(path)
  await expect(page.getByText('Size on screen').first()).toBeAttached({ timeout: 15_000 })
}
const example = (page: Page, id: string, mode?: Mode) => open(page, examplePath(id), mode)
const frame = (page: Page) => page.frameLocator('iframe').first()
/** What the X-Ray says. */
const xray = (page: Page) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: /^X-Ray/ }) })
    .last()
const list = (page: Page) => page.getByRole('button', { name: /Show$/ })
async function choose(page: Page, name: string) {
  await list(page).click()
  await page.getByRole('option', { name, exact: true }).click()
}
const select = (page: Page, selector: string) =>
  page
    .getByRole('button', { name: `Select ${selector}`, exact: true })
    .first()
    .click()
const property = (page: Page, name: string) =>
  page.locator('li > button[aria-expanded]').filter({ hasText: new RegExp(`^${name}(?!-)`) })
async function openProperty(page: Page, name: string) {
  const button = property(page, name).first()
  if ((await button.getAttribute('aria-expanded')) === 'false') await button.click()
}
async function setValue(page: Page, name: string, value: string) {
  await openProperty(page, name)
  const field = page.getByRole('textbox', { name: `${name}, exact value`, exact: true })
  await field.fill(value)
  await field.press('Enter')
}
async function setChoice(page: Page, name: string, value: string) {
  await openProperty(page, name)
  await page
    .getByRole('radiogroup', { name, exact: true })
    // The name is the value, followed by what it does.
    .getByRole('radio', { name: new RegExp(`^${value}(?![\\w-])`) })
    .check()
}
const rect = (page: Page, selector: string) =>
  frame(page)
    .locator(selector)
    .first()
    .evaluate((one) => {
      const { left, top, right, bottom, width } = one.getBoundingClientRect()
      return { left, top, right, bottom, width }
    })
/** The class of what the browser paints on top at a place in an element. */
const onTop = (page: Page, selector: string, [x, y]: [number, number]) =>
  frame(page)
    .locator(selector)
    .evaluate(
      (one, [x, y]) => {
        const { left, top } = one.getBoundingClientRect()
        return document.elementFromPoint(left + x!, top + y!)?.className
      },
      [x, y],
    )

// ---------------------------------------------------------------- every example

/** What each example says in its answer and its steps, done the way a beginner would do it. */
const claims: Record<string, (page: Page) => Promise<void>> = {
  'wider-than-its-width': async (page) => {
    expect((await rect(page, '.note')).width).toBe(354)
    await expect(xray(page)).toContainText('300')
    await setChoice(page, 'box-sizing', 'border-box')
    await expect.poll(async () => (await rect(page, '.note')).width).toBe(300)
    await expect(xray(page)).toContainText('246')
    await expect(property(page, 'padding')).toBeVisible()
  },
  'where-the-space-goes': async (page) => {
    const free = async () => {
      const [back, save, send] = await Promise.all(
        [1, 2, 3].map((nth) => rect(page, `.button:nth-child(${nth})`)),
      )
      return [save!.left - back!.right, send!.left - save!.right]
    }
    const [first, second] = await free()
    expect(first).toBeGreaterThan(12)
    expect(second).toBeCloseTo(first!, 0)
    await setChoice(page, 'justify-content', 'center')
    await expect.poll(free).toEqual([expect.closeTo(12, 1), expect.closeTo(12, 1)])
    await select(page, '.save')
    const back = (await rect(page, '.button')).width
    await setValue(page, 'flex-grow', '1')
    await expect(xray(page)).toContainText(/Still free: 0(\.0\d)?px/)
    // It alone takes the space.
    expect((await rect(page, '.save')).width).toBeGreaterThan(300)
    expect((await rect(page, '.button')).width).toBeCloseTo(back, 1)
  },
  'which-lines': async (page) => {
    await expect(xray(page).getByRole('row', { name: /^img\.large/ })).toContainText(
      /1 to 3\s*1 to 3/,
    )
    const implicit = xray(page).getByRole('row', { name: /Implicit/ })
    await expect(implicit).toHaveCount(3)
    expect((await drawn(frame(page))).filter(({ text }) => text.startsWith('auto')).length).toBe(3)
    await select(page, '.large')
    await expect(property(page, 'grid-column')).toBeVisible()
  },
  'sideways-scroll': async (page) => {
    await expect(xray(page)).toContainText('div.hours')
    await expect(xray(page)).toContainText(/whole page is [\d.]+px wider/)
    await setChoice(page, 'overflow', 'auto')
    await expect(xray(page)).toContainText(/scroll to it: [\d.]+px to the right/)
    await expect(xray(page)).not.toContainText('whole page')
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(xray(page)).toContainText('whole page')
    await select(page, '.hours')
    await expect(property(page, 'width')).toBeVisible()
  },
  'which-condition': async (page) => {
    const condition = (text: string) => xray(page).getByRole('listitem').filter({ hasText: text })
    await expect(condition('min-width: 480px')).toContainText('Applies')
    await expect(condition('min-width: 1600px')).toContainText('Does not apply')
    await expect(condition('min-width: 240px')).toContainText('Applies')
    await page.getByRole('switch', { name: 'Set width' }).press('Space')
    const width = page.getByRole('textbox', { name: /^Preview width/ })
    await width.fill('470')
    await width.press('Enter')
    await expect(condition('min-width: 480px')).toContainText('Does not apply')
    await expect(condition('min-width: 240px')).toContainText('Applies')
    await width.fill('360')
    await width.press('Enter')
    await expect(condition('min-width: 240px')).toContainText('Does not apply')
    const [name, price] = [await rect(page, '.name'), await rect(page, '.price')]
    expect(price.top).toBeGreaterThanOrEqual(name.bottom)
  },
  'badge-in-the-wrong-corner': async (page) => {
    await expect(xray(page)).toContainText('first screen of the page')
    expect((await rect(page, '.badge')).top).toBe(8)
    await select(page, '.card')
    await setChoice(page, 'position', 'relative')
    await select(page, '.badge')
    await expect(xray(page)).toContainText('counted from the box of article.card')
    const [badge, card] = [await rect(page, '.badge'), await rect(page, '.card')]
    // Inside the border of one pixel.
    expect(card.right - badge.right).toBeCloseTo(9, 0)
    expect(badge.top - card.top).toBeCloseTo(9, 0)
  },
  'sticky-does-not-stick': async (page) => {
    const scrolled = async () => {
      await frame(page)
        .locator('.list')
        .evaluate((one) => one.scrollTo(0, 60))
      return (await rect(page, '.letter')).top - (await rect(page, '.list')).top
    }
    await expect(xray(page)).toContainText(/top edge of section\.group/)
    await expect(xray(page)).toContainText('nothing to scroll')
    expect(await scrolled()).toBe(-60)
    await select(page, '.group')
    await setChoice(page, 'overflow', 'visible')
    await expect.poll(scrolled).toBe(0)
  },
  'z-index-still-behind': async (page) => {
    const inFront = () => onTop(page, '.menu', [90, 60])
    expect(await inFront()).toBe('banner')
    await expect(xray(page)).toContainText('div.banner is in front of div.menu')
    await setValue(page, 'z-index', '10')
    await expect(xray(page)).toContainText('z-index 10')
    expect(await inFront()).toBe('banner')
    await select(page, '.top')
    await setValue(page, 'z-index', '3')
    await expect.poll(inFront).not.toBe('banner')
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect.poll(inFront).toBe('banner')
    await setChoice(page, 'position', 'static')
    await expect.poll(inFront).not.toBe('banner')
    await page.getByRole('radio', { name: 'div.menu' }).check()
    await expect(xray(page)).toContainText('div.banner is behind div.menu')
  },
  'opacity-changes-the-order': async (page) => {
    const inFront = () => onTop(page, '.card', [20, 10])
    expect(await inFront()).toBe('card')
    await setValue(page, 'opacity', '1')
    await expect.poll(inFront).toBe('note')
    await expect(xray(page)).toContainText('p.note is in front of div.card')
    await setValue(page, 'opacity', '0.95')
    await expect.poll(inFront).toBe('card')
    await select(page, '.note')
    await setValue(page, 'z-index', '1')
    await expect.poll(inFront).toBe('note')
  },
  'colour-does-not-change': async (page) => {
    const colour = () =>
      frame(page)
        .locator('.button')
        .evaluate((one) => getComputedStyle(one).color)
    expect(await colour()).toBe('rgb(28, 36, 48)')
    const winner = xray(page).getByRole('listitem').first()
    await expect(winner).toContainText('.form .button')
    await expect(winner).toContainText('wins')
    const rule = page.getByRole('button', { name: /Rule to change$/ })
    await rule.click()
    await page.getByRole('option', { name: '.primary', exact: true }).click()
    await expect(xray(page).getByRole('listitem').nth(1)).toContainText('.primary')
    expect(await colour()).toBe('rgb(28, 36, 48)')
    await rule.click()
    await page.getByRole('option', { name: '.form .button', exact: true }).click()
    await openProperty(page, 'color')
    const field = page.getByRole('textbox', { name: /^color/ }).first()
    await field.fill('#ffffff')
    await field.press('Enter')
    await expect.poll(colour).toBe('rgb(255, 255, 255)')
    await expect(winner).toContainText('rgb(255, 255, 255)')
  },
}
test('every example is checked here', () => {
  expect(Object.keys(claims).sort()).toEqual(examples.map(({ id }) => id).sort())
})
for (const { id, title } of examples)
  test(`the answer is true and the steps work: ${title}`, async ({ page }) => {
    await openDrawings(page)
    await example(page, id)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await expect(xray(page)).toBeVisible()
    await claims[id]!(page)
  })

test('an example asks its question and says what to try before it gives the answer', async ({
  page,
}) => {
  await example(page, 'z-index-still-behind')
  const panel = page.getByRole('region', { name: 'Inspector' })
  await expect(panel.getByRole('heading', { level: 3 })).toHaveText([
    'Why is my z-index: 999 still behind?',
    'The answer',
    'X-Ray: Stacking',
    'Elements',
    'Selected element',
    'What you can change',
  ])
  const question = panel.locator('section').first()
  await expect(question.getByRole('listitem')).toHaveCount(3)
  await expect(question.getByRole('button', { name: 'Select .top' }).first()).toBeVisible()
  // The button is pressed to change something next, so that comes into view.
  await question.getByRole('button', { name: 'Select .top' }).first().click()
  await expect(property(page, 'z-index')).toBeInViewport()
})

test('what is measured has a solid line and what is worked out a dashed one', async ({ page }) => {
  await example(page, 'z-index-still-behind')
  const line = (text: string) =>
    xray(page)
      .getByText(text, { exact: true })
      .first()
      .evaluate((one) => getComputedStyle(one).borderTopStyle)
  await expect(xray(page)).toContainText('Measured by the browser')
  expect(await line('Measured by the browser')).toBe('solid')
  expect(await line('Worked out from the CSS')).toBe('dashed')
})

test('the gallery leads to every example, and can be searched', async ({ page }) => {
  await page.goto('/studios')
  await page.getByRole('link', { name: 'CSS X-Ray' }).click()
  await expect(page).toHaveURL('/studios/x-ray')
  const status = page.getByRole('main').getByRole('status')
  await expect(status).toHaveText(`${examples.length} examples`)
  await page.getByRole('searchbox', { name: 'Search examples' }).fill('stacking')
  await expect(status).toHaveText('2 examples')
  await page.getByRole('link', { name: 'Why is my z-index: 999 still behind?' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/999/)
  await page.getByRole('link', { name: 'All examples' }).click()
  await expect(page).toHaveURL(/\/studios\/x-ray/)
})

// ---------------------------------------------------------------- everywhere

const places: [string, string][] = [
  ['a lesson', '/learn/flexbox/justify-content'],
  ['the Property Lab', '/lab/gap'],
  ['the Studio', componentPath('pricing-table')],
  ['the Arena', comparisonPath('flexbox-or-grid')],
]
for (const [name, path] of places)
  test(`every view works in ${name}`, async ({ page }) => {
    await open(page, path, 'experimenter')
    await expect(list(page)).toBeHidden()
    await page.getByRole('switch', { name: 'X-Ray' }).press('Space')
    if (name === 'a lesson') await page.getByRole('tab', { name: 'X-Ray' }).click()
    for (const view of [...VIEWS, 'Box']) {
      await choose(page, view)
      const section = xray(page)
      if (view !== 'Box')
        await expect(section.getByRole('heading', { name: `X-Ray: ${view}` })).toBeVisible()
      if (VIEWS.includes(view)) {
        await expect(section).toContainText('Measured by the browser')
        await expect(section).not.toContainText('Looking at the page')
      }
    }
  })

test('a link can open a component in a view, without changing what somebody prefers', async ({
  page,
}) => {
  await open(page, `${componentPath('pricing-table')}?show=cascade`, 'experimenter')
  await expect(page.getByRole('heading', { name: 'X-Ray: Cascade' })).toBeVisible()
  await page.goto(componentPath('kanban-board'))
  await expect(page.getByText('Size on screen')).toBeAttached()
  await expect(page.getByRole('switch', { name: 'X-Ray' })).not.toBeChecked()
  await page.goto(`${componentPath('pricing-table')}?show=nonsense`)
  await expect(page.getByText('Size on screen')).toBeAttached()
  await expect(page.getByRole('switch', { name: 'X-Ray' })).not.toBeChecked()
})

test('parts of a drawing can be turned off, and stay off', async ({ page }) => {
  await openDrawings(page)
  await example(page, 'wider-than-its-width')
  const parts = async () => new Set((await drawn(frame(page))).map(({ part }) => part))
  await expect.poll(async () => (await parts()).has('padding')).toBe(true)
  const padding = xray(page).getByRole('switch', { name: 'Padding' })
  await padding.press('Space')
  await expect.poll(async () => (await parts()).has('padding')).toBe(false)
  expect((await parts()).has('border')).toBe(true)
  await page.reload()
  await expect(padding).not.toBeChecked()
  await expect.poll(async () => (await parts()).has('border')).toBe(true)
  expect((await parts()).has('padding')).toBe(false)
  await padding.press('Space')
  await expect.poll(async () => (await parts()).has('padding')).toBe(true)
})

test('a name in a view only selects, because somebody is reading there', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 })
  await example(page, 'z-index-still-behind')
  const name = xray(page).getByRole('listitem').getByRole('button', { name: 'header.top' })
  await name.scrollIntoViewIfNeeded()
  const panel = page.getByRole('group', { name: 'Inspector content' })
  const before = await panel.evaluate((one) => one.scrollTop)
  await name.click()
  await expect(page.getByRole('radio', { name: 'header.top' })).toBeChecked()
  await expect(page.getByText('Changes go into the rule .top')).toBeAttached()
  await expect(name).toBeInViewport({ ratio: 1 })
  expect(await panel.evaluate((one) => one.scrollTop)).toBe(before)
})

test('names in a view select the element', async ({ page }) => {
  await example(page, 'z-index-still-behind')
  await xray(page).getByRole('button', { name: 'div.banner' }).first().click()
  await expect(page.getByRole('radio', { name: 'div.banner' })).toBeChecked()
  await expect(xray(page)).toContainText('div.menu is behind div.banner')
})

test('without its file a view says so and can try again', async ({ page }) => {
  await page.route('**/preview/lens', (route) => route.abort())
  await example(page, 'z-index-still-behind')
  await expect(xray(page).getByRole('alert')).toContainText('did not arrive')
  // The other views need nothing more.
  await choose(page, 'Box')
  await expect(xray(page)).toContainText('The layers of div.menu')
  await choose(page, 'Stacking')
  await page.unroute('**/preview/lens')
  await xray(page).getByRole('button', { name: 'Try again' }).click()
  await expect(xray(page)).toContainText('div.banner is in front of div.menu')
  expect(errors.every((one) => /Failed to load|lens/.test(one))).toBe(true)
  errors = []
})

test('the drawings stay in place when the page in the preview scrolls or gets another size', async ({
  page,
}) => {
  await openDrawings(page)
  await example(page, 'sideways-scroll')
  const inPlace = async () => {
    const { left, top, width } = await rect(page, '.article')
    const edges = (await drawn(frame(page))).filter(({ part }) => part === 'edge')
    return edges.some(
      ({ rect: [x, y, w] }) =>
        Math.abs(x! - left) <= 1 && Math.abs(y! - top) <= 1 && Math.abs(w! - width) <= 1,
    )
  }
  await expect.poll(inPlace).toBe(true)
  await frame(page)
    .locator('html')
    .evaluate(() => scrollTo(120, 0))
  expect((await rect(page, '.article')).left).toBeLessThan(0)
  await expect.poll(inPlace).toBe(true)
  await page.setViewportSize({ width: 1100, height: 700 })
  await expect.poll(inPlace).toBe(true)
})

// ---------------------------------------------------------------- the 3D picture

test('the 3D picture shows the painting order, never the z-index as a depth', async ({ page }) => {
  await example(page, 'z-index-still-behind')
  const picture = page.getByRole('img', { name: /^Illustration/ })
  await expect(picture).toBeHidden()
  await page.getByRole('button', { name: 'Pull the layers apart in 3D' }).click()
  await expect(picture).toBeVisible()
  await expect(xray(page)).toContainText('This is an illustration')
  const depths = () =>
    picture.locator('div > div').evaluateAll((layers) =>
      layers.map((one) => ({
        number: one.textContent,
        depth: Number(/translateZ\((-?[\d.]+)px\)/.exec((one as HTMLElement).style.transform)?.[1]),
      })),
    )
  const before = await depths()
  // The menu with 999 is third, behind the banner with 2, and one step is as long as the next.
  expect(before.map(({ number }) => number)).toEqual(['1', '2', '3', '4'])
  const steps = before.slice(1).map(({ depth }, index) => depth - before[index]!.depth)
  expect(Math.min(...steps)).toBeGreaterThan(0)
  for (const step of steps) expect(step).toBeCloseTo(steps[0]!, 3)

  const turned = () =>
    picture.locator('> div').evaluate((one) => (one as HTMLElement).style.transform)
  const first = await turned()
  for (const name of ['Turn left', 'Turn right', 'Tilt up', 'Tilt down', 'From the front']) {
    const last = await turned()
    await page.getByRole('button', { name }).click()
    await expect.poll(turned).not.toBe(last)
  }
  expect(await turned()).not.toBe(first)
  expect(await turned()).toContain('rotateY(0deg)')

  // Any z-index in the same order gives the same picture.
  await select(page, '.top')
  await setValue(page, 'z-index', '0')
  await expect(xray(page)).toContainText('z-index 0')
  expect(await depths()).toEqual(before)
})

test('the 3D picture loads only when it is opened, and does not move with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await example(page, 'z-index-still-behind')
  await expect(xray(page)).toContainText('div.banner is in front of')
  await page.waitForLoadState('networkidle')
  const requests: string[] = []
  page.on('request', (one) => void (one.url().endsWith('.js') && requests.push(one.url())))
  await page.getByRole('button', { name: 'Pull the layers apart in 3D' }).click()
  const picture = page.getByRole('img', { name: /^Illustration/ })
  await expect(picture).toBeVisible()
  expect(requests.length).toBeGreaterThan(0)
  const moves = await picture
    .locator('> div')
    .evaluate((one) => getComputedStyle(one).transitionProperty)
  expect(moves).not.toMatch(/transform/)
})

// ---------------------------------------------------------------- keyboard, phone, assistive tools

test('the z-index example can be solved with the keyboard alone', async ({ page }) => {
  await example(page, 'z-index-still-behind')
  await expect(xray(page)).toContainText('div.banner is in front of div.menu')
  const tabTo = async (name: RegExp, back = false) => {
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press(back ? 'Shift+Tab' : 'Tab')
      const reached = await page.evaluate(() => {
        const one = document.activeElement
        if (!one || one === document.body) return ''
        const labels = one.getAttribute('aria-labelledby')?.split(' ') ?? []
        const label = labels.map((id) => document.getElementById(id)?.textContent).join(' ')
        return one.getAttribute('aria-label') ?? (label || one.textContent) ?? ''
      })
      if (name.test(reached)) return
    }
    throw new Error(`The keyboard does not reach ${name}`)
  }
  // To the list of views, away from this one and back.
  await tabTo(/Show$/)
  for (const [key, from, to] of [
    ['ArrowUp', 'Stacking', 'Position'],
    ['ArrowDown', 'Position', 'Stacking'],
  ] as const) {
    await expect(list(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('option', { name: from })).toBeFocused()
    await page.keyboard.press(key)
    await expect(page.getByRole('option', { name: to })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: `X-Ray: ${to}` })).toBeVisible()
  }
  // Solve it, and turn the picture.
  await tabTo(/^Select \.top$/)
  await page.keyboard.press('Enter')
  await tabTo(/^Pull the layers/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('img', { name: /^Illustration/ })).toBeVisible()
  await tabTo(/^Turn left$/)
  await page.keyboard.press('Enter')
  await tabTo(/^z-index, exact value/)
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('3')
  await page.keyboard.press('Enter')
  await expect.poll(() => onTop(page, '.menu', [90, 60])).not.toBe('banner')
})

test('every view fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const { id } of examples) {
    await example(page, id, 'engineer')
    await expect(xray(page)).not.toContainText('Looking at the page')
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect.soft(extra, id).toBeLessThanOrEqual(0)
  }
})

for (const colorScheme of ['light', 'dark'] as const)
  for (const mode of ['explorer', 'engineer'] as const)
    test(`no automated accessibility violations in any view: ${colorScheme}, ${mode}`, async ({
      page,
    }) => {
      test.setTimeout(240_000)
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      const found = async () => {
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          // The code of the learner is checked where it is written.
          .exclude('iframe')
          .analyze()
        return violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)
      }
      // Again when it finds something: a button that is replaced during the check has no name (K-33).
      const check = (what: string) =>
        expect.soft.poll(found, { message: what, timeout: 20_000 }).toEqual([])
      for (const { id } of examples) {
        await example(page, id, mode)
        await expect(xray(page)).toBeVisible()
        await expect(xray(page)).not.toContainText('Looking at the page')
        const apart = page.getByRole('button', { name: /^Pull the layers/ })
        if (await apart.isVisible()) {
          await apart.click()
          await expect(page.getByRole('img', { name: /^Illustration/ })).toBeVisible()
        }
        await check(id)
      }
      await page.goto('/studios/x-ray')
      await expect(page.getByRole('main').getByRole('status')).toBeVisible()
      await check('the gallery')
    })
