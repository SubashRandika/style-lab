import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { experimentData } from '../src/content/experiments/data'
import { lessons, type Lesson } from '../src/content/lessons'
import { descendantAndChild } from '../src/content/lessons/descendant-and-child'
import { lessonPath } from '../src/content/lessons/path'
import { writeSelector } from '../src/engines/css/picking'
import { strengths } from '../src/engines/css/strength'
import type { Change } from '../src/engines/diagnostics/goals'
import { bench, show, start } from './bench'
import { checkLesson, measure, read, shownIn, startOf } from './lesson'

// Every claim the lessons about selectors make about what is picked, checked in the real browser,
// and the list, the numbers and the control that show it.

const about = lessons.filter(({ module }) => module === 'selectors')
const answers: Record<string, Change> = { 'inside-and-directly-inside': 'less' }
const solutions: Record<string, string[]> = {
  'inside-and-directly-inside': ['.note p', '.note > p', '.card .note p', 'div p'].map(
    (one) => `.card { padding: 16px }\n${one} { background-color: #ffe08a }`,
  ),
}

/** What the browser picks with the last rule of some CSS: "p Made to be repaired.", and so on. */
async function picks(page: Page, css: string, experiment: string) {
  const { picked, elements } = await measure(page, css, experiment)
  return picked && picked.paths.map((path) => elements.find((one) => one.path === path)!.text)
}

test.describe('in the preview', () => {
  test.beforeEach(({ page }) => start(page))

  test('every lesson with a question is checked below', () => {
    const slugs = about.filter(({ tier }) => tier === 'full').map(({ slug }) => slug)
    expect(Object.keys(answers)).toEqual(slugs)
    expect(Object.keys(solutions)).toEqual(slugs)
  })
  for (const lesson of about.filter(({ tier }) => tier === 'full'))
    test(`${lesson.slug}: the prediction, the task and the comparison do what they say`, ({
      page,
    }) => checkLesson(page, lesson, answers[lesson.slug]!, solutions[lesson.slug]!))

  const [lining, cuffs, post, made, next] = [
    'Waxed cotton with a warm lining.',
    'New cuffs take a week.',
    'We post it back to you.',
    'Made to be repaired.',
    'Next in the shop: the Harbour sweater.',
  ]
  const note = [cuffs, post]

  test('a space picks at any depth, and > only one step inside', async ({ page }) => {
    const id = 'sentences-in-a-card'
    const shown = shownIn(descendantAndChild)
    const css = (selector: string) => writeSelector(startOf(id), selector)!
    const look = (text: string) => picks(page, text, id)
    expect(await look(startOf(id))).toEqual([lining, ...note, made])
    expect(await look(css('.card > p'))).toEqual([lining, made])
    expect(await look(css('.note p'))).toEqual(note)
    expect(await look(css('p'))).toEqual([lining, ...note, made, next])
    expect(await look(shown('The space is missing'))).toEqual([])
    expect(await look(css('.card .note'))).toHaveLength(1)
    expect(await look(shown('The names are the wrong way round'))).toEqual([])
    expect(await look(shown('Writing down every step on the way'))).toEqual(note)
    expect(await look(shown('Exactly one box in between'))).toEqual(note)

    // One more box around the sentences.
    const { scene } = experimentData(id)!
    const html = scene.html
      .replace('<div class="note">', '<div class="note"><div>')
      .replace('</div>', '</div></div>')
    const count = async (...pick: string[]) =>
      (await show(page, { html, target: '.card', pick })).picked!.paths.length
    expect(await count('.card > .note > p')).toBe(0)
    expect(await count('.note p')).toBe(2)

    await measure(page, shown('A > does not make a selector stronger'), id)
    for (const sentence of await bench(page).locator('.card p').all())
      await expect(sentence).toHaveCSS('background-color', 'rgb(255, 224, 138)')
  })

  test('the examples do what their text says', async ({ page }) => {
    const line = (selector: string) => read(page, selector, 'border-top-width')
    await measure(page, startOf('menu-inside-a-menu'), 'menu-inside-a-menu')
    expect([await line('.menu > li'), await line('.menu li li')]).toEqual(['2px', '0px'])
    const size = (selector: string) => read(page, selector, 'font-size')
    await measure(page, startOf('article-with-an-offer'), 'article-with-an-offer')
    expect([await size('.story > p'), await size('.offer p')]).toEqual(['20px', '16px'])
  })

  test('what is picked comes from the browser, also for a bad or a nested selector', async ({
    page,
  }) => {
    const html = '<main id="target"><p>a</p><div><p>b</p></div></main><p>c</p>'
    const pick = async (...chain: string[]) =>
      (await show(page, { html, css: 'p { color: red }', pick: chain })).picked
    expect(await pick('#target > p')).toEqual({ paths: ['0.0'], page: [] })
    expect(await pick('#target', '& > p')).toEqual({ paths: ['0.0'], page: [] })
    expect(await pick('#target', 'p')).toEqual({ paths: ['0.0', '0.1.0'], page: [] })
    expect((await pick('*'))!.page).toEqual(['html', 'body'])
    expect(await pick('p:hovver')).toBeNull()
    expect(await pick('#target', 'p:hovver')).toBeNull()
    expect(await pick('p, a:hovver')).toBeNull()
    // Nothing of the question stays behind.
    expect(
      await bench(page)
        .locator('html')
        .evaluate(() => [...document.styleSheets].map(({ cssRules }) => cssRules.length)),
    ).toContain(1)
    expect((await show(page, { html })).picked).toBeUndefined()
  })

  test('the strength we work out agrees with which rule wins', async ({ page }) => {
    // Every pair of selectors in the lessons that pick the same element, in both orders.
    for (const { experiment } of about.flatMap((one) => [
      { experiment: one.experiment },
      ...(one.examples ?? []),
    ])) {
      const { experiment: data, scene } = experimentData(experiment)!
      const names = data.selectors!.map(({ value }) => value)
      for (const one of names)
        for (const other of names) {
          const css = `${one} { z-index: 1 }\n${other} { z-index: 2 }`
          await show(page, { html: scene.html, base: scene.base, css, target: scene.target })
          const [a, b] = [one, other].map((name) => strengths([name])[0]!.specificity)
          const first = [0, 1, 2].map((i) => a![i]! - b![i]!).find(Boolean) ?? 0
          const wins = await bench(page)
            .locator('body')
            .evaluate(
              (body, [one, other]) =>
                [...body.querySelectorAll(one!)]
                  .filter((element) => element.matches(other!))
                  .map((element) => getComputedStyle(element).zIndex),
              [one, other],
            )
          for (const win of wins) expect(win, css).toBe(first > 0 ? '1' : '2')
        }
    }
  })
})

// ---------------------------------------------------------------- the lesson

async function open(page: Page, state: object = {}, lesson: Lesson = descendantAndChild) {
  await page.addInitScript(
    (value) => {
      if (self === top) localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode: 'explorer', predict: false, ...state } }),
  )
  await page.goto(lessonPath(lesson))
  await expect(panel(page)).toBeVisible({ timeout: 15_000 })
}
const panel = (page: Page) => page.getByRole('list').filter({ hasText: 'Level 1:' })
const marked = async (page: Page) =>
  (await panel(page).getByRole('listitem').allInnerTexts())
    .map((row) => row.replace(/\s+/g, ' ').trim())
    .filter((row) => row.includes('Picked'))
/** By the whole selector, because one can be the start of another. */
const choose = (page: Page, selector: string) =>
  page
    .getByRole('radiogroup', { name: 'Selector' })
    .locator('label')
    .filter({ has: page.getByText(selector, { exact: true }) })
    .getByRole('radio')
    .press('Space')
/** The numbers drawn in the preview are in a closed shadow root, so they are compared as pictures. */
const picture = (page: Page) => page.getByTitle(/^Preview/).screenshot()

test('the control, the list, the sentence and the preview change together', async ({ page }) => {
  await open(page)
  const said = page.locator('.work-readout')
  await expect(said).toContainText('.card p picks 4 of the 8 elements')
  expect(await marked(page)).toHaveLength(4)
  const before = await picture(page)
  await choose(page, '.card > p')
  await expect(said).toContainText('.card > p picks 2 of the 8 elements')
  expect(await marked(page)).toEqual([
    'Level 2: p Waxed cotton with a warm lining. Picked 1',
    'Level 2: p Made to be repaired. Picked 2',
  ])
  expect((await picture(page)).equals(before)).toBe(false)
  await expect(page.getByRole('group', { name: 'The rule you are changing' })).toHaveText(
    '.card > p { background-color: #ffe08a; }',
  )
  await page.getByRole('button', { name: 'Undo' }).press('Enter')
  await expect(said).toContainText('.card p picks 4')
})

test('beginners do not see the strength yet', async ({ page }) => {
  await open(page)
  await expect(page.getByText('Worked out by StyleLab')).toHaveCount(0)
})

test('a beginner solves the task with the keyboard and without code', async ({ page }) => {
  await open(page)
  await page.getByRole('tab', { name: /Practice/ }).click()
  await page.getByRole('button', { name: 'Start the task' }).press('Enter')
  await expect(page.getByText('Picked as the task asks: 2')).toContainText('Now 0')
  await choose(page, '.note p')
  await expect(page.getByText('Solved.')).toBeVisible()
})

test('the strength is labelled as worked out', async ({ page }) => {
  await open(page, { mode: 'experimenter' })
  await expect(page.getByText('.card p: IDs 0, classes 1, elements 1')).toBeVisible()
  await expect(page.getByText('Worked out by StyleLab, not measured.')).toBeVisible()
})

test('a selector that means nothing is explained', async ({ page }) => {
  await open(page)
  await page.getByRole('tab', { name: /Mistakes/ }).click()
  await page
    .getByRole('button', { name: 'Show it in the preview for “The space is missing”' })
    .press('Enter')
  await expect(page.locator('.work-readout')).toContainText('No element on this page fits')
  await expect(page.getByText('Set to .card.note in the code.')).toBeVisible()
  expect(await marked(page)).toEqual([])
})

test('comparing two selectors says how many each one picks', async ({ page }) => {
  await open(page)
  await page.getByRole('tab', { name: /Why/ }).click()
  await page.getByRole('button', { name: 'Compare', exact: true }).press('Enter')
  await page.getByRole('button', { name: 'Compare them in the preview' }).press('Enter')
  await expect(page.getByRole('row', { name: /Elements picked/ })).toContainText('4')
  await expect(page.getByRole('row', { name: /Elements picked/ })).toContainText('2')
})

test('the Lab has the same control and list', async ({ page }) => {
  await page.goto('/lab/menu-inside-a-menu')
  await expect(panel(page)).toBeVisible({ timeout: 15_000 })
  expect(await marked(page)).toHaveLength(3)
  await choose(page, '.menu li')
  await expect(page.locator('.work-readout')).toContainText('picks 5 of the 7 elements')
})

for (const colorScheme of ['light', 'dark'] as const)
  for (const lesson of about)
    test(`${lesson.slug} is accessible and fits a narrow phone, ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await open(page, { mode: 'engineer' }, lesson)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await page.setViewportSize({ width: 320, height: 720 })
      const wide = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
      await expect.poll(wide).toBeLessThanOrEqual(0)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })
