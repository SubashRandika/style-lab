import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const theme = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.theme ?? 'system')
const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const LIGHT = 'rgb(238, 241, 246)'
const DARK = 'rgb(12, 17, 27)'

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
})
test.afterEach(() => expect(errors).toEqual([]))

test('the start page leads to the design system', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL('/design-system')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Design system')
})

test('a chosen theme survives a reload and is applied before the first paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/design-system')
  await page.getByRole('radio', { name: 'Dark' }).click()
  expect(await background(page)).toBe(DARK)

  // Record the theme at the moment the body first exists, before any app code has loaded.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return
      ;(window as { early?: string }).early = document.documentElement.dataset.theme
      observer.disconnect()
    }).observe(document, { childList: true, subtree: true })
  })
  await page.reload()
  expect(await page.evaluate(() => (window as { early?: string }).early)).toBe('dark')
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked()
})

test('the system theme follows the operating system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/design-system')
  expect(await theme(page)).toBe('system')
  expect(await background(page)).toBe(DARK)
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(() => background(page)).toBe(LIGHT)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no automated accessibility violations in ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.goto('/design-system')
    // The panel divider reports its position once the page is interactive.
    await expect(page.getByRole('separator', { name: 'Resize inspector' })).toHaveAttribute(
      'aria-valuenow',
    )
    const scan = () =>
      new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect((await scan()).violations).toEqual([])
    await page.getByRole('button', { name: 'Reset experiment' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect((await scan()).violations).toEqual([])
  })
}

for (const width of [320, 768, 1440]) {
  test(`nothing overflows sideways at ${width}px${width > 320 ? ', also with 200% text' : ''}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/design-system')
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(await overflow()).toBeLessThanOrEqual(0)
    // WCAG asks for 200% text without loss at normal widths; 320px is its separate reflow check.
    if (width > 320) {
      await page.addStyleTag({ content: 'html { font-size: 200% }' })
      expect(await overflow()).toBeLessThanOrEqual(0)
    }
  })
}

test('panels resize by keyboard and by button, and can be hidden', async ({ page }) => {
  await page.goto('/design-system')
  const edge = page.getByRole('separator', { name: 'Resize inspector' })
  const inspector = page.getByRole('switch', { name: 'Snap to grid' })
  const left = async () => (await edge.boundingBox())!.x
  const start = await left()

  await edge.focus()
  await page.keyboard.press('ArrowLeft')
  await expect.poll(left).toBeLessThan(start)
  const afterKey = await left()

  await page.getByRole('button', { name: 'Make inspector narrower' }).click()
  await expect.poll(left).toBeGreaterThan(afterKey)

  await page.getByRole('button', { name: 'Hide inspector' }).click()
  // inert content cannot be focused or read, even though it stays in the page.
  await expect(inspector.locator('xpath=ancestor::*[@inert]')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Hide inspector' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Show inspector' }).click()
  await expect(inspector.locator('xpath=ancestor::*[@inert]')).toHaveCount(0)
})

test('the slider can be dragged and its exact value agrees', async ({ page }) => {
  await page.goto('/design-system')
  const slider = page.getByRole('slider', { name: 'gap' })
  await slider.scrollIntoViewIfNeeded()
  const box = (await slider.locator('xpath=ancestor::*[contains(@class,"size-4")]').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 120, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  const value = await slider.inputValue()
  expect(Number(value)).toBeGreaterThan(8)
  await expect(page.getByRole('textbox', { name: 'gap, exact value' })).toHaveValue(value)
})

test('keyboard focus is always visible and never hidden under the header', async ({ page }) => {
  await page.goto('/design-system')
  const problems: string[] = []
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press('Tab')
    const result = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const name = `${el.tagName} ${el.getAttribute('aria-label') ?? el.textContent?.slice(0, 30)}`
      const box = el.getBoundingClientRect()
      const header = document.querySelector('header')!
      const floats = getComputedStyle(el).position === 'fixed' // the skip link sits above the header
      if (
        !floats &&
        !header.contains(el) &&
        box.height > 0 &&
        box.bottom <= header.getBoundingClientRect().bottom
      )
        return `covered: ${name}`
      // Some controls draw the outline on a wrapper, such as a number field and its buttons.
      for (
        let node: Element | null = el, depth = 0;
        node && depth < 4;
        node = node.parentElement, depth++
      ) {
        const { outlineStyle, outlineWidth } = getComputedStyle(node)
        if (outlineStyle !== 'none' && outlineWidth !== '0px') return null
      }
      return `no outline: ${name}`
    })
    if (result) problems.push(result)
  }
  expect(problems).toEqual([])
})
