import { expect, test, type Page } from '@playwright/test'

// The whole path of a first visit, in one go and with nothing prepared: the other suites check
// each part on its own.

const section = (page: Page, title: string) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .last()
/** Opens a step of the lesson. */
const step = (page: Page, name: string) =>
  page.getByRole('tab', { name: new RegExp(`^\\d\\. ${name}`) }).click()
const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const happened = (page: Page) => section(page, 'What happened')
async function setNumber(page: Page, name: string, value: string) {
  await page.getByRole('textbox', { name, exact: true }).fill(value)
  await page.keyboard.press('Enter')
}

test('a beginner learns boxes, Flexbox and Grid, and finds the work again', async ({ page }) => {
  test.slow()
  page.setDefaultTimeout(20_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))

  // Boxes: change one, and see its layers in numbers.
  await page.goto('/')
  await page.getByRole('link', { name: 'Choose how you learn' }).click()
  await page.getByRole('radio', { name: 'Explorer' }).check()
  await page.getByRole('link', { name: 'Start with the box model' }).click()
  await expect(heading(page)).toHaveText('The box and its layers')
  await page.getByRole('radio', { name: 'padding', exact: true }).check()
  await setNumber(page, 'padding, exact value', '31')
  // On from the start for a new visitor.
  await expect(page.getByRole('switch', { name: 'X-Ray' })).toBeChecked()
  await page.getByRole('tab', { name: 'X-Ray' }).click()
  await expect(section(page, 'X-Ray').getByRole('row', { name: /^padding/ })).toHaveText(
    'padding31313131',
  )
  await step(page, 'Practice')
  await page.getByRole('link', { name: /^Next lesson/ }).click()
  await expect(heading(page)).toHaveText('Width and height')

  // Flexbox: move items, and read why.
  await page.goto('/learn/flexbox/justify-content')
  await page.getByRole('radio', { name: 'space-between' }).check()
  await expect(happened(page)).toContainText('Shared equally between items')

  // Grid, found by describing a problem.
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').or(page.getByRole('searchbox')).fill('columns not equal')
  await expect(page.getByRole('option').first()).toContainText('Columns sized by their content')
  await page.keyboard.press('Enter')
  await expect(heading(page)).toHaveText('Columns sized by their content')

  // A task, solved with the controls alone.
  await page.goto('/learn/grid/columns-and-rows')
  await step(page, 'Practice')
  await page.getByRole('button', { name: 'Start the task' }).click()
  const task = section(page, 'Your task')
  await expect(task.getByRole('heading')).toBeFocused()
  await page.getByRole('radio', { name: '64px 1fr' }).check()
  await expect(task.getByText('Solved.')).toBeHidden()
  await page.getByRole('switch', { name: 'Edit each column' }).press('Space')
  await setNumber(page, 'Column 1, exact value', '120')
  await expect(task.getByText('Solved.')).toBeVisible()
  await task.getByRole('button', { name: 'Close the task' }).click()

  // Two versions beside each other.
  await step(page, 'Why')
  await page.getByRole('button', { name: 'Compare', exact: true }).click()
  await page.getByRole('button', { name: 'Compare them in the preview' }).click()
  await expect(section(page, 'What differs')).toContainText('grid-template-columns')

  // A copy in the lab is still there after the page was closed.
  await page.goto('/lab/grid-template-areas')
  await page.getByRole('radio', { name: /"menu header"/ }).check()
  await page.getByRole('button', { name: 'Save a copy' }).click()
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Menu on the left')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Saved “Menu on the left”.')).toBeVisible()
  await page.goto('/lab')
  await page.getByRole('link', { name: 'Menu on the left' }).click()
  await expect(page.getByRole('radio', { name: /"menu header"/ })).toBeChecked()
  await expect(happened(page)).toContainText('The map has 4 areas')

  await page.goto('/')
  await page.getByRole('link', { name: 'Continue: Columns and rows' }).click()
  await expect(page).toHaveURL('/learn/grid/columns-and-rows')
  expect(errors).toEqual([])
})
