import type { Page } from '@playwright/test'
import type { Measurement } from '../src/engines/preview/messages'

type Content = {
  html?: string
  base?: string
  css?: string
  target?: string
  xray?: 'box' | null
}
type Host = Window & { show: (content: Content) => Promise<Measurement> }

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
    let id = 0
    ;(window as unknown as Host).show = ({
      html = '',
      base = '',
      css = '',
      target = '#target',
      xray = null,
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
          properties: ['color', 'width'],
          declarations: [],
        })
      })
  })
}
export const show = (page: Page, content: Content) =>
  page.evaluate((next) => (window as unknown as Host).show(next), content)
export const bench = (page: Page) => page.frameLocator('#bench')
