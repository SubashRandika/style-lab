import { expect, test, type Page } from '@playwright/test'

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
})
test.afterEach(() => expect(errors).toEqual([]))

const total = (page: Page) => page.getByRole('main').getByRole('status')

/** Opens the curriculum and waits until its filters react. Text typed before that is lost (K-13). */
async function openCurriculum(page: Page) {
  await page.goto('/learn')
  const field = page.getByLabel('Name contains')
  await expect(async () => {
    await field.fill('a')
    await expect(page).toHaveURL('/learn?q=a', { timeout: 500 })
  }).toPass()
  await field.fill('')
  await expect(page).toHaveURL('/learn')
}

test('the curriculum can be filtered, shared and cleared', async ({ page }) => {
  await openCurriculum(page)
  await expect(total(page)).toHaveText('936 features')
  await expect(page.getByRole('link', { name: 'flex-wrap', exact: true })).toBeHidden()

  await page.getByLabel('Module').selectOption('Flexbox')
  await page.getByLabel('Name contains').fill('wrap')
  await expect(total(page)).toHaveText('1 feature')
  await expect(page).toHaveURL('/learn?module=flexbox&q=wrap')
  const result = page.getByRole('listitem').filter({ hasText: 'flex-wrap' })
  await expect(result).toContainText('All major browsers')
  await expect(result).toContainText('Lesson complete')

  await page.reload()
  await expect(total(page)).toHaveText('1 feature')
  await expect(page.getByLabel('Name contains')).toHaveValue('wrap')

  await page.getByRole('link', { name: 'flex-wrap', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wrapping onto new lines')
  await page.goBack()
  await expect(total(page)).toHaveText('1 feature')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(total(page)).toHaveText('936 features')
  await expect(page).toHaveURL('/learn')
  await expect(page.getByLabel('Name contains')).toBeFocused()
  await expect(page.getByLabel('Name contains')).toHaveValue('')
})

test('fast typing in the filter loses nothing, and other links reset it', async ({ page }) => {
  await openCurriculum(page)
  const field = page.getByLabel('Name contains')
  await field.focus()
  await page.keyboard.type('margin-block')
  await page.keyboard.press('Home')
  await page.keyboard.type('scroll-')
  await expect(field).toHaveValue('scroll-margin-block')
  await expect(page).toHaveURL('/learn?q=scroll-margin-block')
  await expect(total(page)).toHaveText('3 features')
  await page.getByRole('button', { name: 'Open curriculum' }).click()
  await page.getByRole('link', { name: 'All CSS features' }).click()
  await expect(total(page)).toHaveText('936 features')
  await expect(field).toHaveValue('')
})

test('features with a lesson can be listed, and impossible filters explain themselves', async ({
  page,
}) => {
  const main = page.getByRole('main')
  // Every feature of a finished module is taught, or has a note about what to use instead.
  for (const [module, noted] of [
    ['flexbox', 8],
    ['box-model', 9],
  ] as const) {
    await page.goto(`/learn?lesson=yes&module=${module}`)
    await expect(total(page)).not.toHaveText('936 features')
    const [taught] = (await total(page).innerText()).split(' ')
    await page.goto(`/learn/${module}`)
    await expect(main.getByText('No lesson yet')).toHaveCount(0)
    await expect(main.getByText('Lesson complete')).toHaveCount(Number(taught))
    await expect(main.getByText('Short note')).toHaveCount(noted)
  }
  await page.getByRole('link', { name: 'max-size', exact: true }).click()
  await expect(main).toContainText('No finished browser version has it yet')
  await main.getByRole('link', { name: 'max-width' }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minimum and maximum sizes')
  await page.goto('/learn?lesson=yes')
  // Chosen again when the page was not listening yet.
  await expect(async () => {
    await page.getByLabel('Kind').selectOption({ index: 0 })
    await page.getByLabel('Kind').selectOption('Functions')
    await expect(page.getByText('Nothing matches all of these filters')).toBeVisible({
      timeout: 1000,
    })
  }).toPass()
})

test('a module opens by keyboard and leads to its neighbours', async ({ page }) => {
  await openCurriculum(page)
  const grid = page.locator('details').filter({ hasText: 'CSS Grid' })
  await grid.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('link', { name: 'grid-area', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Open the CSS Grid module' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('CSS Grid')
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Columns and rows' }).first(),
  ).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Modules' })
    .getByRole('link', { name: 'Flexbox' })
    .click()
  await expect(page.getByRole('main').getByRole('link', { name: 'justify-content' })).toHaveCount(2)
  await page.goto('/learn/multi-column')
  await expect(page.getByText('No lessons yet.')).toBeVisible()
})

test('what can be used now comes first', async ({ page }) => {
  await page.goto('/learn')
  const ready = page.getByRole('region', { name: 'Ready to learn' })
  const topics = ready.getByRole('listitem')
  await expect(topics).toHaveCount(5)
  // Every one has a picture of its own.
  for (const topic of await topics.all())
    await expect(topic.locator('.paper > *'), await topic.innerText()).toBeVisible()
  await expect(topics.first()).toContainText('7 lessons')
  await expect(topics.nth(1)).toContainText('1 lesson.')
  await expect(topics.nth(2)).toContainText('13 lessons')
  await ready.getByRole('link', { name: 'Flexbox' }).click()
  await expect(page).toHaveURL('/learn/flexbox')
  // The number of a lesson is its place in the topic.
  const lessons = page.getByRole('region', { name: 'Lessons' }).getByRole('listitem')
  await expect(lessons).toHaveCount(15)
  await expect(lessons.nth(2)).toContainText('3')
  await expect(lessons.nth(2)).toContainText('justify-content')

  const headings = (path: string) =>
    page.goto(path).then(() => page.getByRole('main').getByRole('heading', { level: 2 }))
  await expect(await headings('/lab')).toHaveText([
    'Saved experiments',
    'Property Lab',
    'What is coming',
  ])
  await expect(await headings('/studios')).toHaveText([
    'Real-World Studio',
    'CSS X-Ray',
    'Responsive Universe',
    'Motion Studio',
    'Comparison Arena',
  ])
})

test('facts pages show facts, gaps and warnings', async ({ page }) => {
  await page.goto('/reference/property/flex-wrap')
  const main = page.getByRole('main')
  await expect(main).toContainText('nowrap')
  await expect(main.getByRole('row')).toHaveCount(8)

  await page.goto('/reference/type/length')
  await expect(main).toContainText('No lesson yet.')
  await expect(main).toContainText('Not listed in our sources')

  await page.goto('/reference/property/clip')
  await expect(main).toContainText('Deprecated. Avoid it in new work')

  await page.goto('/reference/property/margin')
  await main.getByRole('link', { name: 'margin-top', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('margin-top')
  await expect(main.getByRole('heading', { name: 'Also set by' })).toBeVisible()

  await page.goto('/reference/property/justify-content')
  await main.getByRole('link', { name: 'Open the lesson' }).click()
  await page.getByRole('tab', { name: /Why$/ }).click()
  await expect(page.getByRole('heading', { name: 'What it depends on' })).toBeVisible()
})

test('the browser accepts every value the lesson teaches', async ({ page }) => {
  await page.goto('/learn/flexbox/justify-content')
  await page.getByRole('radio', { name: 'Engineer' }).check()
  const values = await page
    .getByRole('radiogroup', { name: 'justify-content' })
    .getByRole('radio')
    .evaluateAll((all) =>
      all.map((radio) => radio.parentElement!.querySelector('code')!.textContent),
    )
  expect(values).toHaveLength(6)
  const refused = await page.evaluate(
    (list) => list.filter((value) => !CSS.supports('justify-content', value)),
    values,
  )
  expect(refused).toEqual([])
})

test('search tolerates typing mistakes and explains a failure to load', async ({ page }) => {
  await page.goto('/help')
  await page.waitForLoadState('networkidle')
  await page.route('**/search-index.json', (route) => route.abort())
  await page.keyboard.press('Control+k')
  await expect(page.getByText('Search could not load')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.unroute('**/search-index.json')

  await page.keyboard.press('Control+k')
  await expect(page.getByRole('option').first()).toBeVisible()
  await page.keyboard.type('justfy')
  await expect(page.getByRole('option').first()).toContainText('justify-content')
  await page.getByRole('combobox').or(page.getByRole('searchbox')).fill('text-algn')
  await expect(page.getByRole('option').first()).toContainText('text-align')
  await expect(page.getByRole('option').first()).toContainText('no lesson yet')
  errors = errors.filter((error) => !/search-index|ERR_FAILED/.test(error))
})
