import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { components } from '../src/content/components'
import { responsivePages } from '../src/content/responsive'
import { responsiveComponentPath, responsivePath } from '../src/content/responsive/path'

type Mode = 'explorer' | 'experimenter' | 'engineer'

let errors: string[] = []
test.beforeEach(({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // Playwright's own recording script, stopped by the frames of the library that run none.
    if (message.text().includes("Blocked script execution in 'about:srcdoc'")) return
    if (message.type() === 'error') errors.push(message.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

async function open(page: Page, path: string, mode: Mode = 'experimenter') {
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode } }),
  )
  await page.goto(path)
  await expect(page.getByText('Size on screen')).toBeAttached({ timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'Simulate a preference' })).toBeAttached()
}
const preview = (page: Page) => page.frameLocator('iframe')
const dock = (page: Page) => page.getByRole('region', { name: 'Size and queries' })
const query = (page: Page, text: string) =>
  dock(page).getByRole('listitem').filter({ hasText: text })
async function type(page: Page, name: string, value: number) {
  const field = dock(page).getByRole('textbox', { name: `${name}, exact value` })
  await field.fill(String(value))
  await field.press('Enter')
}
const width = (page: Page, value: number) => type(page, 'Page width', value)
async function choose(page: Page, name: string, option: string) {
  await page.getByRole('button', { name: new RegExp(`${name}$`) }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}
const style = (page: Page, selector: string, name: string, nth = 0) =>
  preview(page)
    .locator(selector)
    .nth(nth)
    .evaluate((one, name) => getComputedStyle(one).getPropertyValue(name), name)
const columns = async (page: Page, selector: string, nth = 0) =>
  (await style(page, selector, 'grid-template-columns', nth)).split(' ').length
const box = (page: Page, selector: string, nth = 0) =>
  preview(page)
    .locator(selector)
    .nth(nth)
    .evaluate((one) => {
      const { x, y, width, height } = one.getBoundingClientRect()
      return { x, y, width, height }
    })

const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
async function selectAll(page: Page) {
  const mac = await page.evaluate(() => navigator.userAgent.includes('Mac'))
  await page.keyboard.press(mac ? 'Meta+a' : 'Control+a')
}
async function write(page: Page, language: 'CSS' | 'HTML', text: string) {
  await page.getByRole('tab', { name: language }).click()
  const edit = page.getByRole('button', { name: `Edit ${language}` })
  if (await edit.isVisible()) await edit.click()
  const editor = field(page, language)
  await editor.focus()
  await selectAll(page)
  // On one line: in Firefox the test tool repeats some lines. A real paste does not.
  await page.keyboard.insertText(text.replaceAll('\n', ' '))
  // The editor closes an open bracket by itself. That bracket is after the cursor.
  await page.keyboard.press('Delete')
}

test('media queries answer to the size of the page, and the list says so (P11-AC01, AC03)', async ({
  page,
}) => {
  await open(page, responsivePath('media-queries'))
  const [first, second] = [query(page, '600px'), query(page, '960px')]
  for (const [size, count, one, two] of [
    [599, 1, 'Does not apply', 'Does not apply'],
    [600, 2, 'Applies', 'Does not apply'],
    [959, 2, 'Applies', 'Does not apply'],
    [960, 3, 'Applies', 'Applies'],
  ] as const) {
    await width(page, size)
    await expect.poll(() => columns(page, '.cards')).toBe(count)
    await expect(first).toContainText(one)
    await expect(second).toContainText(two)
    // The browser's own answer, not only ours.
    expect(
      await preview(page)
        .locator('body')
        .evaluate(() => innerWidth),
    ).toBe(size)
  }
})

test('presets and turning give the page its real size', async ({ page }) => {
  await open(page, responsivePath('media-queries'))
  const size = () =>
    preview(page)
      .locator('body')
      .evaluate(() => `${innerWidth}x${innerHeight}`)
  await expect.poll(size).toBe('390x844')
  await page.getByRole('button', { name: 'Turn' }).click()
  await expect.poll(size).toBe('844x390')
  await expect(page.getByText('Landscape')).toBeVisible()
  await expect.poll(() => columns(page, '.cards')).toBe(2)
  await choose(page, 'Page size', 'Desktop, 1920 × 1080')
  await expect.poll(size).toBe('1920x1080')
  await expect(page.getByText(/drawn at \d+%/)).toBeVisible()
  // Drawn smaller, but nothing of it is cut off.
  const paper = (await page.locator('iframe').boundingBox())!
  expect(paper.width / paper.height).toBeCloseTo(1920 / 1080, 1)
  // A phone stays readable, and what is too high for the space can be scrolled to.
  await choose(page, 'Page size', 'Phone, 390 × 844')
  await expect(page.getByText('Portrait, drawn at 75%')).toBeVisible()
  await expect(page.getByRole('group', { name: 'The page, scrolls' })).toBeVisible()
  await choose(page, 'Page size', 'Desktop, 1920 × 1080')
  await width(page, 500)
  await expect(page.getByRole('button', { name: /Your own, 500 × 1080/ })).toBeVisible()
})

test('a breakpoint can be moved, as one step for Undo', async ({ page }) => {
  await open(page, responsivePath('media-queries'))
  await expect.poll(() => columns(page, '.cards')).toBe(1)
  await type(page, 'min-width of query 1', 380)
  await expect.poll(() => columns(page, '.cards')).toBe(2)
  await expect(query(page, '380px')).toContainText('Applies')
  await dock(page).getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => columns(page, '.cards')).toBe(1)
  await expect(dock(page).getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('container queries answer to each container (P11-AC02, AC03)', async ({ page }) => {
  await open(page, responsivePath('container-queries'))
  const both = async () => [await columns(page, '.card', 0), await columns(page, '.card', 1)]
  await expect.poll(both).toEqual([2, 1])
  await expect(query(page, '420px')).toContainText('Applies (1 of 2 elements)')
  await width(page, 1500)
  await expect.poll(both).toEqual([2, 2])
  await expect(query(page, '420px')).toContainText('(2 of 2 elements)')
  await width(page, 390)
  await expect.poll(both).toEqual([1, 1])
  await expect(query(page, '420px')).toContainText('Does not apply (0 of 2 elements)')
  await width(page, 1024)
  await type(page, 'min-width of query 1', 200)
  await expect.poll(both).toEqual([2, 2])
})

test('a small container inside a large one that fits does not count', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Typing into the editor is tested in one browser.')
  await open(page, responsivePath('container-queries'))
  // The whole page becomes a container that fits, around the two places.
  await page.getByRole('button', { name: 'Show code' }).click()
  await page.getByRole('button', { name: /^Edit/ }).first().click()
  const editor = page.locator('.monaco-editor').first()
  await expect(editor).toBeVisible({ timeout: 20_000 })
  await editor.click()
  await page.keyboard.press('Control+End')
  await page.keyboard.type('\nbody { container-type: inline-size }')
  await expect.poll(() => style(page, 'body', 'container-type')).toBe('inline-size')
  await expect(query(page, '420px')).toContainText('(1 of 2 elements)')
})

test('content can be longer, shorter, foreign, missing or repeated (P11-AC04)', async ({
  page,
}) => {
  await open(page, responsivePath('media-queries'))
  const cards = preview(page).locator('.card')
  const words = () => preview(page).locator('.text').first().innerText()
  await choose(page, 'Longest list', '12 entries')
  await expect(cards).toHaveCount(12)
  await choose(page, 'Longest list', 'Empty')
  await expect(cards).toHaveCount(0)
  await choose(page, 'Longest list', 'As written')
  await expect(cards).toHaveCount(6)
  await choose(page, 'Length of text', 'Long text')
  await expect.poll(async () => (await words()).length).toBeGreaterThan(70)
  await choose(page, 'Language', 'Arabic words')
  await expect.poll(words).toMatch(/[\u0600-\u06ff]/)
  await choose(page, 'Direction', 'Right to left')
  await expect.poll(() => style(page, '.cards', 'direction')).toBe('rtl')
  await choose(page, 'Writing mode', 'Vertical')
  await expect.poll(() => style(page, '.cards', 'writing-mode')).toBe('vertical-rl')
  await expect(dock(page).getByRole('status')).toContainText(
    'The preview is changed. Length of text',
  )
  // The work itself is as it was.
  await expect(dock(page).getByRole('button', { name: 'Reset' })).toBeDisabled()
  await page.getByRole('button', { name: 'Show the page as written' }).click()
  await expect.poll(words).toBe('Ready in three days.')
})

test('images can be missing or too large, and the gallery holds', async ({ page }) => {
  await open(page, responsivePath('images'))
  const before = await box(page, '.photo')
  await choose(page, 'Images', 'Far too large')
  await expect
    .poll(() =>
      preview(page)
        .locator('img')
        .first()
        .evaluate((one: HTMLImageElement) => one.naturalWidth),
    )
    .toBe(2400)
  expect(await box(page, '.photo')).toEqual(before)
  await choose(page, 'Images', 'Missing')
  await expect
    .poll(() =>
      preview(page)
        .locator('img')
        .first()
        .evaluate((one: HTMLImageElement) => one.naturalWidth),
    )
    .toBe(0)
  expect((await box(page, '.item')).width).toBeCloseTo(before.width, 0)
})

test('preferences are simulated for the page only, and say so', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await open(page, responsivePath('preferences'))
  const colour = () => style(page, '.notice', 'background-color')
  const moves = () => style(page, '.dot', 'animation-name')
  await expect.poll(colour).toBe('rgb(255, 255, 255)')
  await expect.poll(moves).toBe('beat')
  await choose(page, 'Colours', 'Dark (simulated)')
  await expect.poll(colour).toBe('rgb(28, 36, 48)')
  await choose(page, 'Movement', 'Less (simulated)')
  await expect.poll(moves).toBe('none')
  await expect(dock(page).getByRole('status')).toContainText('(simulated)')
  await expect(query(page, 'prefers-color-scheme: dark')).toContainText('Applies')
  await expect(query(page, 'prefers-reduced-motion')).toContainText('Does not apply')
  // The X-Ray names the query of the code, not what stands in for it.
  const inspector = page.getByRole('region', { name: 'Inspector' })
  await expect(inspector.getByText('@media (prefers-color-scheme: dark)')).toBeAttached()
  await expect(inspector.getByText(/0\.010/)).toHaveCount(0)
  // Without a simulation the page follows the device.
  await page.getByRole('button', { name: 'Show the page as written' }).click()
  await expect.poll(colour).toBe('rgb(255, 255, 255)')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(colour).toBe('rgb(28, 36, 48)')
})

test('what the answers say about sizes is true', async ({ page }) => {
  const number = async (selector: string, name: string, nth = 0) =>
    parseFloat(await style(page, selector, name, nth))
  await open(page, responsivePath('without-queries'))
  const beside = async () => (await box(page, '.side')).y === (await box(page, '.main')).y
  await width(page, 603)
  await expect.poll(beside).toBe(false)
  await width(page, 604)
  await expect.poll(beside).toBe(true)
  await choose(page, 'Direction', 'Right to left')
  await expect
    .poll(async () => (await box(page, '.side')).x > (await box(page, '.main')).x)
    .toBe(true)

  await open(page, responsivePath('fluid-type'))
  for (const [size, result] of [
    [400, 28],
    [768, 39.04],
    [1334, 56],
    [1920, 56],
  ] as const) {
    await width(page, size)
    await expect.poll(() => number('.title', 'font-size')).toBeCloseTo(result, 1)
  }
  await open(page, responsivePath('fluid-space'))
  await expect.poll(() => number('.panel', 'padding-left')).toBeCloseTo(19.5, 1)
  await open(page, responsivePath('viewport-units'))
  await expect.poll(async () => (await box(page, '.first')).height).toBeCloseTo(675.2, 0)
  await page.getByRole('button', { name: 'Turn' }).click()
  await expect.poll(async () => (await box(page, '.first')).height).toBeCloseTo(312, 0)
  await open(page, responsivePath('container-units'))
  await expect
    .poll(
      async () =>
        (await number('.number', 'font-size')) / (await number('.number', 'font-size', 1)),
    )
    .toBeCloseTo(3, 1)
})

test('hostile HTML stays harmless when its content is tested (P11-AC05)', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Typing into the editor is tested in one browser.')
  await open(page, responsivePath('media-queries'))
  const answered: string[] = []
  page.on('response', (response) => answered.push(response.url()))
  await page.getByRole('button', { name: 'Show code' }).click()
  const run = "top.reached = document.documentElement.dataset.reached = 'yes'"
  await write(
    page,
    'HTML',
    `<style>.cards { color: red }</style><div class="cards"><p class="card">One word</p><p class="card">Two</p><img src="/icon-stolen.png" onerror="${run}"><img src="x" srcset="/set-stolen.png 1x" onerror="${run}"><script>${run}</script></div>`,
  )
  for (const [name, option] of [
    ['Length of text', 'Long text'],
    ['Language', 'German words'],
    ['Longest list', '12 entries'],
    ['Images', 'Missing'],
  ] as const) {
    await choose(page, name, option)
    await page.waitForTimeout(300)
  }
  await expect(preview(page).locator('.card')).toHaveCount(12)
  await expect(preview(page).locator('[onerror], [srcset], body script')).toHaveCount(0)
  // Neither in the frame nor in the app, where the copy is made.
  for (const root of [page.locator('html'), preview(page).locator('html')])
    expect(await root.evaluate((one) => one.dataset.reached)).toBeUndefined()
  // The frame blocks both pictures, and the app never asks for them: then there would be an answer.
  expect(answered.filter((url) => url.includes('stolen'))).toEqual([])
  expect(errors.length).toBeGreaterThan(0)
  errors = errors.filter((text) => !/stolen.*Content Security Policy/.test(text))
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', 'allow-scripts')
})

test('every page and component opens and is drawn without a fault', async ({ page }) => {
  test.setTimeout(180_000)
  for (const path of [
    ...responsivePages.map(({ id }) => responsivePath(id)),
    ...components.map(({ id }) => responsiveComponentPath(id)),
  ]) {
    await open(page, path)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBe(
      0,
    )
  }
})

for (const [scheme, mode] of [
  ['light', 'explorer'],
  ['dark', 'engineer'],
] as const)
  test(`no automated accessibility violations: ${scheme}, ${mode}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    const check = async (what: string) => {
      const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze()
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`),
        what,
      ).toEqual([])
    }
    await page.goto('/studios/responsive')
    await check('gallery')
    for (const id of ['media-queries', 'container-queries', 'fluid-type']) {
      await open(page, responsivePath(id), mode)
      await check(id)
    }
  })

test('nothing scrolls sideways on small screens, and the size stays in reach', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [720, 450],
    [1024, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await open(page, responsivePath('media-queries'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    await dock(page).getByRole('textbox', { name: 'Page width, exact value' }).focus()
    await expect(
      dock(page).getByRole('textbox', { name: 'Page width, exact value' }),
    ).toBeInViewport({ ratio: 1 })
  }
})
