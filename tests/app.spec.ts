import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

const LESSON = '/learn/flexbox/justify-content'
const screens = [
  '/learn/box-model/the-box',
  '/learn/box-model/margin-collapsing',
  '/learn/box-model/margin-trim',
  '/learn/grid/columns-and-rows',
  '/learn/grid/named-areas',
  '/learn/grid/subgrid',
  '/lab/dashboard-chart',
  '/learn/how-to-read-css',
  '/reference/property/max-size',
  '/lab/plan-picker',
  '/',
  '/welcome',
  '/learn',
  '/learn?module=flexbox',
  '/learn/animations',
  LESSON,
  '/reference/property/justify-content',
  '/reference/property/margin',
  '/reference/selector/-webkit-slider-runnable-track',
  '/lab',
  '/lab/justify-content',
  '/lab/padding',
  '/lab/background-color',
  '/studios',
  '/studios/components',
  '/studios/components/data-table',
  '/studios/components/pricing-table?property=font-size',
  '/lab/font-size?component=pricing-table&at=0.0.2',
  '/studios/x-ray',
  '/studios/x-ray/which-lines',
  '/studios/compare',
  '/studios/compare/fixed-or-sticky',
  '/studios/compare/transition-or-animation',
  '/studios/compare/before-and-after',
  '/studios/compare/before-and-after?of=component%3Apricing-table',
  '/practice',
  '/settings',
  '/help',
]

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // Playwright's own recording script, stopped by the frames of the library that run none.
    if (message.text().includes("Blocked script execution in 'about:srcdoc'")) return
    // Firefox says this when the next page is opened while a font is still on its way.
    if (/downloadable font: download failed.* status=2152398850/.test(message.text())) return
    if (message.type() === 'error') errors.push(message.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

/** Runs in every frame, and the preview has no storage. */
const save = (page: Page, state: object) =>
  page.addInitScript(
    (value) => self === top && localStorage.setItem('stylelab:preferences', value),
    JSON.stringify({ version: 1, state }),
  )
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const ready = (page: Page) => page.waitForLoadState('networkidle')

test('a new visitor can choose a mode and reach the lesson, then continue later', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Choose how you learn' }).click()
  await page.getByRole('radio', { name: 'Engineer' }).check()
  await page.getByRole('link', { name: 'Start with Flexbox' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Flex containers and items')
  await page.goto('/welcome')
  await page.getByRole('link', { name: 'Start with Grid' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grid containers and items')
  await page.goto('/welcome')
  await page.getByRole('link', { name: 'Start with the box model' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The box and its layers')
  await page.getByRole('tab', { name: /Why$/ }).click()
  await expect(page.getByRole('heading', { name: 'Specification facts' })).toBeVisible()
  await page.goto('/')
  await page.getByRole('link', { name: 'Continue: The box and its layers' }).click()
  await expect(page).toHaveURL('/learn/box-model/the-box')
})

test('the headline is a real flex container that can be changed and measured', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  const words = page.getByRole('heading', { level: 1, name: 'See what CSS really does' })
  const rule = page.getByRole('group', { name: 'The rule of the headline' })
  /** What the page says is left over, and what the boxes themselves say. */
  const free = async () => [
    parseFloat(await page.getByTestId('free').innerText()),
    await words.evaluate((box) => {
      const all = [...box.children].map((word) => word.getBoundingClientRect())
      const line = all.filter(({ top }) => top === all[0]!.top)
      const { width } = box.getBoundingClientRect()
      const gaps = parseFloat(getComputedStyle(box).columnGap) * (line.length - 1)
      return Math.max(0, width - gaps - line.reduce((sum, word) => sum + word.width, 0))
    }),
  ]
  const agrees = async () => {
    const [said, real] = await free()
    expect(Math.abs(said! - real!)).toBeLessThanOrEqual(1)
  }
  await expect(agrees).toPass()
  await page.getByRole('radio', { name: 'center' }).check()
  await expect(words).toHaveCSS('justify-content', 'center')
  await expect(rule).toContainText('justify-content: center;')
  await agrees()

  const before = (await free())[0]!
  await page.getByRole('slider', { name: 'gap' }).fill('40')
  await expect(words).toHaveCSS('gap', '40px')
  await expect(rule).toContainText('gap: 40px;')
  await expect.poll(async () => (await free())[0]).toBeLessThan(before)
  await agrees()
  const exact = page.getByRole('spinbutton', { name: 'gap, exact value' })
  await expect(exact).toHaveValue('40')
  await exact.fill('')
  await exact.fill('500')
  await expect(words).toHaveCSS('gap', '64px')
  await exact.blur()
  await expect(exact).toHaveValue('64')
  for (const width of [1100, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(agrees).toPass()
  }
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('a returning visitor never sees the text for a first visit', async ({ page }) => {
  await save(page, { mode: 'explorer', welcomeSeen: true, lastLesson: LESSON })
  await page.addInitScript(() => {
    const seen: string[] = ((window as unknown as { seen: string[] }).seen = [])
    const look = () => {
      const button = [...document.querySelectorAll('main a')].find((link) =>
        /^(Start|Continue)/.test(link.textContent),
      )
      if (button?.checkVisibility({ visibilityProperty: true })) seen.push(button.textContent)
      requestAnimationFrame(look)
    }
    look()
  })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Continue: justify-content' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Choose how you learn' })).toBeHidden()
  // The next frame records it, and what an earlier frame has seen stays in the list.
  await expect
    .poll(() => page.evaluate(() => [...new Set((window as unknown as { seen: string[] }).seen)]))
    .toEqual(['Continue: justify-content'])
})

test('someone who has never seen CSS finds out how to read it first', async ({ page }) => {
  for (const from of ['/welcome', '/']) {
    await page.goto(from)
    await page.getByRole('link', { name: 'Learn to read a rule first' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How to read a CSS rule')
  }
  // The example says what the two boxes are, and they really differ by the padding of the rule.
  const [without, with_] = await page
    .getByRole('figure')
    .evaluateAll((all) => all.map((one) => one.querySelector('p')!.offsetHeight))
  expect(with_! - without!).toBe(32)
  await page.getByRole('link', { name: 'Open the first lesson' }).click()
  await expect(page).toHaveURL('/learn/fundamentals/rules-and-declarations')
})

test('the main navigation marks where you are', async ({ page }) => {
  await page.goto('/')
  for (const [name, path] of [
    ['Lab', '/lab'],
    ['Studios', '/studios'],
    ['Practice', '/practice'],
    ['Learn', '/'],
  ] as const) {
    await nav(page).getByRole('link', { name }).click()
    await expect(page).toHaveURL(path)
    await expect(nav(page).locator('[aria-current]')).toHaveText(name)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  for (const [path, name] of [
    [LESSON, 'Learn'],
    ['/reference/property/margin', 'Learn'],
    ['/lab/padding', 'Lab'],
    ['/studios/components', 'Studios'],
    ['/studios/components/data-table', 'Studios'],
  ] as const) {
    await page.goto(path)
    await expect(nav(page).locator('[aria-current]')).toHaveText(name)
  }
})

for (const screen of screens) {
  test(`every link leads somewhere: ${screen}`, async ({ page, baseURL }) => {
    test.slow(screen === '/learn', 'It has a link to almost a thousand pages.')
    await page.goto(screen)
    const links = await page
      .locator('a[href]')
      .evaluateAll((all) => all.map((link) => (link as HTMLAnchorElement).href))
    // Links to specifications and MDN come from the data packages and are not requested here.
    const own = links.map((link) => new URL(link)).filter(({ origin }) => origin === baseURL)
    const paths = [...new Set(own.map(({ pathname }) => pathname))]
    // The curriculum links to every feature: to its facts page or lesson, and to 24 modules.
    // Features taught together share a lesson.
    expect(paths.length).toBeGreaterThan(screen === '/learn' ? 930 : 0)
    // Plain fetch: Playwright's own requests are recorded in the trace, which takes far longer.
    const broken: string[] = []
    while (paths.length > 0)
      await Promise.all(
        paths.splice(0, 25).map(async (path) => {
          const { status } = await fetch(baseURL + path, { method: 'HEAD' })
          if (status !== 200) broken.push(`${status} ${path}`)
        }),
      )
    expect(broken).toEqual([])
  })
}

test('mode changes what the lesson shows, and is remembered', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(LESSON)
  const evenly = page.getByRole('radio', { name: 'space-evenly' })
  const facts = page.getByRole('heading', { name: 'Specification facts' })
  const css = page.getByRole('tab', { name: 'CSS' })
  await expect(page.getByRole('radio', { name: 'space-between' })).toBeVisible()
  await expect(evenly).toHaveCount(0)
  await expect(css).toBeHidden()
  await page.getByRole('radio', { name: 'Experimenter' }).check()
  await expect(evenly).toBeVisible()
  await expect(css).toBeVisible()
  await page.getByRole('tab', { name: /Why$/ }).click()
  await expect(facts).toHaveCount(0)
  await page.getByRole('radio', { name: 'Engineer' }).check()
  const why = page.getByRole('tab', { name: /Why$/ })
  await why.click()
  await expect(facts).toBeAttached()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Engineer' })).toBeChecked()
  await why.click()
  await expect(facts).toBeAttached()
})

test('panels keep their state after a reload', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(LESSON)
  const inspector = page.getByRole('region', { name: 'Lesson', exact: true })
  const width = async () => Math.round((await inspector.boundingBox())!.width)
  await ready(page)
  const start = await width()
  await page.getByRole('button', { name: 'Make lesson wider' }).click()
  await expect.poll(width).toBeGreaterThan(start + 50)
  const wider = await width()
  await page.getByRole('button', { name: 'Show code' }).click()

  await page.reload()
  await expect(page.getByRole('tab', { name: 'CSS' })).toBeVisible()
  await expect.poll(async () => Math.abs((await width()) - wider)).toBeLessThanOrEqual(2)

  await page.goto('/settings')
  await page.getByRole('button', { name: 'Reset layout' }).click()
  await expect(page.getByRole('status')).toHaveText('Layout reset.')
  await page.goto(LESSON)
  await expect.poll(async () => Math.abs((await width()) - start)).toBeLessThanOrEqual(2)
})

test('dragging a panel edge is remembered too', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(LESSON)
  await ready(page)
  const edge = page.getByRole('separator', { name: 'Resize lesson' })
  const position = async () => (await edge.boundingBox())!.x
  const start = await position()
  await page.mouse.move(start + 1, 400)
  await page.mouse.down()
  // It stays under the pointer before the release as well. One step is 1%, or 14px.
  for (const by of [42, 140, 84]) {
    await page.mouse.move(start + 1 + by, 400, { steps: 5 })
    await expect.poll(async () => Math.abs((await position()) - start - by)).toBeLessThan(15)
  }
  await page.mouse.up()
  const moved = await position()
  expect(Math.abs(moved - start - 84)).toBeLessThan(15)
  await page.reload()
  await expect.poll(async () => Math.abs((await edge.boundingBox())!.x - moved)).toBeLessThan(12)
})

test('a panel that was dragged closed opens again with its size', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(LESSON)
  await ready(page)
  const panel = page.getByRole('region', { name: 'Lesson', exact: true })
  const width = async () => (await panel.boundingBox())!.width
  const before = await width()
  const { x } = (await page.getByRole('separator', { name: 'Resize lesson' }).boundingBox())!
  await page.mouse.move(x + 1, 400)
  await page.mouse.down()
  await page.mouse.move(40, 400, { steps: 10 })
  await page.mouse.up()
  await page.getByRole('button', { name: 'Show lesson' }).click()
  await expect.poll(async () => Math.abs((await width()) - before)).toBeLessThan(3)
})

test('damaged saved data does not break the lesson', async ({ page }) => {
  await page.addInitScript(
    () => self === top && localStorage.setItem('stylelab:preferences', '{broken'),
  )
  await page.goto(LESSON)
  await expect(page.getByRole('heading', { level: 1, name: 'justify-content' })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'space-between' })).toBeVisible()
})

test('search works by keyboard alone and returns focus', async ({ page }) => {
  await page.goto('/lab')
  await ready(page)
  const button = page.getByRole('button', { name: 'Search' })
  await button.focus()
  await page.keyboard.press('Control+k')
  const box = page.getByRole('searchbox').or(page.getByRole('combobox'))
  await expect(box).toBeFocused()
  await page.keyboard.type('zzz')
  await expect(page.getByText('Nothing matches “zzz”')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(button).toBeFocused()

  await page.keyboard.press('Control+k')
  await expect(box).toBeFocused()
  await page.keyboard.type('justify')
  await expect(page.getByRole('option').first()).toHaveAccessibleName('justify-content')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(LESSON)

  await page.keyboard.press('Control+k')
  await expect(box).toBeFocused()
  await page.keyboard.type('css grid')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/learn/grid')
})

test('deleting data returns everything to the start', async ({ page }) => {
  await page.goto('/settings')
  await ready(page)
  const main = page.getByRole('main')
  await main.getByRole('radio', { name: 'Dark' }).check()
  await main.getByRole('radio', { name: 'Engineer' }).check()
  const trigger = page.getByRole('button', { name: 'Delete my data' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Delete your data?' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await dialog.getByRole('button', { name: 'Delete my data' }).click()
  await expect(page.getByRole('status')).toHaveText('Your data was deleted.')
  await expect(main.getByRole('radio', { name: 'Explorer' })).toBeChecked()
  await expect(main.getByRole('radio', { name: 'System' })).toBeChecked()
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([])
})

test('an unknown address explains itself and leads home', async ({ page }) => {
  expect((await page.goto('/learn/flexbox/nothing'))!.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to the home page' }).click()
  await expect(page).toHaveURL('/')
  errors = errors.filter((error) => !error.includes('404'))
})

test('topics in the curriculum open and close, and the current one starts open', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(LESSON)
  await ready(page)
  const open = page.getByRole('button', { name: 'Open curriculum' })
  const list = page
    .getByRole('dialog', { name: 'Curriculum' })
    .getByRole('navigation', { name: 'Curriculum' })
  await open.click()
  const flexbox = list.getByRole('button', { name: 'Flexbox lessons' })
  const grid = list.getByRole('button', { name: 'CSS Grid lessons' })
  const lesson = list.getByRole('link', { name: 'justify-content' })
  await expect(flexbox).toHaveAttribute('aria-expanded', 'true')
  await expect(lesson).toHaveAttribute('aria-current', 'page')
  await expect(grid).toHaveAttribute('aria-expanded', 'false')
  await expect(list.getByRole('link', { name: 'subgrid' })).toBeHidden()

  await flexbox.click()
  await expect(lesson).toBeHidden()
  await grid.focus()
  await page.keyboard.press('Enter')
  await expect(grid).toHaveAttribute('aria-expanded', 'true')
  await list.getByRole('link', { name: 'subgrid' }).click()
  await expect(page).toHaveURL('/learn/grid/subgrid')
  await expect(list).toBeHidden()
  await open.click()
  await expect(flexbox).toHaveAttribute('aria-expanded', 'false')

  // Arriving in a closed topic opens it.
  await list.getByRole('link', { name: 'Flexbox', exact: true }).click()
  await expect(page).toHaveURL('/learn/flexbox')
  await open.click()
  await expect(lesson).toBeVisible()
  // A topic without lessons has nothing to open.
  await expect(list.getByRole('button', { name: 'Selectors lessons' })).toHaveCount(0)
})

/** Goes through everything with the keyboard and names what is under a bar when it has the focus. */
async function covered(page: Page, key: 'Tab' | 'Shift+Tab', within: string, stops: number) {
  const hidden: string[] = []
  for (let stop = 0; stop < stops; stop++) {
    await page.keyboard.press(key)
    const name = await page.evaluate((selector) => {
      const one = document.activeElement!
      if (!one.closest(selector)) return null
      // The middle, because Firefox scrolls only when nothing of it can be seen.
      const { left, top, width, height } = one.getBoundingClientRect()
      const at = document.elementFromPoint(left + width / 2, top + height / 2)
      const seen = at?.closest(selector)
      return seen ? null : (one.getAttribute('aria-label') ?? one.textContent!.trim().slice(0, 30))
    }, within)
    if (name) hidden.push(name)
  }
  return hidden
}

for (const [width, height] of [
  [390, 844],
  [1440, 600],
] as const)
  test(`no bar covers what has the focus at ${width}px`, async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'There the Tab key skips links')
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await ready(page)
    expect(await covered(page, 'Tab', 'main', 60)).toEqual([])
    expect(await covered(page, 'Shift+Tab', 'main', 60)).toEqual([])
    // The bars are always in view, so what is in them never moves the page.
    await page.evaluate(() => scrollTo(0, 500))
    for (const bar of ['banner', 'navigation'] as const)
      for (const link of await page.getByRole(bar).first().getByRole('link').all()) {
        if (await link.isVisible()) await link.focus()
        expect(await page.evaluate(() => scrollY)).toBe(500)
      }
    await page.goto('/learn/grid/subgrid')
    await ready(page)
    await page.getByRole('button', { name: 'Open curriculum' }).click()
    const menu = page.getByRole('dialog')
    // It slides in, and until then the links are beside the window.
    await expect.poll(() => menu.evaluate((one) => one.getAnimations().length)).toBe(0)
    await menu.getByRole('link', { name: 'subgrid' }).focus()
    expect(await covered(page, 'Shift+Tab', 'dialog nav', 40)).toEqual([])
  })

test('forced colours show what is chosen, in the colours of the system', async ({ page }) => {
  // The theme of the app can be the opposite of the one of the system.
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('stylelab:theme', 'light'))
  const look = (one: Locator) => one.evaluate((node) => getComputedStyle(node).backgroundColor)
  const system = (name: string) =>
    page.evaluate((colour) => {
      const one = document.body.appendChild(document.createElement('i'))
      one.style.cssText = `forced-color-adjust: none; background-color: ${colour}`
      const found = getComputedStyle(one).backgroundColor
      one.remove()
      return found
    }, name)
  await page.goto('/design-system')
  await ready(page)
  const [text, highlight] = [await system('CanvasText'), await system('Highlight')]
  const section = (name: string) =>
    page.locator('section').filter({ has: page.getByRole('heading', { name, exact: true }) })
  const handles = [
    page.getByRole('switch').first().locator('xpath=ancestor::label').locator('span > span'),
    section('Slider').getByRole('slider').first().locator('xpath=ancestor::div[2]'),
  ]
  for (const handle of handles) expect(await look(handle.first())).toBe(text)
  expect(await look(page.getByRole('tab', { selected: true }).first())).toBe(highlight)
  await page.goto('/')
  await ready(page)
  const tiles = page.getByRole('radiogroup', { name: 'justify-content' }).locator('label')
  const chosen = tiles.filter({ has: page.locator(':checked') })
  expect(await look(chosen)).toBe(highlight)
  expect(await look(chosen.locator('[aria-hidden] > span').first())).toBe(
    await system('HighlightText'),
  )
  expect(await look(tiles.first().locator('[aria-hidden] > span').first())).toBe(text)
  expect(await look(nav(page).locator('[aria-current]'))).toBe(highlight)
})

for (const [width, height] of [
  [390, 844],
  [1440, 600],
] as const)
  test(`the curriculum opens over the page at ${width}px, at the current lesson`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await ready(page)
    const open = page.getByRole('button', { name: 'Open curriculum' })
    await open.click()
    const drawer = page.getByRole('dialog', { name: 'Curriculum' })
    await expect(drawer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(open).toBeFocused()
    await open.click()
    // The last lesson of a topic is far below the first screen of the list.
    const last = drawer.getByRole('link', { name: 'subgrid' })
    await expect(last).toBeHidden()
    await drawer.getByRole('button', { name: 'CSS Grid lessons' }).click()
    await last.click()
    await expect(page).toHaveURL('/learn/grid/subgrid')
    await expect(drawer).toBeHidden()
    // Also after a fresh start, when nothing has been scrolled yet.
    await page.reload()
    await ready(page)
    await open.click()
    await expect(last).toHaveAttribute('aria-current', 'page')
    await expect(last).toBeInViewport({ ratio: 1 })
    if (width > 390) return
    await page.keyboard.press('Escape')
    const bar = (await nav(page).boundingBox())!
    expect(Math.round(bar.y + bar.height)).toBe(height)
  })

for (const colorScheme of ['light', 'dark'] as const) {
  for (const screen of [...screens, 'search']) {
    test(`no automated accessibility violations: ${screen}, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await save(page, { mode: 'engineer', code: { open: true, size: 35 }, xray: true })
      await page.goto(screen === 'search' ? '/lab' : screen)
      await ready(page)
      // Until the preview reports, this list is disabled and half transparent.
      const waiting = page.getByRole('button', { name: /Selected element/, disabled: true })
      await expect(waiting).toHaveCount(0)
      const axe = new AxeBuilder({ page }).withTags([
        'wcag2a',
        'wcag2aa',
        'wcag21aa',
        'wcag22aa',
        'best-practice',
      ])
      if (screen === LESSON)
        await expect(page.getByRole('separator', { name: 'Resize lesson' })).toHaveAttribute(
          'aria-valuenow',
        )
      if (screen === 'search') {
        await page.keyboard.press('Control+k')
        const options = page.getByRole('option')
        await expect(options.first()).toBeVisible()
        const highlighted = page.locator('[role=option][data-focused]')
        // On a busy machine the list ignores keys for a moment after it appears (K-09).
        await expect(async () => {
          await page.keyboard.press('ArrowDown')
          await expect(highlighted).toBeVisible({ timeout: 200 })
        }).toPass()
        // Arrow keys in the search field scroll the list, so it needs no tab stop of its own.
        for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowDown')
        await expect(options.first()).not.toBeInViewport()
        await expect(highlighted).toBeInViewport()
        axe.disableRules('scrollable-region-focusable')
      }
      const { violations } = await axe.analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
    })
  }
}

// 720 is 1440 at 200% zoom.
for (const width of [320, 375, 390, 720, 768, 1024, 1100, 1440]) {
  test(`nothing overflows sideways at ${width}px, and the lesson stays usable`, async ({
    page,
  }) => {
    test.slow() // It opens every type of page, one after the other.
    await page.setViewportSize({ width, height: 800 })
    await save(page, { mode: 'engineer', code: { open: true, size: 35 }, xray: true })
    for (const screen of screens) {
      await page.goto(screen)
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(extra, screen).toBeLessThanOrEqual(0)
    }
    await page.goto(LESSON)
    await page.getByRole('tab', { name: 'HTML' }).click()
    await expect(page.getByRole('tabpanel', { name: 'HTML' })).toContainText('<nav')
    await page.getByRole('tab', { name: /Why$/ }).click()
    await page.getByRole('heading', { name: 'Specification facts' }).scrollIntoViewIfNeeded()
    await expect(page.getByRole('heading', { name: 'Specification facts' })).toBeInViewport()
  })
}

const countShift = (page: Page) =>
  page.addInitScript(() => {
    const store = window as unknown as { shift: number }
    store.shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        store.shift += (entry as unknown as { value: number }).value
    }).observe({ type: 'layout-shift', buffered: true })
  })

test('saved sizes do not make the page jump while loading', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium reports layout shift')
  await page.setViewportSize({ width: 1440, height: 900 })
  await save(page, {
    mode: 'engineer',
    welcomeSeen: true,
    inspector: { open: true, size: 55 },
    code: { open: true, size: 50 },
    lastLesson: LESSON,
  })
  await countShift(page)
  for (const screen of ['/', '/settings', LESSON]) {
    await page.goto(screen)
    await ready(page)
    const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift)
    console.log(`layout shift ${screen}: ${shift.toFixed(3)}`)
    expect.soft(shift, screen).toBeLessThan(0.1)
  }
})

test('fonts that arrive late do not move a lesson on a phone', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium reports layout shift')
  await page.setViewportSize({ width: 390, height: 844 })
  await countShift(page)
  // Phones do not have Arial, and what they show in its place can be wider.
  await page.route('**/*.css*', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(/local\(["']?Arial["']?\)/g, 'local("Verdana")')
    await route.fulfill({ response, body })
  })
  await page.route('**/*.woff2', async (route) => {
    await new Promise((done) => setTimeout(done, 1500))
    await route.continue()
  })
  await page.goto(LESSON)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift)
  // The text of the outcome may still get another line.
  expect(shift).toBeLessThan(0.1)
})
