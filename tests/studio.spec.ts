import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { baseOf, components } from '../src/content/components'
import { componentPath } from '../src/content/components/path'
import { categories } from '../src/content/components/schema'
import { bench, resize, show, start } from './bench'
import { pixels } from './lesson'

const PRICING = componentPath('pricing-table')
type Mode = 'explorer' | 'experimenter' | 'engineer'

let errors: string[] = []
test.beforeEach(async ({ page }) => {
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
    JSON.stringify({ version: 1, state: { mode, code: { open: true, size: 35 } } }),
  )
  await page.goto(path)
  await measured(page)
}
const measured = (page: Page) =>
  expect(page.getByText('Size on screen')).toBeAttached({ timeout: 15_000 })
const preview = (page: Page) => page.frameLocator('iframe')
const tree = (page: Page) => page.getByRole('radiogroup', { name: 'Elements' })
const element = (page: Page, name: string | RegExp) => tree(page).getByRole('radio', { name })
const listed = (page: Page) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'What you can change' }) })
    .locator('li > button')
const property = (page: Page, name: string) =>
  listed(page).and(page.getByRole('button', { name: new RegExp(`^${name} `) }))
const css = (page: Page) => page.getByRole('tabpanel').locator('pre').first()
const size = (page: Page, selector: string, nth = 0) =>
  preview(page)
    .locator(selector)
    .nth(nth)
    .evaluate((one) => getComputedStyle(one).fontSize)
const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
async function setSize(page: Page, value: string) {
  await field(page, 'font-size, exact value').fill(value)
  await field(page, 'font-size, exact value').press('Enter')
}
const kept = (page: Page) => expect(page.getByText('Your changes are kept')).toBeVisible()

test('every component fits its page at every width, and its elements can be measured', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await start(page)
  for (const width of [320, 390, 768, 1024, 1440]) {
    await resize(page, width)
    for (const { id, html, css, wide, start: target } of components) {
      const { elements, target: found } = await show(page, {
        html,
        css,
        base: baseOf({ wide }),
        target,
      })
      const extra = await bench(page)
        .locator(':root')
        .evaluate((root) => root.scrollWidth - root.clientWidth)
      expect.soft(extra, `${id} at ${width}`).toBeLessThanOrEqual(0)
      expect.soft(found?.rect.width, `${id} at ${width}`).toBeGreaterThan(0)
      expect.soft(elements.length, id).toBeGreaterThan(3)
    }
  }
})

test('no automated accessibility violations inside a component', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'The markup is the same in every browser')
  for (const { id, title, html, css, wide } of components) {
    await page.setContent(
      `<!doctype html><html lang="en"><title>${title}</title><style>${baseOf({ wide })}${css}</style>${html}`,
    )
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect
      .soft(
        violations.map((one) => `${one.id}: ${one.nodes[0]!.html}`),
        id,
      )
      .toEqual([])
  }
})

test('every component opens in the Studio without a mistake, with properties to change', async ({
  page,
}) => {
  test.setTimeout(150_000)
  await open(page, componentPath(components[0]!.id))
  for (const { id, title, start: selector } of components) {
    await page.goto(componentPath(id))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await measured(page)
    await expect(tree(page).getByRole('radio', { checked: true })).toHaveAccessibleName(
      new RegExp(`\\${selector}([. ]|$)`),
    )
    expect(await listed(page).count(), id).toBeGreaterThan(4)
    await expect(page.getByText(/does not apply|never closed/)).toHaveCount(0)
  }
})

test('the library is filtered by category and by words, and the filters are in the address', async ({
  page,
}) => {
  await page.goto('/studios')
  await page.getByRole('link', { name: 'Real-World Studio' }).click()
  const status = page.getByRole('main').getByRole('status')
  await expect(status).toHaveText(`${components.length} components`)
  // One picture for each, and only those on screen have been loaded.
  await expect(page.locator('iframe')).toHaveCount(components.length)
  await expect(page.frameLocator('iframe').first().getByText('Northwind')).toBeVisible()
  for (const { id, title } of categories) {
    await page.getByLabel('Category').selectOption({ label: title })
    await expect(page).toHaveURL(`/studios/components?category=${id}`)
    const count = components.filter(({ category }) => category === id).length
    await expect(status).toHaveText(`${count} components`)
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(count)
  }
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByLabel('Search components')).toBeFocused()
  await page.keyboard.type('pricing')
  await expect(status).toHaveText('1 component')
  await page.reload()
  await expect(status).toHaveText('1 component')
  await expect(page.getByLabel('Search components')).toHaveValue('pricing')
  await page.getByLabel('Search components').fill('zzz')
  await expect(page.getByText('No component matches.')).toBeVisible()
  await page.getByLabel('Search components').fill('pricing')
  await page.getByRole('link', { name: 'Pricing table' }).click()
  await expect(page).toHaveURL(new RegExp(`^[^?]+${PRICING}`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pricing table')
})

test('the main search finds a component', async ({ page }) => {
  await page.goto('/lab')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  await page.getByRole('searchbox').fill('kanban')
  await expect(page.getByRole('option').first()).toContainText('Kanban board')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(componentPath('kanban-board')))
})

test('a click selects an element, and a change goes into its own rule', async ({ page }) => {
  await open(page, PRICING)
  await kept(page)
  await preview(page)
    .locator('.price')
    .nth(1)
    .click({ position: { x: 9, y: 20 } })
  await expect(element(page, /p\.price/).nth(1)).toBeChecked()
  await expect(page.getByText('which applies to 3 elements')).toBeVisible()
  await property(page, 'font-size').click()
  await setSize(page, '50')
  for (const nth of [0, 1, 2]) await expect.poll(() => size(page, '.price', nth)).toBe('50px')
  await expect(property(page, 'font-size')).toContainText('50px')
  await expect(page.getByText('The letters are 50px in size').first()).toBeVisible()
  await expect(css(page)).toContainText('font-size: 50px;')
  // The code shows the rule that is being changed.
  await expect(css(page).locator('mark')).toHaveText('.price')
  await expect(css(page).locator('mark')).toBeInViewport()
})

test('one rule is reset without touching another, and everything returns to the original', async ({
  page,
}) => {
  await open(page, PRICING)
  await kept(page)
  const original = await css(page).textContent()
  const reset = page.getByRole('button', { name: 'Reset this rule' })
  await element(page, /p\.price/)
    .first()
    .check()
  await expect(reset).toBeDisabled()
  await property(page, 'font-size').click()
  await setSize(page, '50')
  await expect(reset).toBeEnabled()
  await element(page, /h2\.name/)
    .first()
    .check()
  await expect(reset).toBeDisabled()
  await setSize(page, '30')
  await expect.poll(() => size(page, '.name')).toBe('30px')
  await reset.click()
  await expect.poll(() => size(page, '.name')).toBe('18px')
  expect(await size(page, '.price')).toBe('50px')
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(css(page)).toHaveText(original!)
  await expect.poll(() => size(page, '.price')).toBe('34px')
})

test('when several rules apply, the one to change can be chosen', async ({ page }) => {
  await open(page, PRICING)
  await kept(page)
  await preview(page).locator('.choose').nth(1).click()
  await expect(page.getByText('Changes go into the rule .choose, which')).toBeVisible()
  await page.getByRole('button', { name: /Rule to change/ }).click()
  await page.getByRole('option', { name: '.best .choose' }).click()
  await expect(page.getByText('Changes go into the rule .best .choose, which')).toBeVisible()
  // Neither rule has a size of its own, so the unit comes first.
  await property(page, 'font-size').click()
  const units = page.getByRole('radiogroup', { name: 'font-size, unit or keyword' })
  await expect(units.getByRole('radio', { name: 'not set' })).toBeChecked()
  await units.getByRole('radio', { name: 'px' }).check()
  await setSize(page, '22')
  await expect.poll(() => size(page, '.choose', 1)).toBe('22px')
  expect(await size(page, '.choose', 0)).toBe('16px')
})

const inspector = (page: Page) => page.getByRole('region', { name: 'Inspector' })

test('the panel goes from the element to its properties, and then to the X-Ray', async ({
  page,
}) => {
  await open(page, PRICING, 'engineer')
  await page.getByRole('switch', { name: 'X-Ray' }).press('Space')
  const titles = inspector(page).getByRole('heading', { level: 3 })
  await expect(titles).toHaveText([
    'Elements',
    'Selected element',
    'What you can change',
    'Type any value',
    'X-Ray',
    'Rules that apply',
    'Computed styles',
  ])
})

test('there is no dock, so its buttons are above the preview and the outcome is below it', async ({
  page,
}) => {
  await open(page, PRICING)
  await expect(page.getByRole('region', { name: 'Values' })).toHaveCount(0)
  const bar = page.getByRole('region', { name: 'Preview' })
  for (const name of ['Undo', 'Redo', 'Reset', 'Hide code'])
    await expect(bar.getByRole('button', { name, exact: true })).toBeVisible()
  const outcome = page.getByText('Open a property to read here')
  const [above, below] = [await bar.boundingBox(), await outcome.boundingBox()]
  expect(below!.y).toBeGreaterThanOrEqual(above!.y + above!.height)
})

test('choosing an element brings its properties into view, and leaves the focus where it is', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, PRICING)
  await kept(page)
  const panel = page.getByRole('group', { name: 'Inspector content' })
  const opened = listed(page).and(page.locator('[aria-expanded=true]'))
  await element(page, /p\.price/)
    .first()
    .check()
  // From below, in the preview.
  await property(page, 'font-size').click()
  await panel.evaluate((one) => one.scrollTo(0, one.scrollHeight))
  await preview(page)
    .locator('.price')
    .nth(1)
    .click({ position: { x: 9, y: 20 } })
  await expect(element(page, /p\.price/).nth(1)).toBeChecked()
  await expect(opened).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('textbox', { name: 'font-size, exact value' })).toBeInViewport()
  // It is still on what was pressed last.
  await expect(property(page, 'font-size')).toBeFocused()

  // With the arrow keys the chosen name stays in view as well, also in a low window.
  await page.setViewportSize({ width: 1366, height: 650 })
  await element(page, /p\.price/)
    .nth(1)
    .focus()
  for (let press = 0; press < 3; press++) {
    await page.keyboard.press('ArrowDown')
    const chosen = tree(page).getByRole('radio', { checked: true })
    await expect(chosen).toBeFocused()
    await expect(inspector(page).getByText('Changes go into the rule')).toBeAttached()
    await expect(chosen).toBeInViewport({ ratio: 1 })
  }
})

for (const late of [0, 400])
  test(`at 200% zoom the list of elements above the preview stays in view after choosing, answer ${late}ms late`, async ({
    page,
  }) => {
    // On a slow computer the preview answers after the list has the focus again.
    await page.addInitScript((late) => {
      if (self === top || !late) return
      const post = MessagePort.prototype.postMessage
      MessagePort.prototype.postMessage = function (message: unknown) {
        setTimeout(() => post.call(this, message), late)
      }
    }, late)
    // 1440 by 900 at 200%. The bar is not sticky there.
    await page.setViewportSize({ width: 720, height: 450 })
    await open(page, PRICING)
    const list = page.getByRole('button', { name: /Selected element/ })
    await list.focus()
    await page.keyboard.press('Enter')
    await page.getByRole('option', { name: 'p.price' }).first().press('Enter')
    await expect(inspector(page).getByText('Changes go into the rule')).toBeAttached()
    await page.waitForTimeout(500 + late)
    await expect(list).toBeFocused()
    await expect(list).toBeInViewport({ ratio: 1 })
  })

test('the page does not move by itself when a link opens an element', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, `${PRICING}?at=0.1.2&property=font-size`)
  await kept(page)
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('the code shows the rule of the chosen element, and the page stays where it is', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await open(page, PRICING)
  await kept(page)
  const mark = css(page).locator('mark')
  const shown = () =>
    mark.evaluate((one) => {
      const box = one.closest('[role=group]')!.getBoundingClientRect()
      const { top, bottom } = one.getBoundingClientRect()
      return top >= box.top && bottom <= box.bottom
    })
  for (const [name, rule] of [
    [/p\.about/, '.about'],
    [/p\.price/, '.price'],
    [/p\.about/, '.about'],
  ] as const) {
    await element(page, name).first().check()
    await expect(mark).toHaveText(rule)
    await expect.poll(shown).toBe(true)
    expect(await page.evaluate(() => scrollY)).toBe(0)
  }
})

test('the chosen element is marked in yellow, with dark text', async ({ page }) => {
  await open(page, PRICING)
  const row = tree(page)
    .locator('label')
    .filter({ has: page.getByRole('radio', { checked: true }) })
  const look = () =>
    row.evaluate((one) => {
      const { backgroundColor } = getComputedStyle(one)
      return [
        backgroundColor,
        ...[...one.querySelectorAll('code, span')].map((part) => getComputedStyle(part).color),
      ]
    })
  for (const [colorScheme, name] of [
    ['light', /p\.about/],
    ['dark', /p\.price/],
  ] as const) {
    await page.emulateMedia({ colorScheme })
    await element(page, name).first().check()
    const [background, ...text] = await look()
    expect(background).toBe('rgb(255, 210, 31)')
    expect(new Set(text)).toEqual(new Set(['rgb(25, 21, 0)']))
  }
})

test('the pointer on a name outlines the element in the preview', async ({ page }) => {
  await open(page, PRICING)
  const before = await page.locator('iframe').screenshot()
  await element(page, /h2\.name/)
    .last()
    .hover()
  await expect
    .poll(async () => (await page.locator('iframe').screenshot()).equals(before))
    .toBe(false)
})

const light = (colour: string) => {
  const [r, g, b] = colour.split(',').map((part) => {
    const value = Number(part) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
/** The contrast between the lightest and the darkest point just outside the left edge of a box. */
async function contrastBeside(page: Page, one: Locator) {
  const { x, y, height } = (await one.boundingBox())!
  const points = await pixels(page, { x: x - 7, y: y + 4, width: 7, height: height - 8 })
  const all = points.flat().map(light)
  return (Math.max(...all) + 0.05) / (Math.min(...all) + 0.05)
}

test('the outlines can be seen on a dark element as well', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 })
  await open(page, componentPath('sidebar'))
  const dark = preview(page).getByText('Zips')
  expect(await contrastBeside(page, dark)).toBeLessThan(1.5)
  const name = element(page, /Zips/).first()
  await name.hover()
  await expect.poll(() => contrastBeside(page, dark)).toBeGreaterThan(3)
  await page.mouse.move(0, 0)
  await expect.poll(() => contrastBeside(page, dark)).toBeLessThan(1.5)
  await name.check()
  await page.mouse.move(0, 0)
  await expect.poll(() => contrastBeside(page, dark)).toBeGreaterThan(3)
})

test('the component can be used as well as selected', async ({ page }) => {
  await open(page, componentPath('navigation-bar'))
  const menu = preview(page).locator('details')
  await menu.locator('summary').click()
  await expect(element(page, /summary/)).toBeChecked()
  await expect(menu).not.toHaveAttribute('open')
  await page.getByRole('radio', { name: 'Click to use' }).check()
  await menu.locator('summary').click()
  await expect(menu).toHaveAttribute('open')
  await expect(preview(page).getByText('Rain jackets')).toBeVisible()
  // What just appeared can be selected and changed.
  await page.getByRole('radio', { name: 'Click to select' }).check()
  await preview(page).getByText('Rain jackets').click()
  await expect(element(page, /Rain jackets/)).toBeChecked()
  await expect(page.getByText('which applies to 3 elements')).toBeVisible()
})

test('what a component promises works when it is used', async ({ page }) => {
  await open(page, componentPath('tabs'))
  const frame = preview(page)
  const use = async (id: string) => {
    await page.goto(componentPath(id))
    await measured(page)
    await page.getByRole('radio', { name: 'Click to use' }).check()
  }
  await use('tabs')
  await frame.getByText('Care', { exact: true }).click()
  await expect(frame.getByText('Never in the machine')).toBeVisible()
  await expect(frame.getByText('Waxed cotton')).toBeHidden()
  await use('product-gallery')
  await frame.getByAltText('Rust', { exact: true }).click()
  await expect(frame.getByAltText('The jacket in rust')).toBeVisible()
  await expect(frame.getByAltText('The jacket in green')).toBeHidden()
  await use('accordion')
  await frame.getByText('What does it cost?').click()
  await expect(frame.getByText('Nothing in the first ten years.')).toBeVisible()
  await expect(frame.getByText('Two weeks for a zip')).toBeHidden()
  await use('sign-up-form')
  await expect(frame.getByText('This one is too short.')).toBeHidden()
  await frame.getByLabel('Password').fill('short')
  await frame.getByLabel('Name').click()
  await expect(frame.getByText('This one is too short.')).toBeVisible()
  await use('search-field')
  await expect(frame.getByText('Replace a zip')).toBeHidden()
  await frame.getByLabel('Search the shop').click()
  await expect(frame.getByText('Replace a zip')).toBeVisible()
  await use('settings-page')
  const newsletter = frame.getByRole('switch').or(frame.getByRole('checkbox')).nth(1)
  await newsletter.click()
  await expect(newsletter).toBeChecked()
  await use('dialog')
  const question = frame.getByRole('dialog')
  await question.getByText('Keep it').click()
  await expect(question).toBeHidden()
  await frame.getByRole('button', { name: 'Cancel this repair' }).click()
  await expect(question).toBeVisible()
})

test('the Property Lab opens with the same component, element and changes, and back', async ({
  page,
}) => {
  await open(page, PRICING)
  await kept(page)
  await preview(page)
    .locator('.price')
    .nth(1)
    .click({ position: { x: 9, y: 20 } })
  await property(page, 'font-size').click()
  await setSize(page, '50')
  await expect.poll(() => size(page, '.price')).toBe('50px')
  await page.getByRole('link', { name: 'Open in the Lab' }).click()
  await expect(page).toHaveURL(/\/lab\/font-size\?component=pricing-table&at=0\.1\.2/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('font-size')
  await measured(page)
  await expect.poll(() => size(page, '.price')).toBe('50px')
  await expect(page.getByRole('button', { name: /Selected element/ })).toContainText('p.price')
  await setSize(page, '20')
  await expect.poll(() => size(page, '.price')).toBe('20px')
  await page.getByRole('link', { name: 'Back to Pricing table' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pricing table')
  await measured(page)
  await expect.poll(() => size(page, '.price')).toBe('20px')
  await expect(element(page, /p\.price/).nth(1)).toBeChecked()
  await expect(property(page, 'font-size')).toHaveAttribute('aria-expanded', 'true')
  // The Lab's own example is another piece of work.
  await page.goto('/lab/font-size')
  await expect(preview(page).locator('.price')).toHaveCount(0)
})

test('an address that names nothing opens the page without it', async ({ page }) => {
  await open(page, '/lab/font-size?component=nothing&at=x')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('font-size')
  await page.goto(`${PRICING}?property=constructor&at=99.9`)
  await measured(page)
  await expect(tree(page).getByRole('radio', { checked: true })).toHaveCount(1)
})

test('changes and the selected element survive a reload, and a copy keeps its own', async ({
  page,
}) => {
  await open(page, PRICING)
  await kept(page)
  await element(page, /p\.price/)
    .first()
    .check()
  await property(page, 'font-size').click()
  await setSize(page, '50')
  await expect.poll(() => size(page, '.price')).toBe('50px')
  await page.getByRole('button', { name: 'Save a copy' }).click()
  await expect(field(page, 'Name')).toHaveValue('Pricing table')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await setSize(page, '40')
  await expect.poll(() => size(page, '.price')).toBe('40px')
  await page.reload()
  await measured(page)
  await expect.poll(() => size(page, '.price')).toBe('40px')
  await expect(element(page, /p\.price/).first()).toBeChecked()
  await page.goto('/lab')
  await expect(page.getByText(/^Pricing table, changed/)).toBeVisible()
  await page.getByRole('link', { name: 'Pricing table' }).click()
  await measured(page)
  await expect(page.getByText('This is your copy “Pricing table”')).toBeVisible()
  await expect.poll(() => size(page, '.price')).toBe('50px')
  // The copy stays the one in use on the way to the Lab and back.
  await element(page, /p\.price/)
    .first()
    .check()
  await property(page, 'font-size').click()
  await page.getByRole('link', { name: 'Open in the Lab' }).click()
  await expect(page.getByText('This is your copy “Pricing table”')).toBeVisible()
  await page.getByRole('link', { name: 'Back to Pricing table' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pricing table')
  await expect(page.getByText('This is your copy “Pricing table”')).toBeVisible()
})

test('each mode shows more than the one before', async ({ page }) => {
  await open(page, PRICING, 'explorer')
  await element(page, /p\.price/)
    .first()
    .check()
  await expect(property(page, 'font-size')).toBeVisible()
  await expect(property(page, 'font-weight')).toHaveCount(0)
  const few = await listed(page).count()
  await page.getByRole('radio', { name: 'Experimenter' }).check()
  await expect(property(page, 'font-weight')).toBeVisible()
  expect(await listed(page).count()).toBeGreaterThan(few * 2)
  await expect(page.getByRole('heading', { name: 'Rules that apply' })).toHaveCount(0)
  await page.getByRole('radio', { name: 'Engineer' }).check()
  await expect(page.getByRole('heading', { name: 'Rules that apply' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Computed styles' })).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: '.price' }).last()).toContainText(
    'Component, 3 elements',
  )
})

test('everything works with the keyboard alone', async ({ page }) => {
  await open(page, PRICING)
  await kept(page)
  await tree(page).getByRole('radio', { checked: true }).focus()
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown')
  await expect(element(page, /p\.price/).first()).toBeChecked()
  await expect(element(page, /p\.price/).first()).toBeFocused()
  // Through the panel to the property, its value and its reset, as a keyboard user goes.
  const tabTo = async (name: string) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      const focused = page.locator(':focus')
      const text = `${await focused.getAttribute('aria-label')} ${await focused.textContent()}`
      if (text.includes(name)) return
    }
    throw new Error(`Tab never reached ${name}`)
  }
  await tabTo('font-size')
  await page.keyboard.press('Enter')
  await expect(property(page, 'font-size')).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => size(page, '.price')).toBe('35px')
  await tabTo('Open in the Lab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/lab\/font-size/)
  await expect.poll(() => size(page, '.price')).toBe('35px')
})

test('comparing works on the selected element of both sides', async ({ page }) => {
  await open(page, PRICING)
  await kept(page)
  await element(page, /p\.price/)
    .first()
    .check()
  await property(page, 'font-size').click()
  await page.getByRole('switch', { name: 'Compare' }).press('Space')
  await expect(page.locator('iframe')).toHaveCount(2)
  await setSize(page, '50')
  await expect(page.getByRole('heading', { name: 'What differs' })).toBeVisible()
  const sizes = () =>
    Promise.all(
      [0, 1].map((nth) =>
        page
          .locator('iframe')
          .nth(nth)
          .contentFrame()
          .locator('.price')
          .first()
          .evaluate((one) => getComputedStyle(one).fontSize),
      ),
    )
  await expect.poll(sizes).toEqual(['34px', '50px'])
})

test('a lesson and a page of facts lead to components that use the property', async ({ page }) => {
  await page.goto('/reference/property/position')
  await page.getByRole('link', { name: 'Product card' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Product card')
  await measured(page)
  await expect(tree(page).getByRole('radio', { checked: true })).toHaveAccessibleName(/\.frame/)
  await page.goto('/learn/flexbox/justify-content')
  await measured(page)
  await page.getByRole('tab', { name: /Practice$/ }).click()
  await page.getByRole('button', { name: 'In the Real-World Studio' }).click()
  const link = page.locator(`a[href*="${componentPath('')}"]`).first()
  const name = await link.textContent()
  await link.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name!)
  await expect(property(page, 'justify-content')).toHaveAttribute('aria-expanded', 'true')
})

test('on a phone the preview stays in view while a property changes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, PRICING)
  await kept(page)
  await element(page, /p\.price/)
    .first()
    .check()
  await property(page, 'font-size').click()
  await field(page, 'font-size, exact value').scrollIntoViewIfNeeded()
  await setSize(page, '50')
  await expect.poll(() => size(page, '.price')).toBe('50px')
  await expect(page.locator('iframe')).toBeInViewport()
  await expect(field(page, 'font-size, exact value')).toBeInViewport()
})
