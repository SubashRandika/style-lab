import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { comparisons } from '../src/content/comparisons'
import { comparisonPath } from '../src/content/comparisons/path'
import { kinds } from '../src/content/comparisons/schema'
import { store } from './bench'

const FLEX = comparisonPath('flexbox-or-grid')
type Mode = 'explorer' | 'experimenter' | 'engineer'

let errors: string[] = []
test.use({ viewport: { width: 1440, height: 1000 } })
test.beforeEach(({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // Playwright's own recording script, stopped by the frames of the list that run none.
    if (message.text().includes("Blocked script execution in 'about:srcdoc'")) return
    if (message.type() === 'error') errors.push(message.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

async function visit(page: Page, path: string, mode: Mode = 'experimenter') {
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode, code: { open: true, size: 35 } } }),
  )
  await page.goto(path)
}
async function open(page: Page, path: string, mode?: Mode) {
  await visit(page, path, mode)
  await measured(page)
}
const measured = (page: Page) =>
  expect(page.getByRole('heading', { name: 'What differs' })).toBeVisible({ timeout: 15_000 })
const kept = (page: Page) => expect(page.getByText('Your changes are kept')).toBeVisible()

const preview = (page: Page, side: 'A' | 'B') =>
  page.frameLocator(`iframe[title^="Preview ${side}"]`)
const style = (page: Page, side: 'A' | 'B', selector: string, name: string) =>
  preview(page, side)
    .locator(selector)
    .first()
    .evaluate((one, property) => getComputedStyle(one).getPropertyValue(property), name)
const both = async (page: Page, selector: string, name: string) => [
  await style(page, 'A', selector, name),
  await style(page, 'B', selector, name),
]
const section = (page: Page, title: string) =>
  // The inspector is a section as well. The one inside it comes last.
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .last()
const code = (page: Page, side: 'A' | 'B') =>
  page.getByRole('region', { name: new RegExp(`^CSS of ${side}:`) })
const undo = (page: Page) => page.getByRole('button', { name: 'Undo' })
const dock = (page: Page) => page.getByRole('region', { name: 'Values' })
const change = (page: Page, name: string) => dock(page).getByRole('button', { name, exact: true })
const together = (page: Page) => page.getByRole('switch', { name: 'Change both' })
const choose = (page: Page, side: RegExp) =>
  page.getByRole('radiogroup', { name: 'Side' }).getByRole('radio', { name: side })
async function setValue(page: Page, property: string, value: string) {
  const field = page.getByRole('textbox', { name: `${property}, exact value`, exact: true })
  await field.fill(value)
  await field.press('Enter')
}

test('the list is filtered by type and by words, and every comparison has two pictures', async ({
  page,
}) => {
  await page.goto('/studios')
  await page.getByRole('link', { name: 'Comparison Arena' }).click()
  const status = page.getByRole('main').getByRole('status')
  await expect(status).toHaveText(`${comparisons.length} comparisons`)
  await expect(page.locator('iframe')).toHaveCount(comparisons.length * 2)
  for (const { id, title } of kinds) {
    await page.getByLabel('Type').selectOption({ label: title })
    await expect(page).toHaveURL(`/studios/compare?category=${id}`)
    const count = comparisons.filter(({ kind }) => kind === id).length
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(count)
  }
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.getByLabel('Search comparisons').fill('grid flexbox')
  await expect(page).toHaveURL(/q=grid/)
  await page.getByRole('link', { name: 'Flexbox or Grid', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Flexbox or Grid')
  await measured(page)
})

test('every comparison opens with equal conditions, what differs and when each suits', async ({
  page,
}) => {
  test.setTimeout(180_000)
  await open(page, FLEX, 'explorer')
  for (const { id, title, a, b } of comparisons) {
    await page.goto(comparisonPath(id))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await measured(page)
    await expect(page.getByText('Same HTML, same page around it'), id).toBeVisible()
    const suits = section(page, 'When each one suits')
    await expect(suits.getByText(`A: ${a.name}`)).toBeVisible()
    await expect(suits.getByText(`B: ${b.name}`)).toBeVisible()
    await expect(suits.getByText('Neither is better in general.')).toBeVisible()
    // What is in the code panel is what the preview shows, letter for letter.
    for (const side of ['A', 'B'] as const) {
      const used = preview(page, side)
        .locator('head style')
        .nth(1)
        .evaluate((one) => one.textContent)
      const shown = await code(page, side)
        .locator('pre code')
        .evaluateAll((lines) => lines.map((line) => line.textContent).join('\n'))
      expect(shown.replace(/^ $/gm, ''), `${id} ${side}`).toBe(await used)
    }
    // Both pages are the same, so a landmark in one of them would be there twice.
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((one) => `${id} ${one.id}: ${one.nodes[0]!.html}`)).toEqual([])
  }
})

test('one change goes to both sides, and one undo takes it back from both', async ({ page }) => {
  await open(page, FLEX)
  await kept(page)
  await change(page, 'gap of .list').click()
  await expect(page.getByText('Changes only A.').first()).toBeVisible()
  await setValue(page, 'gap', '20')
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['20px', '12px'])

  await together(page).press('Space')
  // Beside the control, and beside the field for any other value.
  await expect(
    page.getByText('Changes A and B. B has 12px now, and gets the same').first(),
  ).toBeVisible()
  // Turning it on changes nothing yet.
  expect(await both(page, '.list', 'column-gap')).toEqual(['20px', '12px'])
  await setValue(page, 'gap', '30')
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['30px', '30px'])
  await expect(code(page, 'A')).toContainText('gap: 30px')
  await expect(code(page, 'B')).toContainText('gap: 30px')
  await undo(page).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['20px', '12px'])
  await page.getByRole('button', { name: 'Redo' }).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['30px', '30px'])

  await together(page).press('Space')
  await choose(page, /^B/).check()
  await setValue(page, 'gap', '5')
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['30px', '5px'])
  // The last change was in B, so that is what Undo takes back, whatever is selected.
  await choose(page, /^A/).check()
  await undo(page).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['30px', '30px'])
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['12px', '12px'])
  await undo(page).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['30px', '30px'])
})

test('a drag on both sides is one step', async ({ page }) => {
  await open(page, FLEX)
  await kept(page)
  await together(page).press('Space')
  await change(page, 'gap of .list').click()
  const slider = page.getByRole('slider', { name: 'gap' })
  const thumb = (await slider.locator('xpath=../..').boundingBox())!
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2)
  await page.mouse.down()
  for (const by of [10, 25, 40])
    await page.mouse.move(thumb.x + thumb.width / 2 + by, thumb.y + thumb.height / 2)
  await page.mouse.up()
  await expect.poll(async () => (await both(page, '.list', 'column-gap'))[0]).not.toBe('12px')
  const [a, b] = await both(page, '.list', 'column-gap')
  expect(b).toBe(a)
  await undo(page).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['12px', '12px'])
})

test('a change that fits one side says so before it is made, and goes only there', async ({
  page,
}) => {
  await open(page, FLEX)
  await kept(page)
  await together(page).press('Space')
  await change(page, 'grid-template-columns of .list').click()
  await expect(
    page
      .getByText('Changes only B. In A it would do nothing: grid-template-columns only affects')
      .first(),
  ).toBeVisible()
  // The rule is the one that changes, and that is not on the selected side.
  await expect(choose(page, /^A/)).toBeChecked()
  await expect(dock(page).getByRole('group', { name: 'The rule you are changing' })).toContainText(
    'display: grid',
  )
  await expect(section(page, 'What happened in B')).toContainText('The grid has 2 columns')
  const before = await code(page, 'A').textContent()
  await page.getByRole('button', { name: /^Add/ }).first().click()
  await expect(code(page, 'B')).toContainText(/minmax\(120px, 1fr\)\) 1fr/)
  expect(await code(page, 'A').textContent()).toBe(before)
})

test('what differs is listed with measured numbers and numbered in both previews', async ({
  page,
}) => {
  await open(page, FLEX)
  const list = section(page, 'What differs')
  await expect(list.getByText('1 of 6 elements has another place or size.')).toBeVisible()
  const row = list.getByRole('row').nth(1)
  const [a, b] = await Promise.all(
    (['A', 'B'] as const).map((side) =>
      preview(page, side)
        .locator('.card')
        .last()
        .evaluate((one) => one.getBoundingClientRect().width),
    ),
  )
  const px = (value: number) => `${Math.round(value * 10) / 10} ×`
  await expect(row).toContainText('1li.cardAdvice')
  await expect(row).toContainText(px(a!))
  await expect(row).toContainText(px(b!))
  // The numbers are drawn where learner CSS cannot reach, so only a picture shows them.
  const frame = page.locator('iframe[title^="Preview B"]')
  const numbered = await frame.screenshot()
  await page.getByRole('switch', { name: 'Number what differs' }).press('Space')
  await expect.poll(async () => numbered.equals(await frame.screenshot())).toBe(false)
  // Lines that only one side has are marked with a sign and in words, not only with a colour.
  await expect(code(page, 'A').getByText('≠')).toHaveCount(4)
  await expect(code(page, 'A').getByText('Differs:').first()).toBeAttached()
})

test('both sides are measured at five widths, and again after a change', async ({ page }) => {
  await open(page, FLEX)
  await kept(page)
  const widths = section(page, 'Across widths')
  await expect(
    widths.getByText('Boxes differ at 320px, 480px and 640px. At 800px and 1024px'),
  ).toBeVisible({ timeout: 20_000 })
  await expect(widths.getByRole('row')).toHaveCount(6)
  await together(page).press('Space')
  await change(page, 'gap of .list').click()
  await setValue(page, 'gap', '60')
  // Now five cards need 840px and the padding of the page.
  await expect(widths.getByRole('row').filter({ hasText: '800px' })).not.toContainText('none', {
    timeout: 20_000,
  })
})

test('both pages scroll together, whichever one is scrolled', async ({ page }) => {
  await open(page, comparisonPath('fixed-or-sticky'))
  const top = (side: 'A' | 'B') =>
    preview(page, side)
      .locator('html')
      .evaluate((root) => root.scrollTop)
  const scroll = (side: 'A' | 'B', to: number) =>
    preview(page, side)
      .locator('html')
      .evaluate((root, value) => root.scrollTo(0, value), to)
  await scroll('A', 150)
  await expect.poll(() => top('B')).toBe(150)
  await scroll('B', 60)
  await expect.poll(() => top('A')).toBe(60)
  // The page with the fixed bar is shorter. It stops at its end and does not pull the other back.
  await scroll('B', 10_000)
  const end = await top('B')
  await expect.poll(() => top('A')).toBeGreaterThan(60)
  await expect(page.getByText('One page cannot scroll as far as the other')).toBeVisible()
  expect(await top('B')).toBe(end)
  expect(await top('A')).toBeLessThan(end)
})

test('nothing moves before it is asked for, and then both start together', async ({ page }) => {
  await open(page, comparisonPath('transition-or-animation'))
  await expect(page.getByText('They only differ while something moves.')).toBeVisible()
  const running = (side: 'A' | 'B') =>
    preview(page, side)
      .locator('.toast')
      .evaluate((one) => one.getAnimations().map((animation) => animation.constructor.name))
  expect([await running('A'), await running('B')]).toEqual([[], []])
  // Each page writes down when a movement started, so that a slow computer cannot miss it. The page
  // listens, not the message, because playing again puts a new message there.
  for (const side of ['A', 'B'] as const)
    await preview(page, side)
      .locator('.toast')
      .evaluate(() => {
        const here = window as unknown as { starts: number[] }
        here.starts = []
        for (const event of ['transitionrun', 'animationstart'])
          document.addEventListener(event, () => here.starts.push(Date.now()))
      })
  const starts = (side: 'A' | 'B') =>
    preview(page, side)
      .locator('.toast')
      .evaluate(() => (window as unknown as { starts: number[] }).starts)
  const play = page.getByRole('button', { name: 'Play again' })
  let before = 0
  for (let i = 0; i < 2; i++) {
    await play.click()
    for (const side of ['A', 'B'] as const)
      await expect.poll(async () => (await starts(side)).at(-1) ?? 0).toBeGreaterThan(before)
    await expect.poll(() => both(page, '.toast', 'opacity')).toEqual(['1', '1'])
    const [a, b] = [(await starts('A')).at(-1)!, (await starts('B')).at(-1)!]
    expect(Math.abs(a - b)).toBeLessThan(500)
    before = Math.max(a, b)
  }
  await page.getByRole('button', { name: 'Take it back' }).click()
  await expect.poll(() => both(page, '.toast', 'opacity')).toEqual(['0', '0'])
})

test('with less motion both sides go straight to the end', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, comparisonPath('transition-or-animation'))
  await expect(page.getByText('Your device asks for less motion')).toBeVisible()
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect.poll(() => both(page, '.toast', 'opacity')).toEqual(['1', '1'])
  for (const side of ['A', 'B'] as const)
    expect(
      await preview(page, side)
        .locator('.toast')
        .evaluate((one) => one.getAnimations().length),
    ).toBe(0)
})

test('both sides are kept, also as a named copy', async ({ page }) => {
  await open(page, FLEX)
  await kept(page)
  await change(page, 'gap of .list').click()
  await setValue(page, 'gap', '20')
  await choose(page, /^B/).check()
  await setValue(page, 'gap', '40')
  const now = ['20px', '40px']
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(now)
  await page.getByRole('button', { name: 'Save a copy' }).click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Two gaps')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('Saved “Two gaps”.')).toBeVisible()
  await page.reload()
  await measured(page)
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(now)
  // The copy stays as it was when the work goes on.
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['12px', '12px'])
  await page.goto('/lab')
  await expect(page.getByText('Flexbox or Grid, changed')).toBeVisible()
  await page.getByRole('link', { name: 'Two gaps' }).click()
  await expect(page.getByText('This is your copy “Two gaps”')).toBeVisible()
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(now)
})

test('work on a component is compared with the original, and stays the same work', async ({
  page,
}) => {
  await visit(page, '/studios/components/pricing-table?property=font-size')
  await expect(page.getByText('Size on screen')).toBeAttached()
  await kept(page)
  await page
    .getByRole('radiogroup', { name: 'Elements' })
    .getByRole('radio', { name: /p\.price/ })
    .first()
    .check()
  await setValue(page, 'font-size', '50')
  await page.getByRole('link', { name: 'Compare with the original' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Pricing table, before and after',
  )
  await measured(page)
  await kept(page)
  const [before, after] = await both(page, '.price', 'font-size')
  expect(after).toBe('50px')
  expect(before).not.toBe('50px')
  await expect(section(page, 'What differs').getByText('p.price').first()).toBeVisible()
  // After is the one that changes, and it is still the same work in the Studio.
  await expect(choose(page, /^B: After/)).toBeChecked()
  await code(page, 'B').getByRole('button', { name: 'Reset B' }).click()
  await expect.poll(() => style(page, 'B', '.price', 'font-size')).toBe(before)
  await undo(page).click()
  await page.getByRole('link', { name: 'Back to Pricing table' }).click()
  // The Arena shows “Size on screen” too, so only the title says that the page has changed.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pricing table')
  await expect(page.getByText('Size on screen')).toBeAttached()
  await expect
    .poll(() =>
      page
        .frameLocator('iframe')
        .locator('.price')
        .first()
        .evaluate((one) => getComputedStyle(one).fontSize),
    )
    .toBe('50px')
})

const record = { version: 1, name: null, created: 1, modified: 1 }

test('work saved before there was a second side still opens', async ({ page }) => {
  await page.goto('/help')
  const css = '.card {\n  width: 280px;\n  padding: 33px;\n}'
  await store(page, {
    ...record,
    id: 'copy:1',
    property: 'padding',
    name: 'Old',
    html: '<article class="card">Old work</article>',
    css,
  })
  await visit(page, '/lab')
  const link = page.getByRole('link', { name: 'Old', exact: true })
  await expect(link).toHaveAttribute('href', /^\/lab\/padding\?saved=/)
  await link.click()
  await expect(page.frameLocator('iframe').getByText('Old work')).toBeVisible()
  // It can be compared as well. Its HTML is another one, and the Arena says so.
  await page.getByRole('link', { name: 'Compare with the original' }).click()
  await measured(page)
  await expect(preview(page, 'B').getByText('Old work')).toBeVisible()
  await expect(page.getByText('The HTML of the two sides is not the same.')).toBeVisible()
  await expect.poll(() => style(page, 'B', '.card', 'padding-top')).toBe('33px')
})

test('each mode shows its own amount', async ({ page }) => {
  await open(page, comparisonPath('media-or-container-query'), 'explorer')
  await expect(page.getByRole('heading', { name: 'When each one suits' })).toBeVisible()
  for (const title of [
    'What you can change',
    'Try changing',
    'Across widths',
    'Rules that apply in A',
  ])
    await expect(page.getByRole('heading', { name: title })).toHaveCount(0)
  await expect(together(page)).toHaveCount(0)
  const mode = (name: string) =>
    page.getByRole('radiogroup', { name: /mode/i }).first().getByRole('radio', { name }).check()
  await mode('Experimenter')
  await expect(page.getByRole('heading', { name: 'Across widths' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Rules that apply in A' })).toHaveCount(0)
  await mode('Engineer')
  await expect(section(page, 'Rules that apply in A')).toContainText('@media (min-width: 380px)')
  await expect(section(page, 'Rules that apply in B')).toContainText(
    '@container (min-width: 200px)',
  )
  await expect(page.getByRole('heading', { name: 'Computed differences' })).toBeVisible()
  // A container query that is not true for the selected element is not listed.
  await page.getByRole('button', { name: /Selected element/ }).click()
  await page.getByRole('option', { name: 'article.card' }).last().click()
  await expect(section(page, 'Rules that apply in A')).toContainText('@media')
  await expect(section(page, 'Rules that apply in B')).not.toContainText('@container')
})

test('an explanation says when it is about the sides as they started', async ({ page }) => {
  await open(page, FLEX)
  await kept(page)
  await expect(page.getByText('This is about both sides as they start.')).toHaveCount(0)
  await change(page, 'gap of .list').click()
  await setValue(page, 'gap', '20')
  await expect(page.getByText('You have changed A since then.')).toBeVisible()
})

test('each side can be edited, copied and reset on its own', async ({ page, browserName }) => {
  await open(page, FLEX)
  await kept(page)
  await code(page, 'B').getByRole('button', { name: 'Edit B' }).click()
  const editor = code(page, 'B').locator('.monaco-editor').first()
  await expect(editor).toBeVisible({ timeout: 20_000 })
  await editor.click()
  const mac = await page.evaluate(() => navigator.userAgent.includes('Mac'))
  await page.keyboard.press(mac ? 'Meta+ArrowDown' : 'Control+End')
  await page.keyboard.type('\n.card { color: rgb(1, 2, 3)')
  await expect.poll(() => both(page, '.card', 'color')).toEqual(['rgb(28, 36, 48)', 'rgb(1, 2, 3)'])
  // The suggestions of the editor can lie over the button.
  await page.keyboard.press('Escape')
  await code(page, 'B').getByRole('button', { name: 'Reset B' }).click()
  await expect.poll(() => style(page, 'B', '.card', 'color')).toBe('rgb(28, 36, 48)')
  if (browserName === 'chromium') {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await code(page, 'A').getByRole('button', { name: 'Copy A' }).click()
    await expect(code(page, 'A').getByRole('status')).toHaveText('Copied.')
    expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '')).toBe(
      comparisons.find(({ id }) => id === 'flexbox-or-grid')!.a.css,
    )
  }
})

test('on a phone one preview shows at a time and the code is one below the other', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, FLEX)
  await kept(page)
  await expect(preview(page, 'A').getByText('Advice')).toBeVisible()
  await expect(page.locator('iframe[title^="Preview B"]')).toBeHidden()
  await choose(page, /^B/).check()
  await expect(page.locator('iframe[title^="Preview B"]')).toBeVisible()
  await expect(page.locator('iframe[title^="Preview A"]')).toBeHidden()
  expect((await page.locator('iframe[title^="Preview B"]').boundingBox())!.height).toBeGreaterThan(
    200,
  )
  const [a, b] = [(await code(page, 'A').boundingBox())!, (await code(page, 'B').boundingBox())!]
  expect(b.y).toBeGreaterThanOrEqual(a.y + a.height)
  expect(b.x).toBe(a.x)
  const wider = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(wider).toBeLessThanOrEqual(0)
})

test('everything works with the keyboard alone', async ({ page }) => {
  await open(page, FLEX)
  await kept(page)
  const reach = async (name: string, role: 'switch' | 'button' | 'radio') => {
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab')
      const found = await page
        .getByRole(role, { name })
        .first()
        .evaluate((one) => one === document.activeElement || one.contains(document.activeElement))
      if (found) return
    }
    throw new Error(`Tab never reached ${name}`)
  }
  await reach('A: Flexbox', 'radio')
  await page.keyboard.press('ArrowRight')
  await expect(choose(page, /^B/)).toBeChecked()
  await reach('Change both', 'switch')
  await page.keyboard.press('Space')
  await expect(together(page)).toBeChecked()
  await reach('gap of .list', 'button')
  await page.keyboard.press('Enter')
  // Focus goes to the control that was asked for.
  await expect(page.getByRole('slider', { name: 'gap' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['13px', '13px'])
  await page.keyboard.press('Control+z')
  await expect.poll(() => both(page, '.list', 'column-gap')).toEqual(['12px', '12px'])
})

test('what is worth changing opens right below the two papers, one at a time', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, FLEX)
  await kept(page)
  const button = change(page, 'gap of .list')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(dock(page).getByRole('slider', { name: 'gap' })).toBeFocused()
  await expect(
    dock(page).getByRole('group', { name: 'The rule you are changing' }).locator('mark'),
  ).toHaveText('12px')
  const papers = await page.getByRole('region', { name: 'Preview' }).boundingBox()
  expect((await dock(page).boundingBox())!.y).toBeGreaterThanOrEqual(papers!.y + papers!.height)

  // The whole list stays in the panel. What is opened there closes the one in the dock.
  const panel = page.getByRole('region', { name: 'Inspector' })
  await expect(panel.getByRole('heading', { name: 'What you can change' })).toBeVisible()
  await panel.getByRole('button', { name: /^padding/ }).click()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('heading', { name: /^What happened|^Why nothing/ })).toHaveCount(1)
  await button.click()
  await expect(panel.getByRole('button', { name: /^padding/ })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  // Another element is selected, so its control is no longer for what the button names.
  await preview(page, 'A')
    .locator('.card')
    .first()
    .click({ position: { x: 3, y: 3 } })
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(dock(page).getByRole('slider')).toHaveCount(0)
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await button.click()
  await expect(dock(page).getByRole('slider')).toHaveCount(0)
})

test('the control that opens is in view, and what it does moves nothing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, FLEX)
  const inPage = () =>
    dock(page).evaluate((one) => Math.round(one.getBoundingClientRect().top + scrollY))
  await expect(page.getByText('Open a property to read here')).toBeVisible()
  const before = await inPage()
  await change(page, 'gap of .list').click()
  await expect(page.getByRole('heading', { name: 'What happened in A' })).toBeVisible()
  expect(await inPage()).toBe(before)
  // The handle, because the input inside it is visually hidden.
  await expect(
    dock(page).getByRole('slider', { name: 'gap' }).locator('xpath=../..'),
  ).toBeInViewport({ ratio: 1 })
})

for (const { id, tries } of comparisons.filter((one) => one.tries.length > 0))
  test(`everything worth changing gets the focus and stays in the list: ${id}`, async ({
    page,
  }) => {
    await open(page, comparisonPath(id))
    for (const { on, property } of tries) {
      await change(page, `${property} of ${on}`).click()
      // Another element can have another kind of control, so the focus has to be there to stay.
      await kept(page)
      await page.waitForTimeout(300)
      const place = await dock(page).evaluate((one) => {
        const row = one.querySelector('ul')!
        const now = document.activeElement
        return one.contains(now) && !row.contains(now) ? 'control' : (now?.outerHTML ?? '')
      })
      expect(place, `${property} of ${on}`).toBe('control')
      await expect(change(page, `${property} of ${on}`)).toHaveAttribute('aria-expanded', 'true')
      await expect(dock(page).getByRole('group', { name: 'The rule you are' })).toContainText(on)
      // Its facts, its lesson and any typed value are in the panel, as for every other property.
      const list = section(page, 'What you can change')
      await expect(list.getByText('You chose this one.')).toBeVisible()
      await expect(list.locator('li').first()).toContainText(property)
    }
  })

test('a comparison with nothing to try has no dock', async ({ page }) => {
  await open(page, comparisonPath('transition-or-animation'))
  await expect(dock(page)).toHaveCount(0)
  await expect(
    page.getByRole('region', { name: 'Preview' }).getByRole('button', { name: 'Undo' }),
  ).toBeVisible()
})

test('nothing can be opened before both sides are measured', async ({ page }) => {
  // The page of the preview arrives, but its script never answers.
  await page.addInitScript(() => {
    if (self === top)
      addEventListener('message', (event) => event.stopImmediatePropagation(), { capture: true })
  })
  await visit(page, FLEX)
  await expect(change(page, 'gap of .list')).toBeDisabled()
})

test('only a press brings the focus into the control', async ({ page }) => {
  await open(page, FLEX)
  await change(page, 'gap of .list').click()
  const slider = dock(page).getByRole('slider', { name: 'gap' })
  await expect(slider).toBeFocused()
  // Back from Explorer the control is there again, but the focus stays with the modes.
  const mode = page.getByRole('radiogroup', { name: 'Learning mode' })
  await mode.getByRole('radio', { name: 'Experimenter' }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(dock(page)).toHaveCount(0)
  await page.keyboard.press('ArrowRight')
  await expect(slider).toBeAttached()
  await expect(mode.getByRole('radio', { name: 'Experimenter' })).toBeFocused()
  // The control belongs to the list, so it goes when a card is chosen, and the button brings it back.
  await page.getByRole('button', { name: /Selected element/ }).click()
  await page.getByRole('option', { name: 'li.card' }).first().click()
  await expect(slider).toHaveCount(0)
  await change(page, 'gap of .list').click()
  await expect(slider).toBeFocused()
})

test('a beginner and somebody comparing their own work have no dock', async ({ page }) => {
  await open(page, FLEX, 'explorer')
  const bar = page.getByRole('region', { name: 'Preview' })
  await expect(dock(page)).toHaveCount(0)
  await expect(bar.getByRole('button', { name: 'Undo' })).toBeVisible()
  await page
    .getByRole('radiogroup', { name: /mode/i })
    .first()
    .getByRole('radio', { name: 'Experimenter' })
    .check()
  await expect(dock(page)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(1)
  await page.goto('/studios/compare/before-and-after?of=component%3Apricing-table')
  await measured(page)
  await expect(dock(page)).toHaveCount(0)
  await expect(bar.getByRole('button', { name: 'Undo' })).toBeVisible()
})

for (const mode of ['explorer', 'experimenter'] as const)
  test(`on a phone the bar is folded, and never scrolls sideways: ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, FLEX, mode)
    const bar = page.getByRole('region', { name: 'Preview' })
    const inside = () =>
      bar.evaluate((one) =>
        [...one.querySelectorAll('*')].every((part) => {
          const { width, right } = part.getBoundingClientRect()
          const scrolls = getComputedStyle(part).overflowX === 'auto'
          return (
            width === 0 ||
            (right <= innerWidth && !(scrolls && part.scrollWidth > part.clientWidth))
          )
        }),
      )
    await expect(choose(page, /^B/)).toBeVisible()
    await expect(bar.getByRole('switch', { name: 'X-Ray' })).toBeVisible()
    for (const name of ['Set width', 'Number what differs'])
      await expect(bar.getByRole('switch', { name })).toBeHidden()
    expect(await inside()).toBe(true)
    expect(
      (await page.locator('iframe[title^="Preview A"]').boundingBox())!.height,
    ).toBeGreaterThan(180)
    await bar.getByRole('button', { name: 'More' }).click()
    for (const name of ['Set width', 'Number what differs'])
      await expect(bar.getByRole('switch', { name })).toBeVisible()
    expect(await inside()).toBe(true)
  })

test('search and lessons lead to the comparisons', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').or(page.getByRole('searchbox')).first().fill('flexbox vs grid')
  await expect(page.getByRole('option').first()).toContainText('Flexbox or Grid')
  await visit(page, '/learn/flexbox/gap')
  await expect(page.getByText('Size on screen')).toBeAttached()
  await page.getByRole('tab', { name: /Why$/ }).click()
  await page.getByRole('link', { name: 'margin or gap, in the Comparison Arena' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('margin or gap')
})

test('an address without work explains how to get here', async ({ page }) => {
  await page.goto('/studios/compare/before-and-after?of=nothing')
  await expect(page.getByText('choose “Compare with the original”')).toBeVisible()
})

for (const colorScheme of ['light', 'dark'] as const)
  test(`no automated accessibility violations: ${colorScheme}`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.emulateMedia({ colorScheme })
    for (const [path, width] of [
      [FLEX, 1440],
      [comparisonPath('transition-or-animation'), 390],
      ['/studios/compare', 1440],
    ] as const) {
      await page.setViewportSize({ width, height: 900 })
      if (path === '/studios/compare') await page.goto(path)
      else {
        await open(page, path, 'engineer')
        await kept(page)
      }
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(violations.map((one) => `${one.id}: ${one.nodes[0]!.html}`)).toEqual([])
    }
  })
