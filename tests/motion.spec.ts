import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { motionExamples } from '../src/content/motion'
import { motionPath } from '../src/content/motion/path'

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // Playwright's own recording script, stopped by the frames of the library that run none.
    if (message.text().includes("Blocked script execution in 'about:srcdoc'")) return
    if (message.type() === 'error') errors.push(message.text())
  })
  // Then nothing plays by itself, so every test says itself what moves.
  await page.emulateMedia({ reducedMotion: 'reduce' })
})
test.afterEach(() => expect(errors).toEqual([]))

async function open(page: Page, id: string, mode = 'experimenter') {
  await page.addInitScript(
    (value) => {
      if (self === top && !localStorage.getItem('stylelab:preferences'))
        localStorage.setItem('stylelab:preferences', value)
    },
    JSON.stringify({ version: 1, state: { mode } }),
  )
  await page.goto(motionPath(id))
  await expect(moves(page).first()).toBeVisible({ timeout: 15_000 })
  await expect(panel(page).getByRole('heading', { name: /^(Movement|No movement)$/ })).toBeVisible()
}
const preview = (page: Page) => page.frameLocator('iframe')
const dock = (page: Page) => page.getByRole('region', { name: 'Timeline' })
const panel = (page: Page) => page.getByRole('region', { name: 'Inspector' })
const curve = (page: Page) => dock(page).getByRole('region', { name: 'Curve' })
const moves = (page: Page) =>
  dock(page).getByRole('list', { name: 'Movements' }).getByRole('listitem')
const number = (at: ReturnType<typeof dock>, name: string) =>
  at.getByRole('textbox', { name, exact: true })
async function type(at: ReturnType<typeof dock>, name: string, value: number) {
  const field = number(at, name)
  await field.fill(String(value))
  await field.press('Enter')
}
const moment = (page: Page, at: number) => type(dock(page), 'Moment, exact value', at)
async function choose(page: Page, at: ReturnType<typeof dock>, name: string, option: string) {
  await at.getByRole('button', { name: new RegExp(`${name}$`) }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}
const style = (page: Page, selector: string, name: string) =>
  preview(page)
    .locator(selector)
    .first()
    .evaluate((one, name) => getComputedStyle(one).getPropertyValue(name), name)
/** The CSS as the learner sees it, on one line. */
async function code(page: Page) {
  const show = page.getByRole('button', { name: 'Show code' })
  if (await show.isVisible()) await show.click()
  await page.getByRole('tab', { name: 'CSS', exact: true }).click()
  const text = await page.getByRole('region', { name: 'Code' }).innerText()
  return text.replace(/\s+/g, ' ')
}
const hasCode = (page: Page, text: string) => expect.poll(() => code(page)).toContain(text)

const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
async function selectAll(page: Page) {
  const mac = await page.evaluate(() => navigator.userAgent.includes('Mac'))
  await page.keyboard.press(mac ? 'Meta+a' : 'Control+a')
}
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

test('every movement can be stopped at any moment, played and slowed down (P12-AC01)', async ({
  page,
}) => {
  await open(page, 'toast')
  await moment(page, 160)
  // The browser's own answer, halfway to the step at 8%.
  const half = Number(await style(page, '.toast', 'opacity'))
  expect(half).toBeGreaterThan(0.6)
  expect(half).toBeLessThan(0.75)
  await expect(moves(page).first()).toContainText(`opacity ${Math.round(half * 100) / 100}`)
  await moment(page, 2000)
  await expect.poll(() => style(page, '.toast', 'opacity')).toBe('1')
  await dock(page).getByRole('button', { name: 'To the start' }).click()
  await expect.poll(() => style(page, '.toast', 'opacity')).toBe('0')

  await choose(page, dock(page), 'Speed', '0.1 ×')
  await dock(page).getByRole('button', { name: 'Play' }).click()
  await expect(page.getByText('It is playing.')).toBeVisible()
  await dock(page).getByRole('button', { name: 'Pause' }).click()
  const at = Number(await number(dock(page), 'Moment, exact value').inputValue())
  expect(at).toBeGreaterThan(0)
  expect(at).toBeLessThan(2000)
  const stopped = await style(page, '.toast', 'opacity')
  await page.waitForTimeout(300)
  expect(await style(page, '.toast', 'opacity')).toBe(stopped)

  // At the end it stops, and what is written about the element is true for that moment.
  await moment(page, 3900)
  await choose(page, dock(page), 'Speed', '2 ×')
  await dock(page).getByRole('button', { name: 'Play' }).click()
  await expect(number(dock(page), 'Moment, exact value')).toHaveValue('4000')
  await expect(dock(page).getByRole('button', { name: 'Play' })).toBeVisible()
  await expect(page.getByText('are drawn at 0%')).toBeVisible()
  // With the loop on it goes on after the end.
  await dock(page).getByRole('switch', { name: 'Loop' }).click({ force: true })
  await moment(page, 3900)
  await dock(page).getByRole('button', { name: 'Play' }).click()
  await expect
    .poll(async () => Number(await number(dock(page), 'Moment, exact value').inputValue()))
    .toBeLessThan(3000)
  await dock(page).getByRole('button', { name: 'Pause' }).click()
})

test('a transition is started by its state and has its own times in it (P12-AC01)', async ({
  page,
}) => {
  await open(page, 'dialog')
  const dialog = moves(page).filter({ hasText: '.dialog translate' })
  await moment(page, 60)
  expect(await style(page, '.dialog', 'translate')).toBe('0px 24px')
  expect(Number(await style(page, '.shade', 'opacity'))).toBeGreaterThan(0.2)
  await expect(dialog).toContainText('280ms, after 60ms')
  await dialog.getByRole('button').click()
  await type(panel(page), 'transition-delay, exact value', 300)
  await expect(dialog).toContainText('280ms, after 300ms')
  // One entry of the rule that is true now. The other state keeps its own.
  const css = await code(page)
  expect(css).toMatch(/:checked ~ \.dialog \{[^}]*transition-delay: 60ms, 300ms, 60ms/)
  expect(css).toMatch(/\.dialog \{[^}]*transition-duration: 120ms;/)
  await dock(page).getByRole('button', { name: 'Undo' }).click()
  await expect(dialog).toContainText('280ms, after 60ms')
})

test('steps of the keyframes change the CSS and the page (P12-AC02)', async ({ page }) => {
  await open(page, 'toast')
  const steps = panel(page)
  await steps.getByRole('button', { name: /^8%/ }).click()
  // Opening a step shows it.
  await expect(number(dock(page), 'Moment, exact value')).toHaveValue('320')
  await type(steps, 'Place, exact value', 30)
  await hasCode(page, '30% { opacity: 1; translate: 0 0; } 92%')
  await expect(steps.getByRole('button', { name: /^30%/ })).toHaveAttribute('aria-expanded', 'true')
  await moment(page, 1200)
  await expect.poll(() => style(page, '.toast', 'opacity')).toBe('1')

  await type(steps.getByRole('group', { name: 'Step at 30%' }), 'opacity, exact value', 0.5)
  await hasCode(page, '30% { opacity: 0.5;')
  await expect.poll(() => style(page, '.toast', 'opacity')).toBe('0.5')
  await choose(page, steps, 'Add a property to this step', 'scale')
  await expect(steps.getByRole('group', { name: 'scale' })).toBeVisible()
  await expect.poll(() => style(page, '.toast', 'scale')).not.toBe('none')
  await steps.getByRole('button', { name: 'Remove scale from this step' }).click()
  await expect.poll(() => style(page, '.toast', 'scale')).toBe('none')

  await moment(page, 2400)
  await steps.getByRole('button', { name: 'Add a step at 60%' }).click()
  await expect(steps.getByRole('button', { name: /^60%/ })).toHaveAttribute('aria-expanded', 'true')
  await hasCode(page, '60% {')
  await steps.getByRole('button', { name: 'Remove the step at 60%' }).click()
  await expect(steps.getByRole('button', { name: /^60%/ })).toHaveCount(0)
  await expect(steps.getByRole('button', { name: 'Remove the step at 92%' })).toBeFocused()
  expect(await code(page)).not.toContain('60% {')
  // A step that passes another one stays open.
  await steps.getByRole('button', { name: /^30%/ }).click()
  await type(steps, 'Place, exact value', 95)
  await expect(steps.getByRole('button', { name: /^95%/ })).toHaveAttribute('aria-expanded', 'true')
})

test('every curve that can be made is one the browser accepts (P12-AC03)', async ({ page }) => {
  await open(page, 'button')
  const timing = () => style(page, '.button', 'transition-timing-function')
  const valid = (value: string) =>
    page.evaluate((one) => CSS.supports('transition-timing-function', one), value)
  // The movement that the example is about is chosen from the start.
  await expect(moves(page).filter({ hasText: 'translate' }).getByRole('button')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await choose(page, curve(page), 'Name', 'linear')
  await expect.poll(timing).toBe('linear, ease-out')
  await moment(page, 80)
  // The browser is halfway in time, and with this curve also on its way.
  await expect.poll(() => style(page, '.button', 'translate')).toBe('0px -1.5px')
  await expect(moves(page).filter({ hasText: 'translate' })).toContainText('50% of the way')

  await type(curve(page), 'First handle, time', 0.3)
  await type(curve(page), 'Second handle, way', 1.6)
  await expect.poll(timing).toMatch(/^cubic-bezier\(0\.3, [^)]*, 1\.6\), ease-out$/)
  // It goes past the end, in the drawing and in the page.
  await moment(page, 130)
  await expect
    .poll(async () => parseFloat((await style(page, '.button', 'translate')).split(' ')[1]!))
    .toBeLessThan(-3)

  await choose(page, curve(page), 'Kind', 'Steps')
  await type(curve(page), 'Number of steps', 3)
  for (const jump of ['Before each step', 'Before and after', 'Only between', 'After each step']) {
    await choose(page, curve(page), 'It jumps', jump)
    await expect.poll(timing).toMatch(/^steps\(3/)
  }
  await moment(page, 80)
  await expect.poll(() => style(page, '.button', 'translate')).toBe('0px -1px')

  await choose(page, curve(page), 'Kind', 'Your own points')
  await expect.poll(timing).toMatch(/^linear\(/)
  await curve(page).getByRole('button', { name: 'Add a point' }).click()
  await type(curve(page), 'Point 2, way', 50)
  await type(curve(page), 'Point 2, time', 50)
  await expect.poll(() => style(page, '.button', 'translate')).toBe('0px -1.5px')
  await curve(page).getByRole('button', { name: 'Remove point 3' }).click()
  const [written] = (await timing()).split(/, (?=ease-out)/)
  expect(await valid(written!)).toBe(true)
})

test('a handle of the curve can be dragged, as one step for Undo', async ({ page }) => {
  await open(page, 'card')
  const before = await style(page, '.card', 'transition-timing-function')
  const handle = curve(page).locator('svg .cursor-grab').first()
  await handle.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await handle.boundingBox())!
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + 40, y + 20, { steps: 5 })
  await page.mouse.up()
  await expect.poll(() => style(page, '.card', 'transition-timing-function')).not.toBe(before)
  await dock(page).getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => style(page, '.card', 'transition-timing-function')).toBe(before)
  await expect(dock(page).getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('transform controls write what the browser draws (P12-AC04)', async ({ page }) => {
  await open(page, 'button')
  await moment(page, 0)
  const row = (name: string) => panel(page).getByRole('button', { name: new RegExp(`^${name} `) })
  const box = () =>
    preview(page)
      .locator('.button')
      .evaluate((one) => {
        const { x, y, width, height } = one.getBoundingClientRect()
        return { x, y, width, height }
      })
  const start = await box()
  await row('transform').click()
  const editor = panel(page).getByRole('group', { name: 'transform', exact: true })
  await choose(page, editor, 'Add a function', 'translate')
  await type(editor, 'translate, across, exact value', 60)
  await expect.poll(async () => (await box()).x - start.x).toBeCloseTo(60, 1)
  await choose(page, editor, 'Add a function', 'scale')
  await type(editor, 'scale, width, exact value', 2)
  await expect
    .poll(() => style(page, '.button', 'transform'))
    .toMatch(/^matrix\(2, 0, 0, .*60, 0\)/)
  await expect.poll(async () => (await box()).width).toBeCloseTo(start.width * 2, 1)
  // The other way round, the move is made twice as long as well.
  await editor.getByRole('button', { name: 'Move function 2 up' }).click()
  await expect.poll(() => style(page, '.button', 'transform')).toMatch(/120, 0\)$/)
  await hasCode(page, 'transform: scale(2')
  await editor.getByRole('button', { name: 'Remove function 1' }).click()
  await editor.getByRole('button', { name: 'Remove function 1' }).click()
  await expect.poll(() => style(page, '.button', 'transform')).toBe('none')

  await row('rotate').click()
  const turn = panel(page).getByRole('group', { name: 'rotate', exact: true })
  await type(turn, 'Angle, exact value', 90)
  await expect.poll(async () => (await box()).width).toBeCloseTo(start.height, 1)
  await choose(page, turn, 'Direction', 'Around an upright line')
  await expect.poll(() => style(page, '.button', 'rotate')).toBe('y 90deg')
  await expect.poll(async () => (await box()).width).toBeCloseTo(0, 1)
})

test('a transition or an animation can be added and taken out', async ({ page }) => {
  await open(page, 'button')
  await panel(page).getByRole('button', { name: 'Add an animation' }).click()
  const added = moves(page)
    .filter({ hasText: /1000ms|\d+ms/ })
    .filter({ hasNotText: /160ms/ })
  await expect(added).toHaveCount(1)
  await added.getByRole('button').click()
  await expect(panel(page).getByRole('heading', { name: /^Steps of/ })).toBeVisible()
  await panel(page).getByRole('button', { name: 'Remove this animation' }).click()
  await expect(added).toHaveCount(0)
  await expect(moves(page)).toHaveCount(2)
  await moves(page).first().getByRole('button').click()
  await panel(page).getByRole('button', { name: 'Remove this transition' }).click()
  await expect(moves(page)).toHaveCount(1)
  await choose(page, panel(page), 'Add a transition for', 'opacity')
  await expect(panel(page).getByText('is in the code')).toBeVisible()
  expect(await code(page)).toMatch(/transition-property: [^;]*opacity/)
})

test('a movement that the controls do not reach says so', async ({ page }) => {
  await open(page, 'button')
  await code(page)
  await write(
    page,
    'CSS',
    '@supports (color: red) { .button { transition: translate 300ms linear; } } .button:hover { translate: 40px 0; }',
  )
  await expect(moves(page)).toHaveCount(1)
  await expect(moves(page).first()).toContainText('300ms')
  await expect(panel(page).getByText('These controls do not reach it.')).toBeVisible()
  await expect(curve(page)).toHaveCount(0)
  // It still stands still at any moment.
  await moment(page, 150)
  await expect.poll(() => style(page, '.button', 'translate')).toBe('20px')
})

test('nothing plays by itself where less motion is asked for (P12-AC05)', async ({ page }) => {
  await open(page, 'loading')
  const at = () => number(dock(page), 'Moment, exact value').inputValue()
  await page.waitForTimeout(700)
  expect(await at()).toBe('0')
  await expect(dock(page).getByRole('button', { name: 'Play' })).toBeVisible()
  // By hand every moment is still there.
  await moment(page, 450)
  await expect(number(dock(page), 'Moment, exact value')).toHaveValue('450')
  await expect.poll(() => style(page, '.ring', 'rotate')).not.toBe('0deg')

  // The other version of the page, for everybody to see.
  await open(page, 'skeleton')
  await dock(page).getByText('Less motion (simulated)').click()
  await expect(dock(page).getByText('This is what somebody sees who asks for less')).toBeVisible()

  // Without that wish it plays once, and stops.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 'button')
  await expect(number(dock(page), 'Moment, exact value')).toHaveValue('160')
  await expect(dock(page).getByRole('button', { name: 'Play' })).toBeVisible()
})

test('what follows scrolling is moved by the scroll position', async ({ page }) => {
  await open(page, 'button')
  const supported = await page.evaluate(() => CSS.supports('animation-timeline: scroll()'))
  test.skip(!supported, 'This browser has no scroll timelines.')
  await open(page, 'scroll')
  const field = number(dock(page), 'Scroll position, exact value')
  await field.fill('300')
  await field.press('Enter')
  await expect
    .poll(() =>
      preview(page)
        .locator('html')
        .evaluate(() => scrollY),
    )
    .toBe(300)
  // The browser moves the bar a little after it has scrolled.
  const length = async () => Number((await style(page, '.bar', 'scale')).split(' ')[0])
  await expect.poll(length).toBeGreaterThan(0)
  const across = await length()
  await expect(moves(page).first()).toContainText(`${Math.round(across * 100)}% of the steps`)
  await expect(dock(page).getByRole('button', { name: 'Play' })).toBeDisabled()
})

test('a beginner can follow the suggestions as well', async ({ page }) => {
  const row = (name: string) =>
    panel(page)
      .getByRole('button', { name: new RegExp(`^${name} `) })
      .first()
  const select = (on: string) =>
    panel(page)
      .getByRole('button', { name: `Select ${on}`, exact: true })
      .first()
      .click()
  const pick = async (property: string, value: string) => {
    if ((await row(property).getAttribute('aria-expanded')) !== 'true') await row(property).click()
    await panel(page)
      .getByRole('radiogroup', { name: property })
      .getByRole('radio', { name: new RegExp(`^${value}( |$)`) })
      .check()
  }
  await open(page, 'card', 'explorer')
  await select('.card')
  await pick('transform-style', 'flat')
  await expect.poll(() => style(page, '.card', 'transform-style')).toBe('flat')

  await open(page, 'dropdown', 'explorer')
  await select('.menu')
  await pick('transform-origin', 'bottom right')
  await expect.poll(() => style(page, '.menu', 'transform-origin')).not.toMatch(/^0px 0px/)
  await expect(row('scale')).toBeVisible()

  await open(page, 'skeleton', 'explorer')
  await select('.line')
  await pick('overflow', 'visible')
  await expect.poll(() => style(page, '.line', 'overflow')).toBe('visible')

  await open(page, 'sidebar', 'explorer')
  await select('.side')
  await expect(row('width')).toBeVisible()
  await open(page, 'page-change', 'explorer')
  await select('.detail')
  await expect(row('translate')).toBeVisible()

  if (!(await page.evaluate(() => CSS.supports('animation-timeline: scroll()')))) return
  await open(page, 'scroll', 'explorer')
  await choose(page, panel(page), 'animation-timeline', 'auto')
  await expect.poll(() => style(page, '.bar', 'scale')).toBe('1')
  await choose(page, panel(page), 'animation-timeline', 'scroll()')
  await expect.poll(() => style(page, '.bar', 'scale')).toBe('0 1')
})

test('everything works with the keyboard alone (P12-AC06)', async ({ page, browserName }) => {
  await open(page, 'toast')
  // Safari only goes from link to link with Tab, unless its settings say otherwise.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  const reach = async (at: ReturnType<typeof dock>) => {
    for (let press = 0; press < 90; press++) {
      if (await at.evaluate((one) => one === document.activeElement)) return
      await page.keyboard.press(tab)
    }
    throw new Error('Not reached with the Tab key')
  }
  await dock(page).getByRole('button', { name: 'To the start' }).focus()
  const slider = dock(page).getByRole('slider', { name: 'Moment' })
  await reach(slider)
  for (let press = 0; press < 5; press++) await page.keyboard.press('ArrowRight')
  await expect(number(dock(page), 'Moment, exact value')).toHaveValue('5')
  await page.keyboard.press('End')
  await expect.poll(() => style(page, '.toast', 'opacity')).toBe('0')
  await reach(moves(page).first().getByRole('button'))
  await page.keyboard.press('Enter')
  await reach(number(curve(page), 'First handle, time'))
  await page.keyboard.press('ArrowUp')
  await expect
    .poll(() => style(page, '.toast', 'animation-timing-function'))
    .toBe('cubic-bezier(0.01, 0, 0.58, 1)')
  const step = panel(page).getByRole('button', { name: /^8%/ })
  await reach(step)
  await page.keyboard.press('Enter')
  await reach(panel(page).getByRole('slider', { name: 'Place' }))
  await page.keyboard.press('ArrowRight')
  await hasCode(page, '9% { opacity: 1;')
})

test('every example opens and is drawn without a fault', async ({ page }) => {
  test.setTimeout(180_000)
  for (const { id } of motionExamples) {
    await open(page, id)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), id).toBe(0)
  }
})

for (const [scheme, mode] of [
  ['light', 'explorer'],
  ['dark', 'engineer'],
] as const)
  test(`no automated accessibility violations: ${scheme}, ${mode}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    const found = async () => {
      const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze()
      return violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)
    }
    // Again when it finds something: a button that is replaced during the check has no name (K-33).
    const check = (what: string) =>
      expect.poll(found, { message: what, timeout: 20_000 }).toEqual([])
    await page.goto('/studios/motion')
    await check('gallery')
    for (const id of ['toast', 'button', 'scroll']) {
      await open(page, id, mode)
      await check(id)
    }
    await open(page, 'toast', mode)
    await panel(page).getByRole('button', { name: /^8%/ }).click()
    await choose(page, curve(page), 'Kind', 'Your own points')
    await check('an open step and points')
  })

test('nothing scrolls sideways on small screens, and the moment stays in reach', async ({
  page,
}) => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [720, 450],
    [1024, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await open(page, 'dialog')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    const field = number(dock(page), 'Moment, exact value')
    await field.focus()
    await expect(field).toBeInViewport({ ratio: 1 })
  }
})
