import { expect, test, type Page } from '@playwright/test'

// A lesson leads through its steps, and nothing gets lost on the way.

const LESSON = '/learn/flexbox/justify-content'

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
})
test.afterEach(() => expect(errors).toEqual([]))

async function open(page: Page, path: string, state: object = {}) {
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode: 'explorer', ...state } }),
  )
  await page.goto(path)
  await expect(page.getByText('Size on screen')).toBeAttached({ timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'What happened' })).toBeAttached()
}
const tab = (page: Page, name: string | RegExp) => page.getByRole('tab', { name })
const heading = (page: Page, name: string) => page.getByRole('heading', { level: 2, name })
/** Moves on with the Tab key until something with this name has the focus. */
async function tabTo(page: Page, name: string | RegExp) {
  const wanted = page.getByRole('button', { name }).or(page.getByRole('radio', { name }))
  for (let press = 0; press < 40; press++) {
    await page.keyboard.press('Tab')
    if (await wanted.evaluateAll((all) => all.includes(document.activeElement as HTMLElement)))
      return
  }
  throw new Error(`The Tab key does not reach ${name}`)
}

test('a lesson can be completed with the keyboard alone', async ({ page }) => {
  await open(page, LESSON)
  await tab(page, '1. Guess').focus()
  await tabTo(page, 'It gets larger')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: 'You expected' })).toBeVisible()
  for (const [button, title] of [
    ['Next: try it', 'Try it and watch'],
    ['Next: why it works', 'Why it works this way'],
    ['Next: common mistakes', 'Common mistakes'],
    ['Next: practice', 'Practice'],
  ] as const) {
    await tabTo(page, button)
    await page.keyboard.press('Enter')
    await expect(heading(page, title)).toBeFocused()
    await expect(heading(page, title)).toBeInViewport()
  }
  await tabTo(page, 'Start the task')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Your task' })).toBeFocused()
  // The values come after the panel. The task starts with this one, the last of them. So the arrow
  // goes back: WebKit does not go on from the last radio button to the first.
  await tabTo(page, 'space-evenly')
  const solved = page.getByText('Solved. The page measures')
  for (let press = 0; press < 6 && !(await solved.isVisible()); press++) {
    await page.keyboard.press('ArrowLeft')
    // Until the preview has answered for this value, which takes longer on a slow computer.
    await solved.waitFor({ timeout: 1500 }).catch(() => {})
  }
  await expect(solved).toBeVisible()
})

test('a guess keeps its answer, and a task keeps running, while other steps are open', async ({
  page,
}) => {
  await open(page, LESSON)
  const answer = page.getByText(/^You expected/)
  await page.getByRole('button', { name: 'It gets larger' }).click()
  await expect(answer).toBeVisible()
  await tab(page, '3. Why').click()
  await expect(answer).toBeHidden()
  await tab(page, '1. Guess').click()
  await expect(answer).toBeVisible()

  await tab(page, '5. Practice').click()
  await page.getByRole('button', { name: 'Start the task' }).click()
  await expect(page.getByRole('heading', { name: 'Your task' })).toBeVisible()
  await tab(page, '3. Why').click()
  await expect(tab(page, '5. Practice, task running')).toBeVisible()
  // A guess would replace the page of the task.
  await tab(page, '1. Guess').click()
  await expect(page.getByText('Close the task first.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'It gets larger' })).toHaveCount(0)
  await tab(page, '5. Practice, task running').click()
  await expect(page.getByRole('heading', { name: 'Your task' })).toBeVisible()
  await page.getByRole('button', { name: 'Close the task' }).click()
  await expect(tab(page, '5. Practice')).toHaveAccessibleName('5. Practice')
  await tab(page, '1. Guess').click()
  await expect(page.getByRole('button', { name: 'It gets larger' })).toBeVisible()
})

test('when the open step goes away, the first one is shown', async ({ page }) => {
  await open(page, LESSON, { xray: true })
  await tab(page, 'X-Ray').click()
  await expect(page.getByRole('tabpanel')).toContainText('main axis')
  await page.getByRole('switch', { name: 'X-Ray' }).press('Space')
  await expect(tab(page, 'X-Ray')).toHaveCount(0)
  await expect(tab(page, '1. Guess')).toHaveAttribute('aria-selected', 'true')
  await expect(heading(page, 'What do you expect?')).toBeVisible()
  // It never opens by itself.
  await page.getByRole('switch', { name: 'X-Ray' }).press('Space')
  await expect(tab(page, 'X-Ray')).toHaveAttribute('aria-selected', 'false')

  await page.getByRole('radio', { name: 'Experimenter' }).first().check()
  await expect(tab(page, '1. Try')).toHaveAttribute('aria-selected', 'true')
  await expect(heading(page, 'Try it and watch')).toBeVisible()
})

test('the place of the lesson opens the curriculum there', async ({ page }) => {
  await open(page, LESSON)
  const place = page.getByRole('button', { name: 'Flexbox, lesson 3 of 15' })
  await place.click()
  const drawer = page.getByRole('dialog', { name: 'Curriculum' })
  await expect(drawer.locator('[aria-current]')).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(place).toBeFocused()
})
