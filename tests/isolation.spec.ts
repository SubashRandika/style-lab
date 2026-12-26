import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test, type Page } from '@playwright/test'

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

type Content = { html?: string; css?: string }
type Host = Window & { show: (content: Content) => Promise<Record<string, unknown>> }

/** The smallest possible host, so these tests check the frame and the headers, not the workspace. */
async function start(page: Page) {
  await page.goto('/help')
  await page.evaluate(async () => {
    const frame = document.createElement('iframe')
    frame.id = 'bench'
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.style.cssText = 'position:fixed;inset:0;width:600px;height:400px;z-index:9;border:0'
    const ready = new Promise<MessagePort>((done) =>
      addEventListener('message', (event) => {
        if (event.source !== frame.contentWindow || event.data !== 'stylelab:ready') return
        const { port1, port2 } = new MessageChannel()
        frame.contentWindow!.postMessage('stylelab:port', '*', [port2])
        done(port1)
      }),
    )
    frame.src = '/preview'
    document.body.append(frame)
    const port = await ready
    let id = 0
    ;(window as unknown as Host).show = ({ html = '', css = '' }) =>
      new Promise((done) => {
        port.onmessage = ({ data }) => data.type === 'measured' && data.id === id && done(data)
        port.postMessage({
          type: 'show',
          id: ++id,
          base: '',
          html,
          css,
          target: '#target',
          selected: null,
          properties: ['color', 'width'],
          declarations: [],
          outline: '#4f46e5',
        })
      })
  })
}
const show = (page: Page, content: Content) =>
  page.evaluate((next) => (window as unknown as Host).show(next), content)
const bench = (page: Page) => page.frameLocator('#bench')
/** Long enough for an attack to run and for a request to arrive. */
const settle = (page: Page) => page.waitForTimeout(400)

test('the counting server notices a request that is allowed', async ({ page }) => {
  await page.goto('/help')
  await page.evaluate((url) => fetch(url), evil)
  expect(hits).toHaveLength(1)
})

test('learner scripts never run', async ({ page }) => {
  await start(page)
  const { removed } = await show(page, {
    html: `<p id="target">before</p>
      <script>document.body.innerHTML = 'hacked'</script>
      <img src="x" onerror="document.body.innerHTML = 'hacked'">
      <svg onload="document.body.innerHTML = 'hacked'"><script>document.body.innerHTML = 'hacked'</script></svg>
      <details open ontoggle="document.body.innerHTML = 'hacked'"><summary>x</summary></details>
      <a id="run" href=" javascript:document.body.innerHTML = 'hacked'">run</a>
      <svg width="80" height="20"><a href="#x"><animate attributeName="href" to="javascript:document.body.innerHTML = 'hacked'" begin="0s" fill="freeze"/><text id="svg" y="15">vector</text></a></svg>
      <template><script>document.body.innerHTML = 'hacked'</script></template>
      <math><mtext><style><img src="x" onerror="document.body.innerHTML = 'hacked'"></style></mtext></math>`,
  })
  await bench(page).locator('#run').click()
  await bench(page).locator('#svg').click()
  await settle(page)
  await expect(bench(page).locator('#target')).toHaveText('before')
  await expect(bench(page).locator('body')).not.toContainText('hacked')
  expect(removed).toEqual(expect.arrayContaining(['script', 'onerror', 'onload', 'href']))
})

test('nothing is loaded from outside', async ({ page }) => {
  await start(page)
  await show(page, {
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
  })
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
    await show(page, { html: `<p id="target">still here</p>${html.replaceAll('EVIL', evil)}` })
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
    port1.postMessage({ ...message, selected: null, properties: [], declarations: [] })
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
