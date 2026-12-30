import { expect, test, type Page } from '@playwright/test'

// The workspace on phones, tablets and at high zoom: one column, with the preview in view.

const LESSON = '/learn/flexbox/justify-content'
const STUDIO = '/studios/components/pricing-table'

async function open(page: Page, path: string, state: object = {}) {
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({
      version: 1,
      state: { mode: 'experimenter', code: { open: true, size: 35 }, ...state },
    }),
  )
  await page.goto(path)
  await expect(page.getByText('Size on screen').first()).toBeAttached({ timeout: 15_000 })
  await expect(page.getByRole('tab', { name: 'CSS' })).toBeAttached()
}
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const box = async (page: Page, name: string) => (await region(page, name).boundingBox())!

/** Goes through the page with the Tab key, and names what is under something that stays in view. */
async function covered(page: Page, key: 'Tab' | 'Shift+Tab', stops: number) {
  const hidden: string[] = []
  for (let stop = 0; stop < stops; stop++) {
    await page.keyboard.press(key)
    const name = await page.evaluate(() => {
      const one = document.activeElement!
      if (!one.closest('main') || one.localName === 'iframe') return null
      const { left, top, width, height } = one.getBoundingClientRect()
      if (height > innerHeight / 2) return null
      const at = document.elementFromPoint(left + width / 2, top + height / 2)
      const bar = at?.closest('.bench, header[aria-label=StyleLab], nav[aria-label=Main]')
      if (at && (!bar || bar.contains(one))) return null
      return one.getAttribute('aria-label') ?? one.textContent!.trim().slice(0, 30)
    })
    if (name !== null) hidden.push(name)
  }
  return hidden
}

for (const [width, height] of [
  [390, 844],
  [768, 1024],
  // 1440 by 900 at 200% zoom.
  [720, 450],
] as const)
  test(`one column in the order of reading, and nothing covers the focus at ${width} by ${height}`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'There the Tab key skips links')
    test.slow()
    await page.setViewportSize({ width, height })
    await open(page, LESSON)
    const tops: number[] = [(await page.getByRole('heading', { level: 1 }).boundingBox())!.y]
    for (const name of ['Preview', 'Lesson', 'Values', 'Code']) tops.push((await box(page, name)).y)
    expect(tops).toEqual(tops.toSorted((a, b) => a - b))
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)

    await page.getByRole('main').focus()
    expect(await covered(page, 'Tab', 60)).toEqual([])
    expect(await covered(page, 'Shift+Tab', 60)).toEqual([])
  })

test('in the Lab the values come before the long tables of the X-Ray', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '/lab/gap', { mode: 'explorer', xray: true })
  await expect(region(page, 'Inspector')).toContainText('Width, along the main axis')
  const tops: number[] = []
  for (const name of ['Preview', 'Values', 'Inspector', 'Code'])
    tops.push((await box(page, name)).y)
  expect(tops).toEqual(tops.toSorted((a, b) => a - b))
})

test('what is in the bar above the preview does not move the page when it gets the focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, LESSON)
  // What arrives above the place it is scrolled to would move the page as well.
  await expect(page.getByRole('heading', { name: 'Try it and watch' })).toBeVisible()
  await page.evaluate(() => scrollTo(0, 900))
  await page.getByRole('switch', { name: 'X-Ray' }).focus()
  expect(await page.evaluate(() => scrollY)).toBe(900)
})

test('the preview stays in view with at most 45% of the window, unless the window is low', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, LESSON, { xray: true })
  const frame = page.locator('iframe')
  await region(page, 'Values').scrollIntoViewIfNeeded()
  await expect(frame).toBeInViewport({ ratio: 1 })
  expect((await box(page, 'Preview')).height).toBeLessThanOrEqual(844 * 0.45 + 1)
  // The bar leaves most of that to the page.
  expect((await frame.boundingBox())!.height).toBeGreaterThan(260)

  await page.setViewportSize({ width: 844, height: 390 })
  await region(page, 'Code').scrollIntoViewIfNeeded()
  await expect(frame).not.toBeInViewport()
})

test('on a phone the bar is folded to the X-Ray and More', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, STUDIO, { xray: true })
  const bar = region(page, 'Preview')
  const set = bar.getByRole('switch', { name: 'Set width' })
  await expect(bar.getByRole('switch', { name: 'X-Ray' })).toBeVisible()
  await expect(set).toBeHidden()
  await expect(bar.getByRole('radio', { name: 'Click to use' })).toBeHidden()
  const more = bar.getByRole('button', { name: 'More' })
  await more.click()
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  for (const one of [
    set,
    bar.getByRole('switch', { name: 'Compare' }),
    bar.getByRole('radio', { name: 'Click to use' }),
    bar.getByRole('button', { name: /Show$/ }),
  ])
    await expect(one).toBeVisible()
  // Which side is shown cannot be folded away, because a phone shows only one.
  await bar.getByRole('switch', { name: 'Compare' }).press('Space')
  await more.click()
  await expect(set).toBeHidden()
  await expect(bar.getByRole('radio', { name: 'B', exact: true })).toBeVisible()

  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(more).toBeHidden()
  await expect(set).toBeVisible()
})

test.describe('with a finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('every control is at least 44px high', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can be told to have a coarse pointer')
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'pointer', value: 'coarse' }],
    })
    for (const path of [LESSON, STUDIO]) {
      await open(page, path, { xray: true })
      expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true)
      await page.getByRole('button', { name: 'More' }).click()
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('main :is(button, summary, select, [role=tab], label)')]
          .filter(
            (one) => one.getClientRects().length > 0 && !one.closest('[inert], [aria-hidden]'),
          )
          // A label without a control inside only names the one beside it.
          .filter((one) => one.localName !== 'label' || one.querySelector('input'))
          .map((one) => ({
            height: Math.round(one.getBoundingClientRect().height),
            name: one.getAttribute('aria-label') ?? one.textContent!.trim().slice(0, 30),
          }))
          .filter(({ height }) => height < 44),
      )
      expect(small, path).toEqual([])
    }
  })
})
