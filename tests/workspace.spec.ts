import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test, type Locator, type Page, type Request } from '@playwright/test'
import { experimentData } from '../src/content/experiments/data'
import { lessons } from '../src/content/lessons'
import { declarationsFor } from '../src/engines/css/source'

const LESSON = '/learn/flexbox/justify-content'
const COLUMNS = 'grid-template-columns'
const AREAS = 'grid-template-areas'
type Mode = 'explorer' | 'experimenter' | 'engineer'

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
})
test.afterEach(() => expect(errors).toEqual([]))

async function open(page: Page, path: string, mode: Mode = 'experimenter') {
  // Runs in every frame, and the preview has no storage.
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode, code: { open: mode !== 'explorer', size: 45 } } }),
  )
  await page.goto(path)
  await measured(page)
}
/** The preview has answered and the panels that load later are there. */
async function measured(page: Page) {
  await expect(page.getByText('Size on screen')).toBeAttached({ timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'What happened' })).toBeAttached()
  if (await page.getByRole('button', { name: 'Hide code' }).isVisible())
    await expect(page.getByRole('tab', { name: 'CSS' })).toBeVisible()
}

const preview = (page: Page) => page.frameLocator('iframe')
const target = (page: Page) =>
  preview(page).locator('.site-nav, .card, .search, .photo, .done, .products, .page').first()
/** Chromium reports flex-start as flow-start, and flex-end as flow-end. */
const computed = async (page: Page, property: string) =>
  (
    await target(page).evaluate(
      (element, name) => getComputedStyle(element).getPropertyValue(name),
      property,
    )
  ).replace(/^flow-/, 'flex-')
const codePanel = (page: Page) =>
  page.getByRole('region', { name: 'Code', exact: true }).getByRole('tabpanel')
const code = (page: Page) => codePanel(page).locator('pre').first()
const section = (page: Page, title: string) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .last()
const dock = (page: Page) => page.getByRole('region', { name: 'Values', exact: true })
/** Opens the control of another property of the experiment, if it is not open. */
const also = (page: Page, property: string) =>
  dock(page)
    .getByRole('radiogroup', { name: 'Change it together with' })
    .getByRole('radio', { name: property, exact: true })
    .check()
/** Opens a step of the lesson. */
const step = (page: Page, name: string) =>
  page.getByRole('tab', { name: new RegExp(`^\\d\\. ${name}`) }).click()
const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
const kept = (page: Page) => expect(page.getByText('Your changes are kept')).toBeVisible()

/** The editor asks the browser which computer this is, and WebKit always answers "a Mac". */
async function selectAll(page: Page) {
  const mac = await page.evaluate(() => navigator.userAgent.includes('Mac'))
  await page.keyboard.press(mac ? 'Meta+a' : 'Control+a')
}

/** Replaces everything in the code editor. */
async function write(page: Page, language: 'CSS' | 'HTML', text: string) {
  await page.getByRole('tab', { name: language }).click()
  const edit = page.getByRole('button', { name: `Edit ${language}` })
  if (await edit.isVisible()) await edit.click()
  const editor = field(page, language)
  await editor.focus()
  await selectAll(page)
  // On one line: in Firefox the test tool repeats some lines. A real paste does not.
  await page.keyboard.insertText(text.replaceAll('\n', ' '))
  // The editor closes an open bracket by itself. That bracket is after the cursor.
  await page.keyboard.press('Delete')
}

// ---------------------------------------------------------------- controls

async function setNumber(page: Page, name: string, value: string) {
  await field(page, name).fill(value)
  await page.keyboard.press('Enter')
}
const changes: [string, (page: Page) => Promise<void>, string, string, string][] = [
  [
    'justify-content',
    (page) => page.getByRole('radio', { name: 'center' }).check(),
    'justify-content',
    'center',
    'justify-content: center',
  ],
  [
    'display',
    (page) => page.getByRole('radio', { name: /^flex(?!-)/ }).check(),
    'display',
    'flex',
    'display: flex',
  ],
  [
    'width',
    (page) => setNumber(page, 'width, exact value', '340'),
    'width',
    '340px',
    'width: 340px',
  ],
  [
    'height',
    (page) => setNumber(page, 'height, exact value', '222'),
    'height',
    '222px',
    'height: 222px',
  ],
  [
    'padding',
    (page) => setNumber(page, 'padding, exact value', '44'),
    'padding-left',
    '44px',
    'padding: 44px',
  ],
  [
    'margin',
    (page) => setNumber(page, 'margin-bottom', '61'),
    'margin-bottom',
    '61px',
    'margin: 0px 0px 61px 0px',
  ],
  [
    'border-radius',
    (page) => setNumber(page, 'border-radius, exact value', '33'),
    'border-top-left-radius',
    '33px',
    'border-radius: 33px',
  ],
  [
    'background-color',
    (page) => page.locator('input[type=color]').first().fill('#336699'),
    'background-color',
    'rgb(51, 102, 153)',
    'background-color: #336699',
  ],
]
for (const [property, change, name, value, written] of changes) {
  test(`the ${property} control changes the real page, the code and the explanation`, async ({
    page,
  }) => {
    await open(page, `/lab/${property}`)
    const before = await section(page, 'What happened').innerText()
    expect(await computed(page, name)).not.toBe(value)
    await change(page)
    await expect.poll(() => computed(page, name)).toBe(value)
    await expect(code(page)).toContainText(`${written};`)
    await expect.poll(() => section(page, 'What happened').innerText()).not.toBe(before)
  })
}

test('the numbers in the explanation are the real ones', async ({ page }) => {
  await open(page, LESSON)
  for (const value of [
    'flex-start',
    'center',
    'space-between',
    'flex-end',
    'space-around',
    'space-evenly',
  ]) {
    await page.getByRole('radio', { name: value }).check()
    await expect.poll(() => computed(page, 'justify-content')).toBe(value)
    // Measured again here, without the app's own code.
    const [free, before, between, after] = await target(page).evaluate((nav) => {
      const own = nav.getBoundingClientRect()
      const items = [...nav.children].map((item) => item.getBoundingClientRect())
      const used = items.reduce((sum, { width }) => sum + width, 0)
      const all = [
        own.width - used - 8 * (items.length - 1),
        items[0]!.left - own.left,
        items[1]!.left - items[0]!.right,
        own.right - items.at(-1)!.right,
      ]
      return all.map((number) => Math.round(number * 10) / 10)
    })
    const shown = section(page, 'What happened').locator('.text-measure')
    await expect(async () => {
      const numbers = (await shown.allTextContents()).map(parseFloat)
      const expected = [free!, before!, between!, after!, 8]
      expect(numbers).toHaveLength(5)
      numbers.forEach((number, index) =>
        expect(Math.abs(number - expected[index]!), `${value} ${index}`).toBeLessThanOrEqual(0.2),
      )
    }).toPass({ timeout: 5000 })
  }
})

test('what happened is said once, below the preview, and moves nothing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, LESSON, 'explorer')
  const said = section(page, 'What happened')
  // Between the preview and the panel, for the eye and for the keyboard.
  const order = await page.evaluate(() => {
    const at = (selector: string) => document.querySelector(selector)!
    const heading = [...document.querySelectorAll('h2')].find((one) =>
      /What happened/.test(one.textContent),
    )!
    const after = (a: Element, b: Element) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    return [after(at('iframe'), heading), after(heading, at('section[aria-label="Lesson"]'))]
  })
  expect(order).toEqual([true, true])
  const y = async (one: Locator) => (await one.boundingBox())!.y
  expect(await y(said)).toBeGreaterThan(await y(page.locator('iframe')))

  // Every text that a screen reader hears.
  await page.evaluate(() => {
    const heard: string[] = []
    Object.assign(window, { heard })
    const status = [...document.querySelectorAll('.work-readout [role=status]')].at(-1)!
    new MutationObserver(() => status.textContent && heard.push(status.textContent)).observe(
      status,
      { subtree: true, childList: true, characterData: true },
    )
  })
  const control = page.getByRole('radiogroup', { name: 'justify-content' })
  const before = await y(control)
  await page.getByRole('radio', { name: 'center' }).check()
  await expect(said).toContainText('Half goes before the first item')
  expect(Math.abs((await y(control)) - before)).toBeLessThanOrEqual(1)
  await page.waitForTimeout(1200)
  const heard = await page.evaluate(() => (window as unknown as { heard: string[] }).heard)
  expect(heard).toHaveLength(1)
  expect(heard[0]).toContain('Half goes before the first item')
})

test('dragging a slider is one step to undo, and its range fits a typed value', async ({
  page,
}) => {
  await open(page, '/lab/width')
  const slider = page.getByRole('slider', { name: 'width' })
  await slider.scrollIntoViewIfNeeded()
  const box = (await slider.locator('xpath=../..').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  expect(await computed(page, 'width')).not.toBe('280px')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => computed(page, 'width')).toBe('280px')
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()

  await field(page, 'Value').fill('900px')
  await page.keyboard.press('Enter')
  await expect(slider).toHaveValue('900')
  await expect.poll(() => computed(page, 'width')).toBe('900px')
})

// ---------------------------------------------------------------- the dock

for (const area of new Set(lessons.map((lesson) => lesson.module)))
  test(`every lesson about ${area} shows its values below the preview`, async ({ page }) => {
    test.setTimeout(150_000)
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const lesson of lessons.filter((one) => one.module === area)) {
      await page.goto(`/learn/${area}/${lesson.slug}`)
      const outcome = page.locator('.work-readout h2').first()
      await expect(outcome).toBeVisible({ timeout: 15_000 })
      // RD-AC04. The editors of whole grids and colours are taller, and a page may scroll for them.
      // So does the text that says that this browser does not have the property.
      const { property, control } = experimentData(lesson.experiment)!.properties[0]!
      const known = await page.evaluate((one) => CSS.supports(one, 'initial'), property)
      if (known && ['choice', 'length', 'sides', 'number'].includes(control.type)) {
        const ends = await page.evaluate(() =>
          ['iframe', '.work-readout', '[aria-label="Values"] fieldset'].map((one) =>
            Math.round(document.querySelector(one)!.getBoundingClientRect().bottom),
          ),
        )
        expect.soft(Math.max(...ends), `${lesson.slug}: ${ends}`).toBeLessThanOrEqual(900)
      }
      // RD-AC06. The browser is asked what it makes of the value, and draws exactly that.
      await page.getByRole('radio', { name: 'Experimenter' }).check()
      const wrong = await dock(page)
        .locator('label')
        .evaluateAll((tiles) =>
          tiles.flatMap((tile) => {
            const box = tile.querySelector<HTMLElement>(':scope > span[aria-hidden]')
            if (!box) return []
            const property = tile.closest('[role=radiogroup]')!.getAttribute('aria-label')!
            const value = tile.querySelector('code')!.textContent
            const drawn = property === 'align-self' ? box.children[1]! : box
            const probe = document.body.appendChild(document.createElement('i'))
            probe.style.setProperty(property, value)
            const wanted = getComputedStyle(probe).getPropertyValue(property)
            probe.remove()
            const { display } = getComputedStyle(box)
            return getComputedStyle(drawn).getPropertyValue(property) === wanted
              ? [display]
              : [`${property}: ${value}`]
          }),
        )
      const layout =
        area === 'grid' ? 'grid' : /auto-flow/.test(lesson.experiment) ? 'grid' : 'flex'
      expect.soft([...new Set(wrong)].join(), lesson.slug).toMatch(new RegExp(`^(${layout})?$`))
      await page.getByRole('radio', { name: 'Explorer' }).check()
    }
  })

test('the rule in the dock is the one in the code, and marks what you can change', async ({
  page,
}) => {
  await open(page, LESSON)
  const rule = page.getByRole('group', { name: 'The rule you are changing' })
  const agrees = async () => {
    const css = (await code(page).textContent())!
    const lines = declarationsFor(css, '.site-nav').map(
      ({ property, value }) => `${property}: ${value};`,
    )
    await expect(rule).toHaveText(`.site-nav { ${lines.join(' ')} }`)
  }
  await agrees()
  await expect(rule.locator('mark')).toHaveText(['8px', 'space-between'])
  await dock(page).getByRole('radio', { name: 'center' }).check()
  await expect(rule.locator('mark')).toHaveText(['8px', 'center'])
  await agrees()
  await also(page, 'align-items')
  await expect(rule.locator('mark')).toHaveText(['center'])
  await dock(page)
    .getByRole('button', { name: /align-items/ })
    .click()
  await page.getByRole('option', { name: 'flex-end' }).click()
  await expect(rule.locator('mark')).toHaveText(['center', 'flex-end'])
  await agrees()

  // An open bracket: the text as it is written, and controls that wait.
  const broken = '.site-nav { display: flex; justify-content: center'
  await write(page, 'CSS', broken)
  await expect(dock(page)).toContainText(broken)
  await expect(rule).toHaveCount(0)
  for (const group of await dock(page).locator('fieldset').all())
    await expect(group).toHaveAttribute('disabled')
  await expect(section(page, 'Why nothing happened')).toContainText('bracket')
  await write(page, 'CSS', '.site-nav { display: flex; }')
  await expect(dock(page)).toContainText('Not set, so the browser uses its own default.')
})

test('the code editor opens in its own colours, also with less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/learn/box-model/the-box')
  await write(page, 'CSS', '.card { padding: 9px; }')
  const colors = await page
    .locator('.monaco-editor')
    .first()
    .evaluate((editor) => {
      const probe = editor.parentElement!.appendChild(document.createElement('span'))
      probe.style.cssText = 'transition: none; background-color: var(--bg)'
      const wanted = getComputedStyle(probe).backgroundColor
      probe.remove()
      return { wanted, used: getComputedStyle(editor).backgroundColor }
    })
  expect(colors.used).toBe(colors.wanted)
})

test('Explorer offers the other properties a lesson needs, and all of them during a task', async ({
  page,
}) => {
  await open(page, '/learn/box-model/the-box', 'explorer')
  const lesson = lessons.find(({ slug }) => slug === 'the-box')!
  const { experiment, properties } = experimentData(lesson.experiment)!
  const offered = () =>
    dock(page)
      .getByRole('radiogroup', { name: 'Change it together with' })
      .getByRole('radio')
      .evaluateAll((all) => all.map((one) => (one as HTMLInputElement).value))
  expect(await offered()).toEqual(
    properties
      .slice(1)
      .map((one) => one.property)
      .filter((one) => experiment.basics!.includes(one)),
  )
  await step(page, 'Practice')
  await page.getByRole('button', { name: 'Start the task' }).click()
  await expect.poll(offered).toEqual(properties.slice(1).map((one) => one.property))
})

// ---------------------------------------------------------------- agreement

test('controls, code and preview agree, whichever one was changed', async ({ page }) => {
  await open(page, LESSON)
  const agree = async (value: string) => {
    await expect(page.getByRole('radio', { name: value })).toBeChecked()
    await expect.poll(() => computed(page, 'justify-content')).toBe(value)
    await expect(field(page, 'Value')).toHaveValue(value)
  }
  await agree('space-between')
  await write(page, 'CSS', '.site-nav { display: flex; justify-content: flex-end; /* mine */ }')
  await agree('flex-end')
  await page.getByRole('radio', { name: 'center' }).check()
  await agree('center')
  await field(page, 'Value').fill('space-evenly')
  await page.keyboard.press('Enter')
  await agree('space-evenly')
  // The open editor followed every step, and what the learner wrote is still there.
  await page.getByRole('button', { name: 'Stop editing' }).click()
  await expect(code(page)).toHaveText(
    '.site-nav { display: flex; justify-content: space-evenly; /* mine */ }',
  )
  for (const value of ['center', 'flex-end', 'space-between']) {
    await page.getByRole('button', { name: 'Undo' }).click()
    await agree(value)
  }
})

test('a value only the code can hold is shown as set in the code', async ({ page }) => {
  await open(page, '/lab/justify-content', 'explorer')
  await page.getByRole('button', { name: 'Show code' }).click()
  await write(page, 'CSS', '.site-nav { display: flex; justify-content: left; }')
  await expect(page.getByText('Set to left in the code.')).toBeVisible()
  await expect(
    page.getByRole('radiogroup', { name: 'justify-content' }).locator('input:checked'),
  ).toHaveCount(0)
})

// ---------------------------------------------------------------- why nothing happened

const problems: [string, string, RegExp, string | null][] = [
  [
    'no container',
    '.site-nav { display: block; justify-content: center; }',
    /only affects a flex, grid/,
    'display: flex',
  ],
  [
    'no free space',
    '.site-nav { display: flex; width: max-content; justify-content: center; }',
    /must be free space left/,
    null,
  ],
  [
    'a misspelt value',
    '.site-nav { display: flex; justify-content: centre; }',
    /does not accept “centre” for justify-content.*Did you mean center/,
    'justify-content: center',
  ],
  [
    'an overriding rule',
    '.site-nav { display: flex; justify-content: center; }\nnav.site-nav { justify-content: flex-end; }',
    /Another rule wins for justify-content: nav\.site-nav/,
    null,
  ],
  [
    'an unknown property',
    '.site-nav { display: flex; justify-contents: center; }',
    /does not know a property called justify-contents/,
    null,
  ],
  [
    'nothing to match',
    '.site-nav { display: none; justify-content: center; }',
    /display: none removes the element/,
    'display: block',
  ],
]
for (const [name, css, reason, fix] of problems) {
  test(`says why nothing happened: ${name}`, async ({ page }) => {
    await open(page, LESSON)
    await write(page, 'CSS', css)
    const why = page
      .locator('section')
      .filter({
        has: page.getByRole('heading', { name: /Why nothing happened|Something has no effect/ }),
      })
      .last()
    await expect(why).toContainText(reason)
    await expect(why.getByRole('button')).toHaveCount(fix ? 1 : 0)
    // Nothing is changed before the learner asks for it.
    await expect(page.getByRole('status').filter({ hasText: reason })).toBeAttached()
    if (!fix) return
    await why.getByRole('button', { name: `Use ${fix}` }).click()
    const [property, value] = fix.split(': ') as [string, string]
    await expect.poll(() => computed(page, property)).toBe(value)
    await expect(why.getByText(reason)).toHaveCount(0)
  })
}

test('an invalid typed value is explained and changes nothing', async ({ page }) => {
  await open(page, LESSON)
  const value = field(page, 'Value')
  for (const [typed, message] of [
    ['middle-ish', /does not accept “middle-ish” for justify-content/],
    ['center; color: red', /Type one value/],
  ] as const) {
    await value.fill(typed)
    await page.keyboard.press('Enter')
    await expect(page.getByText(message)).toBeVisible()
    await expect(value).toHaveValue(typed)
    await expect(value).toHaveAttribute('aria-invalid', 'true')
    expect(await computed(page, 'justify-content')).toBe('space-between')
    await expect(code(page)).toContainText('justify-content: space-between;')
  }
  // Any other change replaces the refused text.
  await page.getByRole('radio', { name: 'center' }).check()
  await expect(value).toHaveValue('center')
})

test('an unclosed bracket turns the controls off until it is closed', async ({ page }) => {
  await open(page, LESSON)
  await write(page, 'CSS', '.site-nav { display: flex;')
  await expect(page.getByText('is not closed, so the browser has to guess')).toBeVisible()
  await expect(
    page.getByRole('radiogroup', { name: 'justify-content' }).locator('input').first(),
  ).toBeDisabled()
  await write(page, 'CSS', '.site-nav { display: flex; }')
  await page.getByRole('radio', { name: 'center' }).check()
  await expect.poll(() => computed(page, 'justify-content')).toBe('center')
})

test('typing in the editor gives exactly what was typed', async ({ page }) => {
  await open(page, LESSON)
  await page.getByRole('tab', { name: 'HTML' }).click()
  await page.getByRole('button', { name: 'Edit HTML' }).click()
  await field(page, 'HTML').focus()
  await selectAll(page)
  await page.keyboard.type('<b class="site-nav">one</b><p>two</p>')
  await page.getByRole('button', { name: 'Stop editing' }).click()
  await expect(code(page)).toHaveText('<b class="site-nav">one</b><p>two</p>')
})

test('code has the same colours in the panel and in the editor', async ({ page }) => {
  await open(page, '/learn/grid/named-areas')
  const panel = codePanel(page)
  const colourOf = (text: string) =>
    panel
      .locator('span:not(:has(*))')
      .filter({ hasText: text })
      .first()
      .evaluate((element) => getComputedStyle(element).color)
  const check = async (texts: string[]) => {
    const before = await Promise.all(texts.map(colourOf))
    expect(new Set(before).size).toBe(texts.length)
    await panel.getByRole('button', { name: /^Edit/ }).click()
    await expect(panel.getByRole('textbox')).toBeAttached()
    await expect.poll(() => Promise.all(texts.map(colourOf))).toEqual(before)
  }
  await expect(panel.locator('mark')).toHaveText(/^grid-template-areas:[^;]+$/)
  // The value of grid-template-areas starts on a line of its own.
  await check(['page', 'grid-template-areas', '1fr', 'header'])
  await page.getByRole('tab', { name: 'HTML' }).click()
  await check(['div', 'class', '"page"'])
})

test('the code editor is downloaded only when it is used, and stays small', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Only Chromium reports the size of what was downloaded.')
  const scripts: Request[] = []
  page.on('requestfinished', (request) => {
    if (new URL(request.url()).pathname.endsWith('.js')) scripts.push(request)
  })
  await open(page, LESSON)
  await page.waitForLoadState('networkidle')
  const before = scripts.length
  await page.getByRole('button', { name: 'Edit CSS' }).click()
  await expect(field(page, 'CSS')).toBeFocused({ timeout: 15_000 })
  await page.keyboard.type(' ')
  await page.waitForLoadState('networkidle')
  const sizes = await Promise.all(scripts.slice(before).map((request) => request.sizes()))
  const kilobytes = sizes.reduce((sum, { responseBodySize }) => sum + responseBodySize, 0) / 1024
  console.log(`code editor: ${Math.round(kilobytes)} KB in ${sizes.length} files`)
  expect(kilobytes).toBeGreaterThan(200) // Otherwise it was part of the page, or not measured.
  expect(kilobytes).toBeLessThan(1200)
})

test('a click in the code editor puts the cursor where it was clicked, also after scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, BOX_SIZING)
  await page.getByRole('button', { name: 'Edit CSS' }).click()
  await expect(field(page, 'CSS')).toBeFocused({ timeout: 15_000 })
  // Away and back, because the editor scrolls when it gets the focus.
  await page.getByRole('radio', { name: 'content-box' }).focus()
  const line = codePanel(page).locator('.view-line', { hasText: 'width:' }).first()
  await line.hover()
  await page.mouse.wheel(0, 60)
  await page.waitForTimeout(300)
  await line.click()
  await page.keyboard.type('qq')
  await expect(codePanel(page).locator('.view-line', { hasText: 'qq' })).toContainText('width:')
})

for (const [width, height] of [
  [1440, 900],
  [1366, 650],
] as const)
  test(`the preview stays in view while you edit the code at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    for (const path of [LESSON, BOX_SIZING, '/lab/justify-content']) {
      await open(page, path)
      await page.getByRole('button', { name: 'Edit CSS' }).click()
      const editor = codePanel(page).locator('.view-line').first()
      await expect(editor).toBeInViewport({ timeout: 15_000 })
      const frame = page.locator('iframe')
      await expect(frame).toBeInViewport({ ratio: 1 })
      // In view, and with nothing on top of it.
      const seen = await frame.evaluate((one) => {
        const { left, top, right, bottom } = one.getBoundingClientRect()
        return [top + 4, bottom - 4].map(
          (y) => document.elementFromPoint((left + right) / 2, y) === one && bottom - top > 180,
        )
      })
      expect(seen, path).toEqual([true, true])
    }
  })

// ---------------------------------------------------------------- undo, redo, reset

test('undo, redo and reset work with buttons and keys', async ({ page }) => {
  await open(page, LESSON)
  const value = () => computed(page, 'justify-content')
  await page.getByRole('radio', { name: 'center' }).check()
  await page.getByRole('radio', { name: 'flex-end' }).check()
  await expect.poll(value).toBe('flex-end')
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(value).toBe('center')
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(value).toBe('space-between')
  await page.keyboard.press('ControlOrMeta+Shift+z')
  await expect.poll(value).toBe('center')
  await page.keyboard.press('ControlOrMeta+y')
  await expect.poll(value).toBe('flex-end')
  await write(page, 'HTML', '<nav class="site-nav"><a>One</a></nav>')
  await expect(target(page).locator('a')).toHaveCount(1)
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect.poll(value).toBe('space-between')
  await expect(target(page).locator('a')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Reset' })).toBeDisabled()
  // Reset is a step like any other.
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(target(page).locator('a')).toHaveCount(1)
})

// ---------------------------------------------------------------- selecting

test('elements can be selected by clicking or from the list', async ({ page }) => {
  await open(page, LESSON)
  await page.getByRole('tab', { name: 'Computed' }).click()
  const panel = codePanel(page)
  await expect(panel).toContainText('nav.site-nav')
  await preview(page).getByRole('link', { name: 'Repairs' }).click()
  const chosen = page.getByRole('button', { name: /Selected element/ })
  await expect(chosen).toContainText('a “Repairs”')
  const width = await preview(page)
    .getByRole('link', { name: 'Repairs' })
    .evaluate((link) => getComputedStyle(link).width)
  await expect(
    panel
      .locator('div')
      .filter({ has: page.getByText('width', { exact: true }) })
      .last(),
  ).toContainText(width)
  await chosen.click()
  await page.getByRole('option', { name: /^h1/ }).click()
  await expect(panel).toContainText('h1')
  await expect(panel).toContainText('22px')
})

// ---------------------------------------------------------------- X-Ray

test('the X-Ray says in numbers what it draws, and how the size adds up', async ({ page }) => {
  await open(page, '/lab/padding')
  await expect(page.getByRole('heading', { name: 'X-Ray' })).toBeHidden()
  const toggle = page.getByRole('switch', { name: 'X-Ray' })
  await toggle.focus()
  await page.keyboard.press('Space')
  const xray = section(page, 'X-Ray')
  await setNumber(page, 'padding, exact value', '31')
  await expect(xray.getByRole('row', { name: /^padding/ })).toHaveText('padding31313131')
  await expect(xray).toContainText('content 280 + padding 62 = 342px')
  await expect(xray).toContainText('width: 280px covers only the content')
  await expect(xray).toContainText('Your CSS sets no height')
  await page.getByRole('button', { name: /box-sizing/ }).click()
  await page.getByRole('option', { name: 'border-box' }).click()
  await expect(xray).toContainText('content 218 + padding 62 = 280px')
  await expect(xray).toContainText('width: 280px covers everything up to the border')
  expect((await target(page).boundingBox())!.width).toBe(280)

  // It follows the selected element, and says so when there is nothing true to draw.
  await preview(page).getByRole('link').click()
  await expect(xray).toContainText('The layers of a, measured')
  await expect(xray).not.toContainText('Your CSS')
  await page.getByRole('button', { name: /Selected element/ }).click()
  await page.getByRole('option', { name: /^article/ }).click()
  await write(page, 'CSS', '.card { width: 200px; rotate: 5deg }')
  await expect(xray).toContainText('is turned or scaled')
  await expect(xray.getByRole('table')).toBeHidden()

  await page.reload()
  await expect(toggle).toBeChecked()
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(xray).toBeHidden()
})

test('the X-Ray of a flex container says in numbers what it draws', async ({ page }) => {
  await open(page, '/learn/flexbox/flex-grow')
  await page.getByRole('switch', { name: 'X-Ray' }).focus()
  await page.keyboard.press('Space')
  await page.getByRole('tab', { name: 'X-Ray' }).click()
  const xray = section(page, 'X-Ray')
  // The field is selected, and what matters is the container it is in.
  await expect(xray).toContainText('How form.bar arranges its items')
  await expect(xray).toContainText('Main axisleft to right')
  const tables = xray.getByRole('table')
  await expect(tables).toHaveCount(2)
  const row = (table: number, name: string) => tables.nth(table).getByRole('row', { name })
  const width = async () => Math.round((await target(page).boundingBox())!.width * 100) / 100
  const cells = async () =>
    (await row(0, 'input.search').getByRole('cell').allTextContents()).map(Number)
  const [start, change, size] = await cells()
  expect(start).toBe(90)
  expect(size).toBeCloseTo(await width(), 1)
  expect(start! + change!).toBeCloseTo(size!, 1)
  await expect(xray).toContainText('Still free: 0px')

  await setNumber(page, 'flex-grow, exact value', '0')
  await expect.poll(cells).toEqual([90, 0, 90])
  await expect(xray).not.toContainText('Still free: 0px')

  await write(page, 'CSS', '.search { flex-grow: 1 } .bar { flex-direction: row-reverse }')
  await expect(xray).toContainText('Main axisright to left')
  await write(page, 'CSS', '.search { flex-grow: 1 } .bar { flex-flow: column wrap }')
  await expect(xray).toContainText('Main axistop to bottom')
  await expect(tables.first()).toContainText('Height, along the main axis')

  // The same element also has a box, and an element outside any flex container has only that.
  const view = page.getByRole('button', { name: /Show$/ })
  const choose = async (name: string) => {
    await view.click()
    await page.getByRole('option', { name, exact: true }).click()
  }
  await choose('Box')
  await expect(xray).toContainText('The layers of input.search')
  await choose('Flex')
  await write(page, 'CSS', '.search { flex-grow: 1 } .bar { display: block }')
  await expect(xray).toContainText('The layers of input.search')
  await view.click()
  await expect(page.getByRole('option', { name: 'Position' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Flex' })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(section(page, 'Why nothing happened')).toContainText('needs display: flex')
})

test('flex-grow can be set without dragging, and other values are left alone', async ({ page }) => {
  await open(page, '/learn/flexbox/flex-grow', 'explorer')
  const happened = section(page, 'What happened')
  await expect(happened).toContainText('is the only item that grows')
  await setNumber(page, 'flex-grow, exact value', '2.5')
  await expect.poll(() => computed(page, 'flex-grow')).toBe('2.5')
  await page.getByRole('radio', { name: 'Experimenter' }).first().check()
  await write(page, 'CSS', '.search { flex-grow: calc(1 + 1) }')
  await expect(dock(page)).toContainText('Set to calc(1 + 1) in the code')
  expect(await computed(page, 'flex-grow')).toBe('2')
  await write(page, 'CSS', '.search { }')
  await expect(dock(page)).toContainText('Not set, so the browser uses 0')
  // The flex shorthand sets it too.
  await write(page, 'CSS', '.search { flex: 3 }')
  await expect(dock(page)).toContainText('Not set on its own, so the browser uses 3')
})

test('the columns of a grid can be edited one by one with the keyboard', async ({ page }) => {
  await open(page, `/lab/${COLUMNS}`)
  const template = () => code(page).innerText()
  const controls = dock(page)
  const button = (name: string) => controls.getByRole('button', { name, exact: true })
  const press = async (name: string) => {
    await button(name).focus()
    await page.keyboard.press('Enter')
  }
  await expect(field(page, 'Column 1, exact value')).toHaveValue('64')

  await setNumber(page, 'Column 1, exact value', '120')
  await expect.poll(template).toContain(`${COLUMNS}: 120px 64px 64px;`)
  // Focus follows the column that moved, and stays usable at the end of the list.
  await press('Move column 1 down')
  await expect.poll(template).toContain(`${COLUMNS}: 64px 120px 64px;`)
  await expect(button('Move column 2 down')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect.poll(template).toContain(`${COLUMNS}: 64px 64px 120px;`)
  await expect(button('Move column 3 up')).toBeFocused()

  await press('Add a column')
  await expect.poll(template).toContain(`${COLUMNS}: 64px 64px 120px 1fr;`)
  await expect(section(page, 'What happened')).toContainText('The grid has 4 columns')
  await press('Remove column 4')
  await expect(button('Remove column 3')).toBeFocused()
  await press('Remove column 1')
  await expect(button('Remove column 1')).toBeFocused()
  await expect.poll(template).toContain(`${COLUMNS}: 64px 120px;`)

  // Each change is one step to undo.
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(template).toContain(`${COLUMNS}: 64px 64px 120px;`)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(template).toContain(`${COLUMNS}: 64px 64px 120px 1fr;`)

  // The button that has the focus stops working at the limit, so the focus goes to another.
  for (let columns = 4; columns < 12; columns++) await press('Add a column')
  await expect(button('Add a column')).toBeDisabled()
  await expect(button('Remove column 12')).toBeFocused()
  for (let place = 12; place > 0; place--) await press(`Remove column ${place}`)
  await expect(button('Add a column')).toBeFocused()
  await expect(controls.getByText('The template has no columns')).toBeVisible()
  await expect.poll(template).not.toContain(COLUMNS)
})

test('the track editor changes units, and leaves names and functions as they are', async ({
  page,
}) => {
  await open(page, `/lab/${COLUMNS}`)
  const controls = dock(page)
  await write(
    page,
    'CSS',
    `.products { display: grid; ${COLUMNS}: [start] 64px [middle] repeat(2, 1fr) [end]; }`,
  )
  const template = () => target(page).evaluate((list) => getComputedStyle(list).gridTemplateColumns)
  await expect.poll(template).toMatch(/^\[start] 64px \[middle] .+ \[end]$/)
  await expect(controls.getByRole('button', { name: /^repeat\(2, 1fr\)/ })).toBeVisible()
  await controls.getByRole('button', { name: /Column 1, unit or keyword/ }).click()
  await page.getByRole('option', { name: 'rem', exact: true }).click()
  await expect.poll(template).toMatch(/^\[start] 96px \[middle] .+ \[end]$/)
  await controls.getByRole('button', { name: 'Move column 1 down' }).click()
  await expect.poll(template).toMatch(/^\[start] [\d.]+px [\d.]+px \[middle] 96px \[end]$/)
})

test('the map of areas can be edited with the keyboard alone', async ({ page }) => {
  await open(page, `/lab/${AREAS}`)
  const areas = () => target(page).evaluate((one) => getComputedStyle(one).gridTemplateAreas)
  const controls = dock(page)
  const button = (name: string) => controls.getByRole('button', { name, exact: true })
  const press = async (name: string) => {
    await button(name).focus()
    await page.keyboard.press('Enter')
  }
  const choose = (name: string) => controls.getByRole('radio', { name, exact: true }).press('Space')

  // Halfway a change the map can be impossible, and it says why.
  await choose('menu')
  await press('Row 1, column 2: header')
  await expect(controls.getByRole('status')).toContainText('The cells of menu do not form')
  await choose('header')
  await expect(controls.getByRole('radio', { name: 'header', exact: true })).toBeChecked()
  await press('Row 1, column 2: menu')
  await expect.poll(areas).toBe('"header header" "menu content" "footer footer"')
  await expect(controls.getByRole('status')).toBeEmpty()

  await choose('menu')
  await press('Row 1, column 1: header')
  await expect(button('Row 1, column 1: menu')).toBeFocused()
  await press('Row 3, column 1: footer')
  await expect.poll(areas).toBe('"menu header" "menu content" "menu footer"')
  await expect(code(page)).toContainText('"menu header"\n    "menu content"\n    "menu footer"', {
    useInnerText: true,
  })
  await expect(section(page, 'What happened')).toContainText('The map has 4 areas')
  // The page follows: the menu is as tall as all three rows.
  const heights = await target(page).evaluate((one) =>
    [one, one.querySelector('nav')!].map((at) => at.getBoundingClientRect().height),
  )
  expect(heights[1]).toBeCloseTo(heights[0]!, 0)

  await choose('empty')
  await press('Row 3, column 2: footer')
  await expect(controls.getByRole('status')).toContainText('Not in the map: footer')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(areas).toBe('"menu header" "menu content" "menu footer"')

  await press('Add a column')
  await expect.poll(areas).toBe('"menu header header" "menu content content" "menu footer footer"')
  await press('Remove the last column')
  for (const row of [3, 2, 1]) {
    await expect(button(`Row ${row}, column 1: menu`)).toBeVisible()
    await press('Remove the last row')
  }
  await expect.poll(areas).toBe('none')
  await expect(button('Add a row')).toBeFocused()
  for (let row = 0; row < 8; row++) await press('Add a row')
  await expect(button('Add a row')).toBeDisabled()
  await expect(button('Remove the last row')).toBeFocused()
})

test('Explorer starts with whole layouts, and loads the editor when it is asked for', async ({
  page,
}) => {
  await open(page, `/lab/${COLUMNS}`, 'explorer')
  const controls = dock(page)
  const layouts = controls.getByRole('radiogroup', { name: COLUMNS })
  await expect(layouts.getByRole('radio')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Add a column' })).toHaveCount(0)
  await controls.getByRole('radio', { name: '64px 1fr' }).check()
  await expect(section(page, 'What happened')).toContainText('The grid has 2 columns')
  await controls.getByRole('switch', { name: 'Edit each column' }).press('Space')
  await expect(page.getByRole('button', { name: 'Add a column' })).toBeVisible()
  await setNumber(page, 'Column 1, exact value', '120')
  await expect
    .poll(() => target(page).evaluate((list) => getComputedStyle(list).gridTemplateColumns))
    .toMatch(/^120px /)
})

test('the preview can be made narrower without dragging, also while comparing', async ({
  page,
}) => {
  await open(page, `/lab/${COLUMNS}`)
  const width = () => target(page).evaluate(() => innerWidth)
  const wide = await width()
  await page.getByRole('switch', { name: 'Set width' }).press('Space')
  await expect.poll(width).toBeLessThan(wide)
  await setNumber(page, 'Preview width, exact value', '260')
  await expect.poll(width).toBe(260)
  await page.getByRole('switch', { name: 'Compare' }).press('Space')
  await expect
    .poll(async () => {
      const frames = page.locator('iframe')
      return Promise.all((await frames.all()).map(async (one) => (await one.boundingBox())!.width))
    })
    .toEqual([260, 260])
  await page.getByRole('switch', { name: 'Compare' }).press('Space')
  await page.getByRole('switch', { name: 'Set width' }).press('Space')
  await expect.poll(width).toBe(wide)
})

test('order takes negative numbers, and a margin takes auto', async ({ page }) => {
  await open(page, '/learn/flexbox/order', 'explorer')
  const happened = section(page, 'What happened')
  await expect(happened).toContainText('The browser places it as number 3.')
  await setNumber(page, 'order, exact value', '-1')
  await expect.poll(() => computed(page, 'order')).toBe('-1')
  await expect(dock(page)).not.toContainText('Set to')
  await expect(happened).toContainText('The browser places it as number 1.')

  await open(page, '/lab/toolbar-end', 'explorer')
  const right = async () => {
    const box = (await target(page).boundingBox())!
    return box.x + box.width
  }
  const before = await right()
  await page
    .getByRole('radiogroup', { name: 'margin-left, unit or keyword' })
    .getByRole('radio', { name: 'auto' })
    .check()
  await expect.poll(right).toBeGreaterThan(before + 20)
  await expect(happened).toContainText('Auto margins of this item took')
})

for (const course of ['flexbox', 'grid'])
  test(`every ${course} lesson works in the workspace without an error`, async ({ page }) => {
    test.slow()
    const list = lessons.filter((one) => one.module === course)
    expect(list).toHaveLength(15)
    for (const { slug, title } of list) {
      await open(page, `/learn/${course}/${slug}`, 'explorer')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      await expect(section(page, 'What happened')).toContainText(/\d/)
    }
  })

// ---------------------------------------------------------------- a full lesson

const BOX_SIZING = '/learn/box-model/box-sizing'
/** The parts of the step Why that can be folded. */
const FOLDED = ['On real pages', 'Works together with', 'Compare', 'Going further']

test('a full lesson has all its parts, and Explorer opens the later ones on request', async ({
  page,
}) => {
  await open(page, BOX_SIZING, 'explorer')
  const shown = (name: string) => expect(page.getByRole('heading', { name, exact: true }))
  await shown('What do you expect?').toBeVisible()

  await step(page, 'Try')
  await shown('Try it and watch').toBeVisible()
  await page.getByRole('button', { name: 'Turn on X-Ray' }).click()
  await page.getByRole('button', { name: 'See the numbers in the X-Ray' }).click()
  await expect(page.getByRole('tab', { name: 'X-Ray' })).toBeFocused()
  await expect(section(page, 'X-Ray')).toBeVisible()

  await step(page, 'Mistakes')
  await shown('Common mistakes').toBeVisible()
  await page.getByRole('button', { name: /Show it in the preview for “Adding padding/ }).click()
  const sticksOut = () =>
    target(page).evaluate((card) => card.getBoundingClientRect().right > innerWidth)
  await expect.poll(sticksOut).toBe(true)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => computed(page, 'width')).toBe('240px')

  await step(page, 'Practice')
  await shown('Practice').toBeVisible()
  await shown('Remember').toBeVisible()
  await expect(page.getByRole('button', { name: 'Start the task' })).toBeVisible()

  await step(page, 'Why')
  await shown('Why it works this way').toBeVisible()
  const part = (name: string) => page.getByRole('button', { name, exact: true })
  for (const name of FOLDED) await expect(part(name)).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('radio', { name: 'Experimenter' }).first().check()
  await step(page, 'Why')
  for (const name of FOLDED) await expect(part(name)).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('link', { name: 'Three choices in one row' }).click()
  await expect(page).toHaveURL('/lab/plan-picker')
  await measured(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Three choices in one row')
  await page.getByRole('link', { name: 'Open the lesson' }).click()
  await expect(page).toHaveURL(BOX_SIZING)
})

test('two versions are compared under equal conditions and changed separately', async ({
  page,
}) => {
  await open(page, BOX_SIZING)
  await step(page, 'Why')
  await page.getByRole('button', { name: 'Compare them in the preview' }).click()
  const differs = section(page, 'What differs')
  await expect(differs.locator('summary')).toBeFocused()
  await expect(differs.locator('summary')).toContainText(/What differs\D+\d+ values/)
  await expect(differs.getByRole('row', { name: /^Size on screen/ })).toContainText('288 × ')
  await expect(differs.getByRole('row', { name: /^box-sizing/ })).toHaveText(
    'box-sizingcontent-boxborder-box',
  )
  const frame = (name: string) => page.locator(`iframe[title^="Preview ${name}:"]`)
  const size = async (name: string) => {
    const { width, height } = (await frame(name).boundingBox())!
    return [width, height]
  }
  expect(await size('A')).toEqual(await size('B'))
  const card = (name: string) => frame(name).contentFrame().locator('.card')
  const width = (name: string) =>
    card(name).evaluate((element) => element.getBoundingClientRect().width)
  expect([await width('A'), await width('B')]).toEqual([288, 240])

  // The controls change A, then B. Clicking in a preview switches to it.
  await page.getByRole('radio', { name: 'border-box' }).check()
  await expect(differs).toContainText('The browser measures the same for A and B.')
  await card('B').click({ position: { x: 100, y: 40 } })
  await expect(page.getByRole('radio', { name: 'B', exact: true })).toBeChecked()
  await setNumber(page, 'width, exact value', '222')
  await expect.poll(() => width('B')).toBe(222)
  expect(await width('A')).toBe(240)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => width('B')).toBe(240)

  // Only A is the learner's own work.
  const toggle = page.getByRole('switch', { name: 'Compare' })
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('iframe')).toHaveCount(1)
  await kept(page)
  await page.reload()
  await measured(page)
  await expect(page.getByRole('radio', { name: 'border-box' })).toBeChecked()
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('radio', { name: 'B', exact: true })).toBeChecked()
  await expect(differs).toContainText('The browser measures the same for A and B.')
})

test('a task accepts every solution that works, also in Explorer', async ({ page }) => {
  await open(page, BOX_SIZING, 'explorer')
  await step(page, 'Practice')
  await page.getByRole('button', { name: 'Start the task' }).click()
  const task = section(page, 'Your task')
  await expect(task.getByRole('heading')).toBeFocused()
  await expect(task.getByRole('listitem')).toHaveText([
    'Not yet: Width on screen: 300px. Now 324px',
    'Not yet: Padding on every side: at least 24px. Now 8px',
    'Done: Border on every side: 4px. Now 4px',
  ])
  const solved = task.getByText('Solved.')
  await also(page, 'padding')
  await setNumber(page, 'padding, exact value', '24')
  await expect(solved).toBeHidden()
  // One way: let the width cover the whole box.
  await page.getByRole('radio', { name: 'border-box' }).check()
  await expect(solved).toBeVisible()
  // The other: take padding and border off the width.
  await page.getByRole('radio', { name: 'content-box' }).check()
  await expect(solved).toBeHidden()
  await also(page, 'width')
  await setNumber(page, 'width, exact value', '244')
  await expect(solved).toBeVisible()
  await task.getByRole('button', { name: 'Start again' }).click()
  await expect(solved).toBeHidden()
  await task.getByRole('button', { name: 'Close the task' }).click()
  await expect(task).toBeHidden()
})

test('Explorer asks what a change will do, and the browser gives the answer', async ({ page }) => {
  await open(page, BOX_SIZING, 'explorer')
  const question = section(page, 'What do you expect?')
  const answer = question.getByRole('status')
  // The question is about the experiment as it starts, whatever was changed before.
  await page.getByRole('radio', { name: 'border-box' }).check()
  await question.getByRole('button', { name: 'It gets wider' }).click()
  await expect(answer).toContainText(
    'You expected “It gets wider”. What happened: it gets narrower.',
  )
  await expect(answer).toContainText('288px before, 240px after.')
  expect(await computed(page, 'box-sizing')).toBe('border-box')
  await question.getByRole('button', { name: 'It gets narrower' }).click()
  await expect(answer).toContainText('and that is what happened')
  // Undo goes back through it like through any other change.
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => computed(page, 'box-sizing')).toBe('content-box')

  await question.getByRole('link', { name: 'Settings' }).click()
  const choice = page.getByRole('radiogroup', { name: 'Guess first' })
  await expect(choice.getByRole('radio', { name: 'On' })).toBeChecked()
  await choice.getByRole('radio', { name: 'Off' }).check()
  await page.goBack()
  await measured(page)
  await expect(question).toBeHidden()
  // Another mode sets it, and it can be turned on there as well.
  await page.goto('/settings')
  await page
    .getByRole('main')
    .getByRole('radiogroup', { name: 'Learning mode' })
    .getByRole('radio', { name: 'Explorer' })
    .check()
  await expect(choice.getByRole('radio', { name: 'Off' })).toBeChecked()
})

test('a feature that some browsers lack says whether this one has it', async ({ page }) => {
  for (const property of ['margin-trim', 'interpolate-size']) {
    await page.goto(`/learn/box-model/${property}`)
    const has = await page.evaluate((name) => CSS.supports(name, 'initial'), property)
    await expect(section(page, 'Only in some browsers')).toContainText(
      has
        ? 'The browser you are using has it.'
        : 'does not have it, so changing it here does nothing',
    )
    await expect(page.getByText('Size on screen')).toBeAttached()
    const outcome = page.getByRole('heading', { name: has ? 'What happened' : /no effect|nothing/ })
    await expect(outcome).toBeVisible()
    // The control shows the value in the code, even if this browser drops it.
    const chosen = property === 'margin-trim' ? 'none' : 'allow-keywords'
    await expect(page.getByRole('radio', { name: chosen })).toBeChecked()
    const reason = page.getByText(`This browser does not have ${property}`).first()
    await expect(reason).toBeVisible({ visible: !has })
  }
})

test('a percentage height without a parent to count from is explained', async ({ page }) => {
  await open(page, '/learn/box-model/percentages', 'explorer')
  await page.getByRole('button', { name: 'not set height' }).click()
  await page.getByRole('option', { name: '%' }).click()
  const why = page.getByText(/so the browser uses auto/).first()
  await expect(why).toBeVisible()
  // With a height on the parent there is something to count from.
  await page.getByRole('radio', { name: 'Experimenter' }).first().check()
  await write(page, 'CSS', '.track { height: 80px; } .bar { height: 50%; }')
  await expect(why).toHaveCount(0)
})

test('lessons lead to the next one, and Explorer gets the controls a lesson is about', async ({
  page,
}) => {
  await open(page, '/learn/box-model/the-box', 'explorer')
  await expect(field(page, 'border-width, exact value')).toBeVisible()
  for (const name of ['padding', 'margin']) {
    await also(page, name)
    await expect(field(page, `${name}, exact value`)).toBeVisible()
  }
  await step(page, 'Practice')
  await page.getByRole('link', { name: 'Next lesson: Width and height' }).click()
  await measured(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Width and height')
})

/** What each explanation has to say, worked out again from the page without the app's own code. */
const claims: [string, (element: Element) => string[]][] = [
  [
    'margin-collapsing',
    (intro) => {
      const next = intro.nextElementSibling!
      const gap = next.getBoundingClientRect().top - intro.getBoundingClientRect().bottom
      return [
        `The next element starts ${Math.round(gap)}px below this one.`,
        `That element has a margin of ${getComputedStyle(next).marginTop} above.`,
      ]
    },
  ],
  [
    'min-and-max',
    (story) => {
      const { width, maxWidth } = getComputedStyle(story)
      return [
        `The content is ${width} wide, `,
        width === maxWidth ? 'the most that max-width allows' : 'it has not reached a limit',
      ]
    },
  ],
  [
    'percentage-sizes',
    (bar) => [
      `Its parent offers ${parseFloat(getComputedStyle(bar.parentElement!).width)}px.`,
      `${Math.round(parseFloat(getComputedStyle(bar).width) * 10) / 10}px of content`,
    ],
  ],
  ['aspect-ratio', () => ['Its width is 1.78 times its height.']],
  ['logical-spacing', () => ['Each line of text starts on the left', 'is there: 24px']],
  [
    'box-layers',
    (card) => [
      'The border takes 4px above',
      `${parseFloat(getComputedStyle(card).width)}px of that width is content.`,
    ],
  ],
  [
    COLUMNS,
    (list) => [
      'The grid has 3 columns, each 64px. ',
      `${Math.round((parseFloat(getComputedStyle(list).width) - 208) * 10) / 10}px stays empty. `,
      'The 6 items are in 2 rows.',
    ],
  ],
  [
    'product-grid',
    (list) => [
      `The grid has 1 column: ${Math.round(parseFloat(getComputedStyle(list).width) * 10) / 10}px. `,
      'Without a template, the browser makes what the items need. The 4 items are in 4 rows.',
    ],
  ],
  [
    'grid-column',
    (item) => {
      const { width, height } = item.getBoundingClientRect()
      const px = (size: number) => `${Math.round(size * 10) / 10}px`
      return [
        'It covers 2 columns, from line 2 to 4, and 1 row, from line 1 to 2.',
        `On screen it is ${px(width)} wide and ${px(height)} tall.`,
      ]
    },
  ],
  ['grid-area', () => ['It covers 1 column, from line 1 to 2, and 1 row, from line 2 to 3.']],
  ['grid-template-areas', () => ['The map has 4 areas: header, menu, content and footer.']],
  ['grid-auto-rows', () => ['The browser added 2 rows, each 64px.']],
  ['grid-auto-flow', () => ['The 5 items are in 3 columns and 3 rows. 3 cells are empty.']],
  [
    'justify-items',
    (list) => {
      const { width } = list.firstElementChild!.getBoundingClientRect()
      const wide = `${Math.round(width * 10) / 10}px by 80px`
      return [`The first cell is ${wide}, and the item is ${wide}. You see 0px on its left`]
    },
  ],
  [
    'aligning-the-grid',
    (list) => {
      const free = `${Math.round((parseFloat(getComputedStyle(list).width) - 208) * 10) / 10}px`
      return [
        `leave ${free}.`,
        `You see 0px on the left, 8px between the columns and ${free} on the right.`,
      ]
    },
  ],
  ['grid', () => ['It has 2 rows, each 64px.']],
  ['subgrid', () => ['It has 3 rows: ', 'They belong to the grid around it.']],
]
for (const [experiment, expected] of claims) {
  test(`the explanation agrees with the page: ${experiment}`, async ({ page }) => {
    await open(page, `/lab/${experiment}`)
    const selector = (await code(page).innerText()).match(/^[^{]+/)![0].trim()
    const said = section(page, 'What happened')
    const parts = await preview(page).locator(selector).first().evaluate(expected)
    for (const part of parts) await expect(said).toContainText(part)
  })
}

// ---------------------------------------------------------------- saving

test('work is kept across a reload, and shared by the lesson and the lab', async ({ page }) => {
  await open(page, LESSON)
  await kept(page)
  await page.getByRole('radio', { name: 'flex-end' }).check()
  // No waiting: leaving the page saves what is still pending.
  await page.reload()
  await measured(page)
  await expect(page.getByRole('radio', { name: 'flex-end' })).toBeChecked()
  await expect.poll(() => computed(page, 'justify-content')).toBe('flex-end')
  await page.getByRole('link', { name: 'Open in the Lab' }).click()
  await expect(page).toHaveURL('/lab/justify-content')
  await measured(page)
  await expect(page.getByRole('radio', { name: 'flex-end' })).toBeChecked()
})

test('a named copy can be saved, reopened, changed, renamed and deleted', async ({ page }) => {
  await open(page, '/lab/display')
  await kept(page)
  await page.getByRole('radio', { name: 'grid' }).check()
  await page.getByRole('button', { name: 'Save a copy' }).click()
  const name = field(page, 'Name')
  await expect(name).toBeFocused()
  await name.fill('')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Type a name first.')).toBeVisible()
  await name.fill('My grid')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Saved “My grid”.')).toBeVisible()
  // Work in progress and the copy are separate from here on.
  await page.getByRole('radio', { name: 'none' }).check()
  await page.getByRole('link', { name: 'See saved work' }).click()

  await page.getByRole('link', { name: 'My grid' }).click()
  await measured(page)
  await expect(page.getByText('This is your copy “My grid”')).toBeVisible()
  await expect(page.getByRole('radio', { name: 'grid' })).toBeChecked()
  await page.getByRole('radio', { name: /^flex(?!-)/ }).check()
  await page.reload()
  await expect(page.getByRole('radio', { name: /^flex(?!-)/ })).toBeChecked()

  await page.goto('/lab')
  await page.getByRole('button', { name: 'Rename My grid' }).click()
  await field(page, 'Name').fill('My flex')
  await page.getByRole('dialog').getByRole('button', { name: 'Rename' }).click()
  await expect(page.getByRole('link', { name: 'My flex' })).toBeVisible()
  const address = await page.getByRole('link', { name: 'My flex' }).getAttribute('href')
  await page.getByRole('button', { name: 'Delete My flex' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('Nothing saved yet.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Saved experiments' })).toBeFocused()

  await page.goto(address!)
  await expect(page.getByText('This saved copy is not on this device any more')).toBeVisible()
  await page.getByRole('link', { name: 'Open the experiment without it' }).click()
  await expect(page.getByRole('radio', { name: 'none' })).toBeChecked()
})

test('deleting your data also deletes experiments', async ({ page }) => {
  await open(page, '/lab/display')
  await kept(page)
  await page.getByRole('radio', { name: 'grid' }).check()
  await page.goto('/settings')
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: 'Delete my data' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete my data' }).click()
  await expect(page.getByRole('status')).toHaveText('Your data was deleted.')
  await page.goto('/lab/display')
  await kept(page)
  await expect(page.getByRole('radio', { name: 'block', exact: false }).first()).toBeChecked()
})

test('without storage everything works, and it says that nothing is kept', async ({ page }) => {
  await page.addInitScript(() => {
    if (self === top)
      IDBFactory.prototype.open = () => {
        throw new DOMException('No', 'SecurityError')
      }
  })
  await open(page, LESSON)
  await expect(page.getByText('your changes will be lost when you leave')).toBeVisible()
  await page.getByRole('radio', { name: 'center' }).check()
  await expect.poll(() => computed(page, 'justify-content')).toBe('center')
  await page.getByRole('button', { name: 'Save a copy' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('The copy could not be saved.')).toBeVisible()
  await page.goto('/lab')
  await expect(page.getByText('nothing can be saved here')).toBeVisible()
})

test('the ruler ends where the preview ends, also after the code panel opens', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, LESSON, 'explorer')
  const heights = () =>
    page.evaluate(() =>
      ['iframe', '.bench .col-start-1'].map((one) =>
        Math.round(document.querySelector(one)!.getBoundingClientRect().height),
      ),
    )
  const [before] = await heights()
  await page.getByRole('radio', { name: 'Experimenter' }).check()
  await expect.poll(async () => (await heights())[0]).not.toBe(before)
  await expect.poll(async () => new Set(await heights()).size).toBe(1)
})

test('on a wide screen the panel is beside the preview and scrolls inside itself', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, LESSON, 'explorer')
  const lesson = page.getByRole('region', { name: 'Lesson', exact: true })
  const frame = page.locator('iframe')
  const box = async (one: Locator) => (await one.boundingBox())!
  const [panel, paper] = [await box(lesson), await box(frame)]
  expect(panel.x + panel.width).toBeLessThan(paper.x)
  expect(panel.y + panel.height).toBeLessThanOrEqual(900)
  // Its last part is far below, and going there moves nothing else.
  await step(page, 'Why')
  for (const name of FOLDED) await lesson.getByRole('button', { name, exact: true }).click()
  const last = lesson.getByRole('button', { name: 'Next: common mistakes' })
  await page.getByRole('heading', { name: 'Why it works this way' }).scrollIntoViewIfNeeded()
  await expect(last).not.toBeInViewport()
  await last.scrollIntoViewIfNeeded()
  await expect(last).toBeInViewport()
  expect(await box(frame)).toEqual(paper)

  await page.getByRole('button', { name: 'Show code' }).click()
  const code = page.getByRole('region', { name: 'Code', exact: true })
  await expect(code.getByRole('tab', { name: 'CSS' })).toBeInViewport()
  const [now, below] = [await box(frame), await box(code)]
  expect(below.y).toBeGreaterThanOrEqual(now.y + now.height)
  expect(below.x).toBeGreaterThan(panel.x + panel.width)
  await expect(lesson).toBeInViewport({ ratio: 1 })
  expect(now.height).toBeGreaterThanOrEqual(320)
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const)
  test(`the keyboard goes from the title to the preview, the panel and the code at ${width}px`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'There the Tab key skips links')
    await page.setViewportSize({ width, height })
    await open(page, LESSON)
    await page.getByRole('main').focus()
    const order: string[] = []
    for (let stop = 0; stop < 150 && order.at(-1) !== 'Code'; stop++) {
      await page.keyboard.press('Tab')
      const part = await page.evaluate(() => {
        const one = document.activeElement!
        if (one.closest('main header:has(h1)')) return 'Title'
        return one.closest('section[aria-label]')?.getAttribute('aria-label') ?? ''
      })
      if (part && part !== order.at(-1)) order.push(part)
    }
    expect(order).toEqual(['Title', 'Preview', 'Lesson', 'Values', 'Code'])
  })

test('the grid of the mat starts at the corner of the preview', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, LESSON, 'explorer')
  const paper = (await page.locator('iframe').boundingBox())!
  const grid = await page.evaluate(() => {
    const drawn = [...document.querySelectorAll('.work, .work *')].flatMap((one) =>
      [undefined, '::before'].flatMap((part) => {
        const { backgroundImage, backgroundSize, left, top } = getComputedStyle(one, part)
        if (backgroundImage.split('linear-gradient').length < 5) return []
        const box = one.getBoundingClientRect()
        return { x: box.x + parseFloat(left), y: box.y + parseFloat(top), backgroundSize }
      }),
    )
    return drawn.length === 1 ? drawn[0]! : null
  })
  // It begins a whole number of its largest squares before the paper.
  expect(grid!.backgroundSize).toMatch(/^100px 100px/)
  expect((paper.x - grid!.x) % 100).toBe(0)
  expect((paper.y - grid!.y) % 100).toBe(0)
})

test('work saved by the first version still opens', async ({ page }) => {
  await page.goto('/lab')
  await page.evaluate(
    () =>
      new Promise<void>((done, fail) => {
        const request = indexedDB.open('stylelab', 1)
        request.onerror = () => fail(request.error)
        request.onupgradeneeded = () =>
          request.result.createObjectStore('experiments', { keyPath: 'id' })
        request.onsuccess = () => {
          const work = request.result.transaction('experiments', 'readwrite')
          // Exactly what Phase 4 wrote. Do not change these records.
          const record = {
            version: 1,
            property: 'width',
            html: '<article class="card">Old</article>',
            created: 1766800000000,
            modified: 1766800000000,
          }
          const css = (width: number) => `.card {\n  width: ${width}px;\n}`
          const store = work.objectStore('experiments')
          store.put({ ...record, id: 'current:width', name: null, css: css(123) })
          store.put({ ...record, id: 'copy:1766800000000', name: 'Old copy', css: css(234) })
          work.oncomplete = () => (request.result.close(), done())
        }
      }),
  )
  await page.goto('/lab/width')
  await kept(page)
  await expect.poll(() => computed(page, 'width')).toBe('123px')
  await page.goto('/lab')
  await page.getByRole('link', { name: 'Old copy' }).click()
  await expect(page.getByText('This is your copy “Old copy”')).toBeVisible()
  await expect.poll(() => computed(page, 'width')).toBe('234px')
})

test('damaged saved work is ignored', async ({ page }) => {
  await open(page, '/lab/display')
  await kept(page)
  await page.evaluate(
    () =>
      new Promise<void>((done, fail) => {
        const request = indexedDB.open('stylelab')
        request.onerror = () => fail(request.error)
        request.onsuccess = () => {
          const work = request.result.transaction('experiments', 'readwrite')
          work.objectStore('experiments').put({ id: 'current:display', version: 1, css: 7 })
          work.objectStore('experiments').put({ id: 'copy:1', version: 99 })
          work.oncomplete = () => (request.result.close(), done())
        }
      }),
  )
  await page.reload()
  await kept(page)
  await expect.poll(() => computed(page, 'display')).toBe('block')
  await page.goto('/lab')
  await expect(page.getByText('Nothing saved yet.')).toBeVisible()
})

// ---------------------------------------------------------------- isolation, in the real workspace

test('hostile code typed into the editor stays harmless', async ({ page, context }) => {
  // Counted by a real server, because browsers also report the requests they block.
  const arrived: string[] = []
  const outside = createServer((request, response) => {
    arrived.push(request.url!)
    response.end()
  })
  await new Promise<void>((done) => outside.listen(0, '127.0.0.1', done))
  const evil = `http://127.0.0.1:${(outside.address() as AddressInfo).port}`

  await open(page, LESSON)
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', 'allow-scripts')
  const look = () =>
    page
      .locator('header')
      .first()
      .evaluate((header) => {
        const { color, backgroundColor, display } = getComputedStyle(header)
        return [
          color,
          backgroundColor,
          display,
          header.getBoundingClientRect().height,
          document.title,
        ]
      })
  const before = await look()
  await write(
    page,
    'HTML',
    `<nav class="site-nav"><a href="${evil}/link" target="_top">Leave</a></nav>
<script>parent.document.title = 'owned'</script>
<img src="${evil}/image" onerror="top.location = '${evil}/'">
<style>@import '${evil}/style'; header { display: none !important }</style>
<meta http-equiv="refresh" content="0;url=${evil}/refresh">`,
  )
  await write(
    page,
    'CSS',
    `:root, body, * { color: red !important; background: lime !important }
header, main { display: none !important }
.site-nav { background: url(${evil}/css) !important; position: fixed; inset: 0 }`,
  )
  await expect(page.getByRole('heading', { name: 'Taken out for safety' })).toBeVisible()
  await expect(section(page, 'Taken out for safety')).toContainText('script')
  // The editor is far enough down that the bar of the page covers the top of the preview.
  await page.evaluate(() => scrollTo(0, 0))
  await preview(page).getByText('Leave').click()
  await page.waitForTimeout(500)
  expect(await look()).toEqual(before)
  await expect(page).toHaveURL(LESSON)
  expect(context.pages()).toHaveLength(1)
  expect(arrived).toEqual([])
  outside.close()
  await expect(preview(page).getByText('Leave')).toBeVisible()
  // The browser reports what the preview's own rules blocked. That is the expected outcome.
  errors = errors.filter(
    (error) => !/Content.Security.Policy/i.test(error) && !error.includes(evil),
  )
})

test('a preview that does not answer is loaded again, and can be restarted', async ({ page }) => {
  let broken = 1
  await page.route('**/preview', (route) =>
    broken-- > 0 ? route.fulfill({ contentType: 'text/html', body: 'Stuck' }) : route.continue(),
  )
  await open(page, LESSON)
  await expect(preview(page).getByText('Northwind')).toBeVisible()

  broken = 99
  await page.reload()
  await expect(page.getByText('The preview stopped answering.')).toBeVisible({ timeout: 15_000 })
  broken = 0
  await page.getByRole('button', { name: 'Restart the preview' }).click()
  await expect(preview(page).getByText('Northwind')).toBeVisible()
  await expect(page.getByText('The preview stopped answering.')).toHaveCount(0)
})

test('an unexpected failure shows the error screen, and trying again recovers', async ({
  page,
}) => {
  await open(page, LESSON)
  await page.getByRole('radio', { name: 'center' }).check()
  await expect(section(page, 'What happened')).toContainText('Half goes before the first item')
  await page.evaluate(() => {
    const store = window as unknown as { supports: typeof CSS.supports }
    store.supports = CSS.supports
    CSS.supports = () => {
      throw new Error('Broken on purpose')
    }
  })
  // Undo draws the explanation again, and that asks the browser about each value.
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('heading', { name: 'This screen stopped working' })).toBeVisible()
  await page.evaluate(() => {
    CSS.supports = (window as unknown as { supports: typeof CSS.supports }).supports
  })
  await page.getByRole('button', { name: 'Try again' }).click()
  await measured(page)
  await expect(page.getByRole('heading', { level: 1, name: 'justify-content' })).toBeVisible()
  errors = errors.filter((error) => !/Broken on purpose|^Error$/.test(error))
})

// ---------------------------------------------------------------- keyboard and phone

test('everything can be done with the keyboard, and the editor does not trap it', async ({
  page,
}) => {
  await open(page, LESSON)
  await page.getByRole('radio', { name: 'space-between' }).focus()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('radio', { name: 'center' })).toBeFocused()
  await expect.poll(() => computed(page, 'justify-content')).toBe('center')

  await page.getByRole('button', { name: 'Edit CSS' }).focus()
  await page.keyboard.press('Enter')
  await expect(field(page, 'CSS')).toBeFocused({ timeout: 15_000 })
  await page.keyboard.press('Tab')
  await expect(field(page, 'CSS')).not.toBeFocused()
  await expect(page.locator('summary')).toBeFocused()

  const slider = page.getByRole('slider', { name: 'gap' })
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => computed(page, 'column-gap')).toBe('9px')
})

test('on a phone the preview stays in view and never covers what has focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, LESSON)
  const frame = page.locator('iframe')
  // What is above the values has to be there first, because WebKit does not hold on to its place.
  await expect(page.getByRole('heading', { name: 'Try it and watch' })).toBeVisible()
  await page.getByRole('radio', { name: 'flex-start' }).focus()
  for (const name of ['center', 'space-evenly']) {
    const radio = page.getByRole('radio', { name })
    // With the keys, as a learner does.
    await expect(async () => {
      await page.keyboard.press('ArrowRight')
      await expect(radio).toBeFocused({ timeout: 100 })
    }).toPass()
    await expect.poll(() => computed(page, 'justify-content')).toBe(name)
    await expect(frame).toBeInViewport({ ratio: 1 })
    const [row, bench, bar] = await Promise.all([
      radio.boundingBox(),
      page.getByRole('region', { name: 'Preview' }).boundingBox(),
      page.getByRole('navigation', { name: 'Main' }).boundingBox(),
    ])
    expect(row!.y).toBeGreaterThanOrEqual(bench!.y + bench!.height - 1)
    expect(row!.y + row!.height).toBeLessThanOrEqual(bar!.y + 1)
  }
  await page.getByRole('button', { name: 'Edit CSS' }).click()
  const editor = page.locator('textarea')
  await editor.fill('.site-nav { display: flex; justify-content: flex-end; }')
  await expect(page.getByRole('radio', { name: 'flex-end' })).toBeChecked()
  await expect.poll(() => computed(page, 'justify-content')).toBe('flex-end')
})

// ---------------------------------------------------------------- speed

test('one change is measured once', async ({ page }) => {
  // Every answer makes the page work again, so extra ones cost time.
  await page.addInitScript(() => {
    if (self === top) return
    const send = MessagePort.prototype.postMessage
    MessagePort.prototype.postMessage = function (message, ...rest: []) {
      document.documentElement.dataset.sent = `${Number(document.documentElement.dataset.sent ?? 0) + 1}`
      return send.call(this, message, ...rest)
    }
  })
  await open(page, LESSON)
  const sent = () =>
    preview(page)
      .locator('html')
      .evaluate((html) => Number(html.dataset.sent))
  // The page has settled when nothing was sent for a while.
  await expect(async () => {
    const before = await sent()
    await page.waitForTimeout(300)
    expect(await sent()).toBe(before)
  }).toPass()
  const before = await sent()
  await page.getByRole('radio', { name: 'center' }).check()
  await expect(section(page, 'What happened')).toContainText('Half goes before the first item')
  await page.waitForTimeout(300)
  expect(await sent()).toBe(before + 1)
})

test('a change reaches the preview and the explanation quickly', async ({ page, browserName }) => {
  await open(page, LESSON)
  // From the click until the page shows numbers that were measured after the change.
  const times = await page.evaluate(async () => {
    const radios = [
      ...document.querySelectorAll<HTMLInputElement>('[aria-label="justify-content"] input'),
    ]
    const status = [...document.querySelectorAll('section h2')].find(
      (one) => one.textContent === 'What happened',
    )!.parentElement!
    const all: number[] = []
    for (let i = 0; i < 30; i++) {
      const start = performance.now()
      const changed = new Promise<void>((done) => {
        const observer = new MutationObserver(() => (observer.disconnect(), done()))
        observer.observe(status, { subtree: true, childList: true, characterData: true })
      })
      radios[i % 2]!.click()
      await changed
      all.push(performance.now() - start)
      await new Promise((done) => setTimeout(done, 30))
    }
    return all.sort((a, b) => a - b)
  })
  const [median, p95] = [times[15]!, times[28]!].map(Math.round) as [number, number]
  console.log(`change to explanation in ${browserName}: median ${median} ms, p95 ${p95} ms`)
  // Test computers are busy, so this only notices a big step back. docs/ARCHITECTURE.md has the
  // target for a slow computer and what was measured on a quiet one.
  expect(median).toBeLessThan(100)
})
