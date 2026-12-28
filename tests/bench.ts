import { expect, type Page } from '@playwright/test'
import type { Measurement, View } from '../src/engines/preview/messages'

type Content = {
  html?: string
  base?: string
  css?: string
  target?: string
  xray?: View | null
  around?: boolean
  all?: boolean
  declarations?: { name: string; value: string }[]
}
type Host = Window & {
  show: (content: Content) => Promise<Measurement>
  install: (code: string) => void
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
    let id = 0
    ;(window as unknown as Host).show = ({
      html = '',
      base = '',
      css = '',
      target = '#target',
      xray = null,
      around = false,
      all = false,
      declarations = [],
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
          selected: null,
          xray,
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
/** Hands over the second script, as the app does, or a text that somebody else wrote. */
export const install = (page: Page, code?: string) =>
  page.evaluate(async (own) => {
    const text = own ?? (await (await fetch('/preview/lens')).text())
    ;(window as unknown as Host).install(text)
  }, code)
export const bench = (page: Page) => page.frameLocator('#bench')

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
