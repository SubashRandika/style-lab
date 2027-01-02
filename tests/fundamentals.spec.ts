import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { lessons } from '../src/content/lessons'
import { invalidCss } from '../src/content/lessons/invalid-css'
import type { Change } from '../src/engines/diagnostics/goals'
import { start } from './bench'
import { checkLesson, measure, read, see, shownIn, startOf } from './lesson'

// Every claim the lessons about the fundamentals make about what a learner sees, checked in the
// real browser, and the list of what the browser kept.

const answers: Record<string, Change> = { 'when-css-is-not-understood': 'more' }
const solutions: Record<string, string[]> = {
  'when-css-is-not-understood': [
    '.card { width: 240px; padding: 20px }',
    '.card { widht: 240px; padding: 20 px; width: 280px; padding: 20px; box-sizing: border-box }',
  ],
}
const full = lessons.filter(({ module, predict }) => module === 'fundamentals' && predict)

test.describe('claims', () => {
  test.beforeEach(({ page }) => start(page))

  test('every lesson with a question is checked below', () => {
    const slugs = full.map(({ slug }) => slug).sort()
    expect(Object.keys(answers).sort()).toEqual(slugs)
    expect(Object.keys(solutions).sort()).toEqual(slugs)
  })
  for (const lesson of full)
    test(`${lesson.slug}: the prediction, the task and the comparison do what they say`, ({
      page,
    }) => checkLesson(page, lesson, answers[lesson.slug]!, solutions[lesson.slug]!))

  /** Width of the content, or "row" when it fills the row, and the padding on the left. */
  const sizes = async (page: Page, css: string) => {
    const { content, rect, available, padding } = await see(page, css, 'invalid-css')
    return [rect.width === available ? 'row' : content.width, padding[3]]
  }

  test('a mistake costs the lines that the lesson says', async ({ page }) => {
    const tries = (title: string) => invalidCss.tries!.find((one) => one.title === title)!.css!
    const shown = shownIn(invalidCss)
    expect(await sizes(page, startOf('invalid-css'))).toEqual([240, 20])
    expect(await sizes(page, tries('A letter is missing'))).toEqual([240, 0])
    expect(await sizes(page, tries('The unit is missing'))).toEqual(['row', 20])
    expect(await sizes(page, tries('The semicolon is missing'))).toEqual(['row', 0])
    expect(await sizes(page, shown('A space before the unit'))).toEqual(['row', 20])
    expect(await sizes(page, shown('A note after two slashes'))).toEqual([240, 0])
    expect(await sizes(page, shown('Two lines for old and new browsers'))).toEqual([240, 20])
    // A real note changes nothing.
    const noted = startOf('invalid-css').replace('  padding', '  /* room */\n  padding')
    expect(await sizes(page, noted)).toEqual([240, 20])
  })

  test('a wrong selector costs its whole rule', async ({ page }) => {
    const css = shownIn(invalidCss)('One wrong selector takes its whole rule with it')
    await measure(page, css, 'invalid-css')
    expect(await read(page, '.card h2', 'font-size')).toBe('18px')
    await measure(page, css.replace(':hovver', ':hover'), 'invalid-css')
    expect(await read(page, '.card h2', 'font-size')).toBe('32px')
  })

  test('without its closing brace a rule swallows the next one', async ({ page }) => {
    const next = '.next { padding-top: 50px }\n.card h2 { font-size: 32px }\nh2 { margin-top: 7px }'
    const look = async (css: string) => {
      await measure(page, css, 'invalid-css')
      return [
        await read(page, '.next', 'padding-top'),
        await read(page, '.card h2', 'font-size'),
        await read(page, '.card h2', 'margin-top'),
      ]
    }
    const closed = startOf('invalid-css')
    expect(await look(`${closed}\n${next}`)).toEqual(['50px', '32px', '0px'])
    // .next is not inside the card. The last rule now is, so it is more specific than before.
    expect(await look(`${closed.slice(0, -1)}\n${next}`)).toEqual(['8px', '18px', '7px'])
  })

  test('the examples lack what their text says', async ({ page }) => {
    const buy = await see(page, startOf('button-without-padding'), 'button-without-padding')
    expect(await read(page, '.buy', 'border-top-left-radius')).toBe('0px')
    const whole = startOf('button-without-padding').replace('20px\n', '20px;\n')
    const fixed = await see(page, whole, 'button-without-padding')
    expect(fixed.rect.height).toBeGreaterThan(buy.rect.height)
    expect(fixed.padding).toEqual([12, 20, 12, 20])
    expect(await read(page, '.buy', 'border-top-left-radius')).toBe('6px')

    const unit = startOf('notice-without-a-unit')
    const notice = await see(page, unit, 'notice-without-a-unit')
    const tall = await see(page, unit.replace('200', '200px'), 'notice-without-a-unit')
    expect(notice.rect.height).toBeLessThan(200)
    expect(tall.rect.height).toBe(224)
  })
})

// ---------------------------------------------------------------- what the browser kept

const LESSON = '/learn/fundamentals/when-css-is-not-understood'

async function open(page: Page, state: object = {}) {
  await page.addInitScript(
    (value) => {
      if (self === top) localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode: 'explorer', predict: false, ...state } }),
  )
  await page.goto(LESSON)
  await expect(list(page).first()).toBeVisible({ timeout: 15_000 })
}
const list = (page: Page) => page.getByRole('table').filter({ hasText: 'The browser kept' })
const rows = async (page: Page) =>
  (await list(page).first().locator('tbody tr').allInnerTexts()).map((row) =>
    row.split(/\s*\t\s*|\n+/).filter(Boolean),
  )
const show = (page: Page, title: string) =>
  page.getByRole('button', { name: `Show it in the preview for “${title}”` }).press('Enter')

const attempt = (page: Page, name: string) => page.getByRole('button', { name }).press('Enter')

test('the list shows what the browser has, and why a line is missing', async ({ page }) => {
  await open(page)
  const background = ['background-color: #dfe6f0', 'background-color: rgb(223, 230, 240)']
  expect(await rows(page)).toEqual([
    ['width: 240px', 'width: 240px'],
    ['padding: 20px', 'padding: 20px'],
    background,
  ])
  await attempt(page, 'The semicolon is missing')
  await expect(list(page)).toContainText('A semicolon is probably missing')
  // Both explanations name the same cause, and nobody has to scroll to compare them.
  await expect(page.getByText('for width, so it ignores the declaration. It runs on')).toBeVisible()
  await expect(page.getByText('Both are lost.')).toBeVisible()
  await expect(list(page).getByText('A semicolon is probably missing')).toBeInViewport({ ratio: 1 })
  expect(await rows(page)).toEqual([
    ['width: 240px padding: 20px', 'Skipped. A semicolon is probably missing here.'],
    background,
  ])
  await attempt(page, 'A letter is missing')
  await expect(list(page)).toContainText('no property with that name')
  await page.getByRole('tab', { name: /Mistakes/ }).click()
  await show(page, 'A note after two slashes')
  await expect(list(page)).toContainText('This is not a property with a value')
})

test('a rule with a wrong selector is listed as skipped', async ({ page }) => {
  await open(page, { mode: 'experimenter' })
  await page.getByRole('tab', { name: /Why/ }).click()
  await show(page, 'One wrong selector takes its whole rule with it')
  await expect(page.getByText('The browser does not understand this selector.')).toBeVisible()
  await expect(list(page)).toHaveCount(1)
})

for (const colorScheme of ['light', 'dark'] as const)
  test(`the lesson has no accessibility problems and fits a phone, ${colorScheme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.emulateMedia({ colorScheme })
    await open(page)
    await attempt(page, 'The semicolon is missing')
    await expect(list(page)).toContainText('A semicolon is probably missing')
    expect((await new AxeBuilder({ page }).exclude('iframe').analyze()).violations).toEqual([])
    const wide = () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    expect(await page.evaluate(wide)).toBe(0)
  })
