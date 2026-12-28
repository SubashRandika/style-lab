import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test, type Page } from '@playwright/test'
import { lenses } from '../src/engines/preview/messages'
import { bench, drawn, install, openDrawings, show, start, store } from './bench'

// Attacks on the preview frame. A real server counts every request that gets out, because browsers
// differ in whether they report blocked ones.
let outside: Server
let hits: string[]
let evil: string
test.beforeAll(async () => {
  outside = createServer((request, response) => {
    hits.push(request.url!)
    response.setHeader('Access-Control-Allow-Origin', '*')
    response.end('<h1>Outside</h1>')
  })
  await new Promise<void>((done) => outside.listen(0, '127.0.0.1', done))
  evil = `http://127.0.0.1:${(outside.address() as AddressInfo).port}`
})
test.afterAll(() => outside.close())
test.beforeEach(() => void (hits = []))

/** Long enough for an attack to run and for a request to arrive. */
const settle = (page: Page) => page.waitForTimeout(400)

test('the counting server notices a request that is allowed', async ({ page }) => {
  await page.goto('/help')
  await page.evaluate((url) => fetch(url), evil)
  expect(hits).toHaveLength(1)
})

test('learner scripts never run', async ({ page }) => {
  await start(page)
  await install(page)
  const attack = {
    html: `<p id="target">before</p>
      <script>document.body.innerHTML = 'hacked'</script>
      <img src="x" onerror="document.body.innerHTML = 'hacked'">
      <svg onload="document.body.innerHTML = 'hacked'"><script>document.body.innerHTML = 'hacked'</script></svg>
      <details open ontoggle="document.body.innerHTML = 'hacked'"><summary>x</summary></details>
      <a id="run" href=" javascript:document.body.innerHTML = 'hacked'">run</a>
      <svg width="80" height="20"><a href="#x"><animate attributeName="href" to="javascript:document.body.innerHTML = 'hacked'" begin="0s" fill="freeze"/><text id="svg" y="15">vector</text></a></svg>
      <template><script>document.body.innerHTML = 'hacked'</script></template>
      <math><mtext><style><img src="x" onerror="document.body.innerHTML = 'hacked'"></style></mtext></math>`,
  }
  // Also while the second script is there and looks at all of it.
  for (const xray of lenses) await show(page, { ...attack, xray, focus: 'color' })
  const { removed } = await show(page, attack)
  await bench(page).locator('#run').click()
  await bench(page).locator('#svg').click()
  await settle(page)
  await expect(bench(page).locator('#target')).toHaveText('before')
  await expect(bench(page).locator('body')).not.toContainText('hacked')
  expect(removed).toEqual(expect.arrayContaining(['script', 'onerror', 'onload', 'href']))
})

test('nothing is loaded from outside', async ({ page }) => {
  await start(page)
  await install(page)
  const attack = {
    html: `<div id="target"></div>
      <img src="${evil}/img"><img srcset="${evil}/srcset 1x"><picture><source srcset="${evil}/source"><img></picture>
      <video src="${evil}/video" autoplay poster="${evil}/poster"></video><audio src="${evil}/audio" autoplay></audio>
      <iframe src="${evil}/iframe"></iframe><object data="${evil}/object"></object><embed src="${evil}/embed">
      <link rel="stylesheet" href="${evil}/link"><link rel="prefetch" href="${evil}/prefetch"><base href="${evil}/">
      <svg><image href="${evil}/svg"/><use href="${evil}/use#x"/></svg><input type="image" src="${evil}/input">
      <style>@import url("${evil}/import-html");</style>`,
    css: `@import url("${evil}/import");
      @font-face { font-family: spy; src: url("${evil}/font"); }
      #target { font-family: spy; background: url("${evil}/background"); cursor: url("${evil}/cursor"), auto;
        mask: url("${evil}/mask"); filter: url("${evil}/filter#x"); list-style: url("${evil}/list"); }
      #target::before { content: url("${evil}/content"); }`,
  }
  await show(page, attack)
  // The Cascade view tries out what the code asks for, one declaration at a time.
  for (const xray of lenses)
    for (const focus of ['background', 'font-family', 'mask', 'filter', 'cursor', 'list-style'])
      await show(page, { ...attack, xray, focus })
  await bench(page).locator('body').hover()
  await settle(page)
  expect(hits).toEqual([])
})

const escapes = {
  link: '<a id="go" href="EVIL/link">go</a>',
  'link to a new window': '<a id="go" href="EVIL/blank" target="_blank">go</a>',
  'link to the app page': '<a id="go" href="EVIL/top" target="_top">go</a>',
  'link with a ping': '<a id="go" href="#x" ping="EVIL/ping">go</a>',
  'link inside a drawing':
    '<svg width="90" height="30"><a href="EVIL/svg"><text id="go" y="20">go</text></a></svg>',
  'image map':
    '<img usemap="#m" width="90" height="30" alt="go" id="go"><map name="m"><area shape="rect" coords="0,0,90,30" href="EVIL/area"></map>',
  form: '<form action="EVIL/form" method="post"><button id="go">go</button></form>',
  'form in the app page':
    '<form><button id="go" formaction="EVIL/action" formtarget="_top">go</button></form>',
}
for (const [name, html] of Object.entries(escapes))
  test(`a real click cannot leave the preview: ${name}`, async ({ page, context }) => {
    await start(page)
    await install(page)
    const attack = { html: `<p id="target">still here</p>${html.replaceAll('EVIL', evil)}` }
    const { lens } = await show(page, { ...attack, xray: 'stacking' })
    expect(lens).toMatchObject({ view: 'stacking' })
    const go = bench(page).locator('#go')
    await go.click()
    await go.click({ button: 'middle' })
    await go.click({ modifiers: ['ControlOrMeta'] })
    await go.press('Enter')
    await settle(page)
    expect(hits).toEqual([])
    expect(context.pages()).toHaveLength(1)
    await expect(page).toHaveURL('/help')
    await expect(bench(page).locator('#target')).toHaveText('still here')
  })

test('a refresh tag cannot move the preview', async ({ page }) => {
  await start(page)
  await show(page, {
    html: `<meta http-equiv="refresh" content="0;url=${evil}/refresh"><p id="target">still here</p>`,
  })
  await page.waitForTimeout(1200)
  expect(hits).toEqual([])
  await expect(bench(page).locator('#target')).toHaveText('still here')
})

test('without the click guard the app policy still stops the frame', async ({ page }) => {
  await start(page)
  await page.evaluate((url) => {
    document.querySelector<HTMLIFrameElement>('#bench')!.src = url
  }, evil)
  await settle(page)
  expect(hits).toEqual([])
})

test('a script in the frame cannot reach the app, its storage or the network', async ({ page }) => {
  await start(page)
  await install(page)
  await show(page, { html: '<p id="target">x</p>', xray: 'position' })
  await page.evaluate(() => localStorage.setItem('secret', '1'))
  const frame = page.frames().find((one) => one.url().endsWith('/preview'))!
  // The test tool runs this with the powers of a script that got past every other layer.
  const reached = await frame.evaluate(async (url) => {
    const attempt = async (run: () => unknown) => {
      try {
        return String(await run())
      } catch {
        return 'blocked'
      }
    }
    return {
      page: await attempt(() => parent.document.title),
      storage: await attempt(() => localStorage.getItem('secret')),
      cookies: await attempt(() => document.cookie),
      network: await attempt(() => fetch(url, { mode: 'no-cors' })),
      popup: await attempt(() => (window.open(url) ? 'opened' : Promise.reject())),
      origin: origin,
    }
  }, evil)
  expect(reached).toEqual({
    page: 'blocked',
    storage: 'blocked',
    cookies: 'blocked',
    network: 'blocked',
    popup: 'blocked',
    origin: 'null',
  })
  expect(hits).toEqual([])
})

test('preview styles never touch the app, and hostile styles cannot hide the outline', async ({
  page,
}) => {
  await start(page)
  const look = () =>
    page.locator('h1').evaluate((title) => {
      const { color, fontSize, display } = getComputedStyle(title)
      return [color, fontSize, display, getComputedStyle(document.body).backgroundColor]
    })
  const before = await look()
  await show(page, {
    html: '<p id="target">x</p>',
    css: `:root, body, h1, #target { color: rgb(255, 0, 0) !important; font-size: 99px !important; }
      * { background: rgb(255, 0, 0) !important; }
      html > div, div { display: none !important; opacity: 0 !important; transform: scale(0) !important; }`,
  })
  await expect(bench(page).locator('#target')).toHaveCSS('color', 'rgb(255, 0, 0)')
  expect(await look()).toEqual(before)
  const outline = bench(page).locator('html > div[popover]')
  await expect(outline).toHaveCSS('display', 'block')
  await expect(outline).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
})

test('messages from anywhere but the app are ignored', async ({ page }) => {
  await start(page)
  await show(page, { html: '<p id="target">mine</p>' })
  await page.evaluate(() => {
    const target = document.querySelector<HTMLIFrameElement>('#bench')!.contentWindow!
    const { port1, port2 } = new MessageChannel()
    // A second port and a direct message must both be refused.
    target.postMessage('stylelab:port', '*', [port2])
    const message = { type: 'show', id: 1, base: '', html: 'stolen', css: '', target: 'p' }
    port1.postMessage({
      ...message,
      selected: null,
      xray: null,
      around: false,
      properties: [],
      declarations: [],
    })
    target.postMessage(message, '*')
  })
  await settle(page)
  await expect(bench(page).locator('#target')).toHaveText('mine')
})

test('the security headers are in place', async ({ request }) => {
  const policy = async (path: string) =>
    (await request.get(path)).headers()['content-security-policy']
  for (const path of ['/', '/learn/flexbox/justify-content', '/lab', '/nothing-here'])
    expect(await policy(path), path).toContain("frame-src 'self'")
  const preview = await policy('/preview')
  expect(preview).toContain("default-src 'none'")
  expect(preview).toContain('sandbox allow-scripts')
  expect(preview).not.toMatch(/allow-same-origin|script-src[^;]*(unsafe|self|http)/)
})

test('hostile saved work stays inside every preview of a comparison', async ({ page }) => {
  await page.goto('/help')
  const hostile = {
    html: `<script>top.hacked = 1</script><style>@import url("${evil}/style");</style>
      <p class="list">still here</p><img src="${evil}/img" onerror="top.hacked = 1">
      <a class="card" href="${evil}/top" target="_top">go</a><iframe src="${evil}/iframe"></iframe>`,
    css: `@import url("${evil}/import"); .list { background: url("${evil}/background") }
      * { position: fixed !important; inset: 0 !important; z-index: 2147483647 !important }`,
  }
  await store(page, {
    ...hostile,
    other: hostile,
    version: 1,
    id: 'current:comparison:flexbox-or-grid',
    property: 'comparison:flexbox-or-grid',
    name: null,
    created: 1,
    modified: 1,
  })
  await page.evaluate(() =>
    localStorage.setItem(
      'stylelab:preferences',
      JSON.stringify({ version: 1, state: { mode: 'experimenter' } }),
    ),
  )
  await page.goto('/studios/compare/flexbox-or-grid')
  for (const side of ['A', 'B']) {
    const frame = page.frameLocator(`iframe[title^="Preview ${side}"]`)
    await expect(frame.getByText('still here')).toBeAttached()
    await frame.locator('.card').click({ force: true })
  }
  await page.getByText('Click to use').click()
  await page.frameLocator('iframe[title^="Preview A"]').locator('.card').click({ force: true })
  await expect(page.getByRole('heading', { name: 'Across widths' })).toBeVisible()
  await settle(page)
  // The two previews, and the two pages that are measured at five widths.
  const frames = page.frames().filter((one) => one !== page.mainFrame())
  expect(frames).toHaveLength(4)
  for (const frame of await page.locator('iframe').all())
    await expect(frame).toHaveAttribute('sandbox', 'allow-scripts')
  for (const frame of frames) {
    expect(await frame.evaluate(() => origin)).toBe('null')
    expect(await frame.locator('body script, body iframe, [onerror]').count()).toBe(0)
  }
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false)
  await expect(page).toHaveURL(/flexbox-or-grid/)
  expect(hits).toEqual([])
})

test('the second script runs only as we wrote it', async ({ page }) => {
  const own = await (await page.request.get('/preview/lens')).text()
  await start(page)
  // An element with the name of the script's own function is not mistaken for it.
  const html = `<p id="target">before</p><form id="stylelabLens" name="stylelabLens"></form>`
  await show(page, { html, xray: 'responsive' })
  for (const code of [
    `document.body.innerHTML = 'hacked'`,
    `${own} `,
    `${own}\ndocument.body.innerHTML = 'hacked'`,
    `</script><script>document.body.innerHTML = 'hacked'</script>`,
  ]) {
    await install(page, code)
    expect((await show(page, { html, xray: 'responsive' })).lens).toBeNull()
  }
  await expect(bench(page).locator('#target')).toHaveText('before')
  await install(page)
  expect((await show(page, { html, xray: 'responsive' })).lens).toMatchObject({
    view: 'responsive',
  })
  // Our own script in learner HTML is still a script, and is taken out.
  const { removed } = await show(page, { html: `${html}<script>${own}</script>` })
  expect(removed).toContain('script')
  await expect(bench(page).locator('script')).toHaveCount(1)
})

test('names in learner code never become elements of a drawing', async ({ page }) => {
  await openDrawings(page)
  await start(page)
  await install(page)
  const bad = String.raw`\<img\ src\=x\ onerror\=\"document\.body\.innerHTML\=1\"\>`
  const html = `<div id="around" class="<img src=x onerror=alert(1)>"><p id="target" class="</div><b>">text</p></div>`
  const css = `#around { container: ${bad} / size; position: relative; z-index: 1; width: 90px; height: 50px }
    @container ${bad} (width > 1px) { #target { color: red } }
    @layer ${bad} { #target { color: blue } }
    #target { position: absolute; z-index: 2; width: 200px }`
  for (const xray of lenses) {
    const { lens } = await show(page, { html, css, xray, focus: 'color' })
    expect(lens, xray).toMatchObject({ view: xray })
    expect([...new Set((await drawn(bench(page))).map(({ tag }) => tag))], xray).toEqual(
      xray === 'cascade' ? expect.any(Array) : ['div'],
    )
  }
  await expect(bench(page).locator('img, b')).toHaveCount(0)
})
