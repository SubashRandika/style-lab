import {
  lenses,
  readFrameMessage,
  type Measurement,
  type Moved,
  type Play,
  type Show,
} from './messages'

/** Never add allow-same-origin: with allow-scripts it would let the content leave its sandbox. */
export const SANDBOX = 'allow-scripts'
export const PREVIEW_PATH = '/preview'
/** How long the frame may take to answer before it is built again. */
const PATIENCE = 2000
const ATTEMPTS = 2

/** The second script, kept once it is here. After a failure the next view asks again. */
let loading: Promise<string> | undefined
const loadLens = () =>
  (loading ??= fetch('/preview/lens')
    .then((response) => {
      if (!response.ok) throw new Error(`The X-Ray script answered ${response.status}.`)
      return response.text()
    })
    .catch((error: unknown) => {
      loading = undefined
      throw error
    }))

type Handlers = {
  /** Also says what was on screen when it was measured. */
  onMeasured: (measurement: Measurement, shown: Show) => void
  onPicked: (path: string) => void
  onScrolled?: (x: number, y: number) => void
  onMoved?: (motion: Moved) => void
  /** The view that was asked for needs a file that did not arrive. */
  onMissing?: () => void
  /** The frame keeps failing to answer. restart() tries again. */
  onLost: () => void
}

export type Connection = ReturnType<typeof connectPreview>

/** Connects to a frame and loads it. The frame must not have been loaded before. */
export function connectPreview(frame: HTMLIFrameElement, handlers: Handlers) {
  let port: MessagePort | undefined
  let state: Show | undefined
  let id = 0
  /** The port whose frame has the second script. */
  let equipped: MessagePort | undefined
  let failures = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  function load() {
    port?.close()
    port = undefined
    frame.src = PREVIEW_PATH
    wait()
  }

  function wait() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      // The first load may be slow because of the network; it gets the same number of attempts.
      if (++failures > ATTEMPTS) handlers.onLost()
      else load()
    }, PATIENCE)
  }

  function send() {
    if (!port || !state) return
    port.postMessage({ type: 'show', id: ++id, ...state })
    wait()
    if (lenses.some((view) => view === state!.xray)) void equip(port)
  }

  /** The page is shown at once. The frame reports again when it has the script. */
  async function equip(to: MessagePort) {
    if (equipped === to) return
    equipped = to
    try {
      to.postMessage({ type: 'lens', code: await loadLens() })
    } catch {
      equipped = undefined
      handlers.onMissing?.()
    }
  }

  function receive({ data }: MessageEvent) {
    const message = readFrameMessage(data)
    if (message?.type === 'picked') handlers.onPicked(message.path)
    if (message?.type === 'scrolled') handlers.onScrolled?.(message.x, message.y)
    if (message?.type === 'moved') handlers.onMoved?.(message)
    if (message?.type !== 'measured') return
    // An answer to an older request is out of date; the newest one is still to come.
    if (message.id !== id) return
    clearTimeout(timer)
    failures = 0
    handlers.onMeasured(message, state!)
  }

  function onReady(event: MessageEvent) {
    if (event.source !== frame.contentWindow || event.origin !== 'null') return
    if (event.data !== 'stylelab:ready') return
    clearTimeout(timer)
    const channel = new MessageChannel()
    port?.close()
    port = channel.port1
    port.onmessage = receive
    // The frame has no origin that could be named here. The port goes to this exact window.
    frame.contentWindow!.postMessage('stylelab:port', '*', [channel.port2])
    send()
  }

  addEventListener('message', onReady)
  load()

  return {
    show(next: Show) {
      state = next
      send()
    },
    /** Outlines an element for as long as the pointer or the focus is on its name. */
    hover(path: string | null) {
      port?.postMessage({ type: 'hover', path })
    },
    /** Numbers these elements, in this order. */
    differing(paths: string[]) {
      port?.postMessage({ type: 'differing', paths })
    },
    scroll(x: number, y: number) {
      port?.postMessage({ type: 'scroll', x, y })
    },
    /** From the start with this checkbox ticked, or without a new start and without the tick. */
    play(press: string, on: boolean) {
      port?.postMessage({ type: 'play', press, on })
    },
    /** Plays, pauses or moves everything that Show.motion holds. */
    move(next: Play) {
      port?.postMessage({ type: 'move', ...next })
    },
    restart() {
      failures = 0
      load()
    },
    disconnect() {
      clearTimeout(timer)
      removeEventListener('message', onReady)
      port?.close()
    },
  }
}
