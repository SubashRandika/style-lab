import { expect, type FrameLocator, type Page } from '@playwright/test'
import { readFrameMessage } from '../src/engines/preview/messages'
import type {
  Lens,
  Measurement,
  Moved,
  Play,
  Seen,
  Trigger,
  View,
} from '../src/engines/preview/messages'

type Content = {
  html?: string
  base?: string
  css?: string
  target?: string
  selected?: string
  xray?: View | null
  focus?: string
  hidden?: string[]
  around?: boolean
  pick?: string[]
  all?: boolean
  declarations?: { name: string; value: string }[]
  motion?: Trigger
}
type Host = Window & {
  show: (content: Content) => Promise<Measurement>
  install: (code: string) => void
  move: (play: Play) => void
  /** Everything the page said about its movements, the newest last. */
  moved: unknown[]
}

/** The smallest possible host, so these tests check the frame and the headers, not the workspace. */
export async function start(page: Page) {
  await page.goto('/help')
  await page.evaluate(async () => {
    const frame = document.createElement('iframe')
    frame.id = 'bench'
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.style.cssText = 'position:fixed;inset:0;width:600px;height:400px;z-index:999;border:0'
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
    ;(window as unknown as Host).install = (code) => port.postMessage({ type: 'lens', code })
    const host = window as unknown as Host
    host.move = (play) => port.postMessage({ type: 'move', ...play })
    host.moved = []
    port.addEventListener('message', ({ data }) => data.type === 'moved' && host.moved.push(data))
    let id = 0
    ;(window as unknown as Host).show = ({
      html = '',
      base = '',
      css = '',
      target = '#target',
      selected = null,
      xray = null,
      focus,
      hidden,
      around = false,
      all = false,
      declarations = [],
      motion,
      pick,
    }) =>
      new Promise((done) => {
        port.onmessage = ({ data }) => data.type === 'measured' && data.id === id && done(data)
        port.postMessage({
          type: 'show',
          id: ++id,
          base,
          html,
          css,
          target,
          selected,
          xray,
          focus,
          hidden,
          around,
          all,
          properties: [
            'color',
            'width',
            'display',
            'min-width',
            'writing-mode',
            'flex-direction',
            'flex-wrap',
            'row-gap',
            'column-gap',
          ],
          declarations,
          motion,
          pick,
        })
      })
  })
}
/** Makes the preview as wide as on another screen. */
export async function resize(page: Page, width: number) {
  await page.locator('#bench').evaluate((frame, to) => (frame.style.width = `${to}px`), width)
  await expect.poll(async () => (await show(page, {})).width).toBe(width)
}
export const show = (page: Page, content: Content) =>
  page.evaluate((next) => (window as unknown as Host).show(next), content)
/** What the page says about its movements now, after the check that the app makes. */
export async function motion(page: Page) {
  const said = await page.evaluate(() => (window as unknown as Host).moved.at(-1))
  const message = readFrameMessage(said) as Moved | undefined
  expect(message, 'the app accepts the message').toBeDefined()
  return message!
}
/** Plays, pauses or moves everything, and waits for the first answer. */
export async function move(page: Page, play: Partial<Play>) {
  await page.evaluate(async (next) => {
    const host = window as unknown as Host
    const before = host.moved.length
    host.move({ playing: false, speed: 1, loop: false, ...next })
    while (host.moved.length === before) await new Promise((done) => setTimeout(done, 5))
  }, play)
  return motion(page)
}
/** Hands over the second script, as the app does, or a text that somebody else wrote. */
export const install = (page: Page, code?: string) =>
  page.evaluate(async (own) => {
    const text = own ?? (await (await fetch('/preview/lens')).text())
    ;(window as unknown as Host).install(text)
  }, code)
/** What one view of the second script says about an element, after the check that the app makes. */
export const see = async <V extends Lens>(page: Page, view: V, content: Omit<Content, 'xray'>) =>
  (await look(page, view, content)).lens
/** The same with everything else that was measured. */
export async function look<V extends Lens>(page: Page, view: V, content: Omit<Content, 'xray'>) {
  const answer = await show(page, { ...content, xray: view })
  const message = readFrameMessage(answer) as Measurement | undefined
  expect(message, 'the app accepts the answer').toBeDefined()
  return { ...message!, lens: message!.lens as Extract<Seen, { view: V }> }
}
export const bench = (page: Page) => page.frameLocator('#bench')

/** The drawing over a page is closed to scripts. Call this first to look inside. */
export const openDrawings = (page: Page) =>
  page.addInitScript(() => {
    const attach = Element.prototype.attachShadow
    Element.prototype.attachShadow = function () {
      return attach.call(this, { mode: 'open' })
    }
  })
/** Every visible piece of a drawing: where it is, what it says and what it is made of. */
export const drawn = (frame: FrameLocator) =>
  frame.locator('html').evaluate((html) => {
    const root = [...html.children].find((one) => one.shadowRoot)!.shadowRoot!
    return [...root.querySelectorAll('*')]
      .filter((one) => one.localName !== 'style' && one.getClientRects().length > 0)
      .map((one) => {
        const { x, y, width, height } = one.getBoundingClientRect()
        const { borderTopStyle, borderTopWidth } = getComputedStyle(one)
        return {
          tag: one.localName,
          part: one.closest('[data-part]')?.getAttribute('data-part') ?? null,
          text: one.children.length ? '' : (one.textContent ?? ''),
          line: borderTopWidth !== '0px' ? borderTopStyle : null,
          rect: [x, y, width, height].map((size) => Math.round(size * 10) / 10),
        }
      })
  })

/** Writes straight into the database of the browser, like an earlier version or a stranger. */
export const store = (page: Page, record: object) =>
  page.evaluate(
    (value) =>
      new Promise<void>((done, fail) => {
        const opening = indexedDB.open('stylelab', 1)
        opening.onupgradeneeded = () =>
          opening.result.createObjectStore('experiments', { keyPath: 'id' })
        opening.onerror = () => fail(opening.error)
        opening.onsuccess = () => {
          const work = opening.result.transaction('experiments', 'readwrite')
          work.objectStore('experiments').put(value)
          work.oncomplete = () => {
            opening.result.close()
            done()
          }
        }
      }),
    record,
  )
