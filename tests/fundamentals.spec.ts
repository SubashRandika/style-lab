import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { lessons, type Lesson } from '../src/content/lessons'
import { browserStyles } from '../src/content/lessons/browser-styles'
import { cssom } from '../src/content/lessons/cssom'
import { invalidCss } from '../src/content/lessons/invalid-css'
import { lessonPath } from '../src/content/lessons/path'
import { resets } from '../src/content/lessons/resets'
import { rulesAndDeclarations } from '../src/content/lessons/rules-and-declarations'
import { valueStages } from '../src/content/lessons/value-stages'
import { whereCssLives } from '../src/content/lessons/where-css-lives'
import type { Change } from '../src/engines/diagnostics/goals'
import { bench, resize, start } from './bench'
import { boxOf, checkLesson, measure, read, see, shownIn, startOf } from './lesson'

// Every claim the lessons about the fundamentals make about what a learner sees, checked in the
// real browser, and the list of what the browser kept.

const answers: Record<string, Change> = {
  'rules-and-declarations': 'less',
  'when-css-is-not-understood': 'more',
  'where-css-lives': 'same',
  'styles-from-the-browser': 'less',
  'resets-and-normalising': 'same',
  'from-the-code-to-the-screen': 'less',
}
const solutions: Record<string, string[]> = {
  'rules-and-declarations': [
    '.card { width: 240px; padding: 16px }',
    '.card { /* width: 240px; */ padding: 16px; padding: 16px; width: 240px }',
  ],
  'where-css-lives': [
    '.notice { width: 152px; padding: 0 }',
    '.notice { width: 200px; padding: 0; box-sizing: border-box }',
  ],
  'styles-from-the-browser': [
    '.checks { list-style: none; margin: 0; padding: 0 }',
    '.checks { list-style: none }\n* { margin: 0; padding: 0 }',
  ],
  'resets-and-normalising': [
    '.checks { padding-left: 24px; margin-bottom: 16px }\n* { margin: 0; padding: 0 }',
    '.checks { padding-left: 24px }\n* { margin: 0; padding: 0 }\n.story p { margin-top: 16px }',
  ],
  'from-the-code-to-the-screen': [
    '.card { width: 240px; padding: 20px }',
    '.card { width: 240px; max-width: 300px; padding: 20px }',
  ],
  'when-css-is-not-understood': [
    '.card { width: 240px; padding: 20px }',
    '.card { widht: 240px; padding: 20 px; width: 280px; padding: 20px; box-sizing: border-box }',
  ],
}
const tried = (lesson: Lesson, title: string) =>
  lesson.tries!.find((one) => one.title === title)!.css!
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
    const tries = (title: string) => tried(invalidCss, title)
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

  test('rules: comments, lists of selectors and capitals do what the lesson says', async ({
    page,
  }) => {
    const id = 'rule-parts'
    const shown = shownIn(rulesAndDeclarations)
    const look = async (css: string) => {
      const { content, rect, available, padding } = await see(page, css, id)
      const width = rect.width === available ? 'row' : content.width
      return [width, padding[3], await read(page, '.card', 'background-color')]
    }
    const [blue, none] = ['rgb(223, 230, 240)', 'rgba(0, 0, 0, 0)']
    expect(await look(startOf(id))).toEqual([280, 20, blue])
    expect(await look(tried(rulesAndDeclarations, 'Switch a line off'))).toEqual([280, 0, blue])
    expect(await look(tried(rulesAndDeclarations, 'Write a second rule'))).toEqual([200, 20, blue])
    expect(await look(shown('An equals sign instead of the colon'))).toEqual(['row', 20, blue])
    expect(await look(shown('The dot is missing'))).toEqual([280, 20, blue])
    expect(await look(shown('A comment inside a comment'))).toEqual(['row', 20, none])
    expect(await look(shown('Capital letters'))).toEqual([200, 20, blue])

    const sizes = async (css: string) => {
      await measure(page, css, id)
      return [await read(page, '.card h2', 'font-size'), await read(page, '.card a', 'font-size')]
    }
    expect(await sizes(startOf(id))).toEqual(['18px', '16px'])
    expect(await sizes(tried(rulesAndDeclarations, 'Style two elements at once'))).toEqual([
      '24px',
      '24px',
    ])
    expect(await sizes(shown('A rule inside a rule'))).toEqual(['28px', '16px'])

    const wide = shown('Rules that start with @')
    for (const [width, padding] of [
      [399, 20],
      [400, 40],
    ] as const) {
      await resize(page, width)
      expect((await see(page, wide, id)).padding[3], `${width}`).toBe(padding)
    }
    // The example: one rule reaches all three.
    await measure(page, startOf('one-rule-for-three-buttons'), 'one-rule-for-three-buttons')
    const buttons = bench(page).locator('.plan')
    await expect(buttons).toHaveCount(3)
    for (const button of await buttons.all()) await expect(button).toHaveCSS('padding-left', '16px')
  })

  test('the style attribute beats the rule, except with !important', async ({ page }) => {
    const id = 'styles-in-two-places'
    const shown = shownIn(whereCssLives)
    const look = async (css: string) => {
      const { content, padding, gap } = await see(page, css, id)
      return [content.width, padding[3], gap]
    }
    expect(await look(startOf(id))).toEqual([240, 24, 16])
    expect(await look(tried(whereCssLives, 'Set the width'))).toEqual([180, 24, 16])
    expect(await look(tried(whereCssLives, 'Set the padding'))).toEqual([240, 24, 16])
    expect(await look(tried(whereCssLives, 'Set the space below'))).toEqual([240, 24, 40])
    expect(await look(shown('Changing the rule when the attribute wins'))).toEqual([240, 24, 16])
    expect(await look(shown('!important is stronger than the attribute'))).toEqual([240, 4, 16])
    // The task says that the notice is wider than the code asks for.
    expect((await see(page, whereCssLives.practice!.css, id)).rect.width).toBe(248)

    await measure(page, startOf('progress-from-the-html'), 'progress-from-the-html')
    const share = (await boxOf(page, '.bar')).width / (await boxOf(page, '.track')).width
    expect(share).toBeCloseTo(0.6, 2)
  })

  test('what the lesson says about code it does not run is true', async ({ page }) => {
    const read = (css: string, attribute = '') =>
      page.evaluate(
        ([text, style]) => {
          const sheet = new DOMParser().parseFromString(
            `<style>${text}</style><p style="${style}"></p>`,
            'text/html',
          )
          const rules = [...sheet.querySelector('style')!.sheet!.cssRules]
          return {
            kinds: rules.map((one) => one.constructor.name),
            attribute: sheet.querySelector('p')!.style.length,
          }
        },
        [css, attribute] as const,
      )
    const rule = '.a { color: red }'
    // The address is made up and loads nothing: a document from a parser never loads style sheets.
    expect((await read(`@import "data:text/css,";${rule}`)).kinds).toEqual([
      'CSSImportRule',
      'CSSStyleRule',
    ])
    expect((await read(`${rule}@import "data:text/css,";`)).kinds).toEqual(['CSSStyleRule'])
    expect((await read(rule, '.notice { padding: 4px }')).attribute).toBe(0)
    expect((await read(rule, 'padding: 4px')).attribute).toBeGreaterThan(0)
  })

  test('the browser styles a list, a heading and a button on its own', async ({ page }) => {
    const id = 'list-from-the-browser'
    const shown = shownIn(browserStyles)
    const look = async (css: string) => {
      const { margin, padding } = await see(page, css, id)
      return [margin, padding[3], await read(page, '.checks', 'list-style-type')]
    }
    const [some, none] = [
      [16, 0, 16, 0],
      [0, 0, 0, 0],
    ]
    expect(await look(startOf(id))).toEqual([some, 40, 'disc'])
    expect(await look(browserStyles.predict!.css)).toEqual([some, 0, 'disc'])
    expect(await look(tried(browserStyles, 'Take the margin away'))).toEqual([none, 40, 'disc'])
    expect(await look(tried(browserStyles, 'Take the dots away'))).toEqual([some, 40, 'none'])
    expect(await look(tried(browserStyles, 'Take all of it away'))).toEqual([none, 0, 'none'])
    expect(await look(shown('revert brings them back'))).toEqual([some, 40, 'disc'])
    expect(await look(shown('initial is something else'))).toEqual([some, 0, 'disc'])
    await measure(page, startOf(id), id)
    expect(parseFloat(await read(page, 'h2', 'font-size'))).toBe(24)
    await measure(page, shown('Choosing a heading by its size'), id)
    expect(await read(page, 'h2', 'font-size')).toBe('16px')

    // Without a margin of the list, the space that is left belongs to its neighbours.
    const bare = await see(page, tried(browserStyles, 'Take the margin away'), id)
    expect(bare.gap).toBe(16)

    for (const [one, same] of [
      ['button-with-its-own-font', false],
      ['button-that-follows-the-page', true],
    ] as const) {
      await measure(page, startOf(one), one)
      expect(await read(page, 'p', 'font-size')).toBe('20px')
      expect((await read(page, '.send', 'font-size')) === '20px', one).toBe(same)
    }
  })

  test('a reset loses against a class, unless its selector is strong', async ({ page }) => {
    const id = 'list-after-a-reset'
    const shown = shownIn(resets)
    const look = async (css: string) => {
      const { margin, padding, gap } = await see(page, css, id)
      return [margin[0], padding[3], gap]
    }
    const space = tried(resets, 'Reset the space')
    expect(await look(startOf(id))).toEqual([16, 24, 16])
    expect(await look(space)).toEqual([0, 24, 0])
    expect(await look(shown('A reset with a selector that is too strong'))).toEqual([0, 0, 0])
    expect(await look(shown('A reset in a layer'))).toEqual([0, 24, 0])
    // The heading, the list and the paragraph touch each other.
    await measure(page, space, id)
    const [heading, list] = [await boxOf(page, 'h2'), await boxOf(page, '.checks')]
    expect(Math.abs(list.top - heading.bottom)).toBeLessThan(0.5)

    const font = (property: string) => read(page, 'h2', property)
    expect([await font('font-size'), await font('font-weight')]).toEqual(['24px', '700'])
    await measure(page, tried(resets, 'Reset the heading too'), id)
    expect([await font('font-size'), await font('font-weight')]).toEqual(['16px', '400'])
    const chosen = await see(page, tried(resets, 'Keep the styles and choose the numbers'), id)
    expect([await font('margin-top'), chosen.margin[0], chosen.gap]).toEqual(['20px', 16, 16])
    // Nothing is left of the spaces in A, and B has those that it sets.
    expect((await see(page, resets.comparison!.a, id)).gap).toBe(0)
    expect((await see(page, resets.comparison!.b, id)).gap).toBe(16)
  })

  test('a width is computed first and used after the layout', async ({ page }) => {
    const id = 'value-stages'
    const shown = shownIn(valueStages)
    const used = async (css: string) => (await see(page, css, id)).content.width
    // 600 wide, with 24 on each side.
    expect(await used(startOf(id))).toBe(276)
    expect(await used(tried(valueStages, 'A width in em'))).toBe(192)
    expect(await used(tried(valueStages, 'A sum with a percentage'))).toBe(296)
    expect((await see(page, tried(valueStages, 'The word auto'), id)).rect.width).toBe(552)
    expect(await used(shown('Reading a size from the code'))).toBe(160)
    expect(await used(valueStages.practice!.css)).toBe(160)
    await measure(page, shown('Asking for a width that nobody uses'), id)
    expect(await read(page, '.card', 'width')).not.toMatch(/px$/)

    const inherited = shown('Children inherit the computed value')
    await measure(page, inherited, id)
    expect(await read(page, '.card h2', 'line-height')).toBe('24px')
    await measure(page, inherited.replace('150%', '1.5'), id)
    expect(await read(page, '.card h2', 'line-height')).toBe('48px')
  })
})

// ---------------------------------------------------------------- what the browser kept

async function open(page: Page, state: object = {}, lesson: Lesson = invalidCss) {
  await page.addInitScript(
    (value) => {
      if (self === top) localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode: 'explorer', predict: false, ...state } }),
  )
  await page.goto(lessonPath(lesson))
  const first = lesson.language === 'stages' ? stages(page) : list(page).first()
  // The other lessons have no list, but the buttons below need the same scripts.
  if (lesson.language) await expect(first).toBeVisible({ timeout: 15_000 })
  else await expect(page.getByText(/^What happened/)).toBeVisible({ timeout: 15_000 })
}
const list = (page: Page) => page.getByRole('table').filter({ hasText: 'The browser kept' })
const stages = (page: Page) => page.getByRole('table').filter({ hasText: 'Specified' })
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
  // The same words are also announced to screen readers, in an element nobody sees.
  const said = page
    .getByRole('paragraph')
    .filter({ hasText: 'so it ignores the declaration. It runs on' })
  await expect(said).toBeVisible()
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

test('the list shows the form in which the browser stores a value', async ({ page }) => {
  await open(page, {}, cssom)
  const color = ['background-color: #DFE6F0', 'background-color: rgb(223, 230, 240)']
  expect(await rows(page)).toEqual([
    ['width: 15em', 'width: 15em'],
    ['padding: 20px 20px 20px 20px', 'padding: 20px'],
    color,
  ])
  await attempt(page, 'A short colour')
  await expect(list(page)).toContainText('rgb(170, 187, 204)')
  await attempt(page, 'A zero without a unit')
  await expect(list(page)).toContainText('padding: 0px')
  await attempt(page, 'A comment and a typing mistake')
  await expect(list(page)).toContainText('no property with that name')
  await expect(list(page)).not.toContainText('15 letters')
})

test('a control says what the browser uses when the rule does not set it', async ({ page }) => {
  await open(page, {}, browserStyles)
  const note = page.getByText('Not set, so the browser uses 0px 0px 0px 40px.')
  await expect(note).toBeVisible()
  await page.getByRole('slider', { name: 'padding' }).press('ArrowRight')
  await expect(note).toBeHidden()
  await page.getByRole('radio', { name: 'margin', exact: true }).press('Space')
  await expect(page.getByText('Not set, so the browser uses 16px 0px 16px 0px.')).toBeVisible()
})

test('the table follows a width through its stages', async ({ page, browserName }) => {
  await open(page, {}, valueStages)
  const value = (stage: string) =>
    stages(page)
      .getByRole('row', { name: new RegExp(`^${stage}`) })
      .getByRole('cell')
  /** A browser without this answer says so, and never shows another number in its place. */
  const computed = async (text: string) => {
    const can = await page.evaluate(() => 'computedStyleMap' in Element.prototype)
    if (browserName === 'chromium') expect(can).toBe(true)
    await expect(value('Computed')).toHaveText(
      can ? text : 'This browser does not tell it to a page.',
    )
  }
  await expect(value('Specified')).toHaveText('50%')
  await computed('50%')
  await expect(value('Used')).toHaveText(/^[\d.]+px$/)
  await expect(value('Actual')).toContainText('Explained, not measured.')

  // The row that the lesson is about can be seen without scrolling, whatever was tried.
  for (const { title, text } of valueStages.tries!) {
    await attempt(page, title)
    await expect(page.getByText(text)).toBeVisible()
    await expect(value('Used')).toBeInViewport({ ratio: 1 })
  }

  await attempt(page, 'A width in em')
  await expect(value('Specified')).toHaveText('12em')
  await computed('192px')
  await expect(value('Used')).toHaveText('192px')
  await attempt(page, 'The word auto')
  await computed('auto')
  await expect(value('Used')).toHaveText(/^[\d.]+px$/)

  await page.getByRole('tab', { name: /Mistakes/ }).click()
  await show(page, 'Asking for a width that nobody uses')
  await expect(value('Used')).toHaveText('There is none: width does nothing on this element.')
  await show(page, 'Reading a size from the code')
  await computed('400px')
  await expect(value('Used')).toHaveText('160px')
})

test('code that the preview does not run is marked as explained', async ({ page }) => {
  for (const lesson of lessons.filter((one) => one.explained)) {
    await open(page, {}, lesson)
    await page.getByRole('tab', { name: /Why/ }).click()
    await expect(page.getByRole('heading', { name: 'To read, not to try' })).toBeVisible()
    await expect(page.getByText('The preview does not run this code.')).toBeVisible()
    for (const { code } of lesson.explained!)
      await expect(
        page
          .locator('pre')
          .filter({ hasText: code.split('\n')[0]! })
          .first(),
      ).toBeVisible()
  }
})

test('a beginner goes through the whole module with the keyboard', async ({ page }) => {
  test.slow()
  const all = lessons.filter((one) => one.module === 'fundamentals')
  await open(page, {}, all[0])
  for (const [index, lesson] of all.entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title)
    await page.getByRole('tab').last().focus()
    await page.keyboard.press('End')
    const next = page.getByRole('link', { name: /^Next lesson/ })
    if (index === all.length - 1) await expect(next).toHaveCount(0)
    else await next.press('Enter')
  }
})

for (const lesson of lessons.filter((one) => one.module === 'fundamentals'))
  for (const colorScheme of ['light', 'dark'] as const)
    test(`${lesson.slug} has no accessibility problems and fits a phone, ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await page.emulateMedia({ colorScheme })
      await open(page, {}, lesson)
      const wide = () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      const check = async () => {
        expect((await new AxeBuilder({ page }).exclude('iframe').analyze()).violations).toEqual([])
        expect(await page.evaluate(wide)).toBe(0)
      }
      // With a reason in the list, or with another value in the table.
      await page.getByRole('button', { name: lesson.tries!.at(-1)!.title }).press('Enter')
      await expect(page.getByText(lesson.tries!.at(-1)!.text)).toBeVisible()
      await check()
      await page.getByRole('tab', { name: /Why/ }).click()
      await check()
    })
