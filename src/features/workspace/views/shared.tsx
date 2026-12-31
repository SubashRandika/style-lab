'use client'

import type { ReactNode } from 'react'
import type { Lens, Rect, Seen } from '@/engines/preview/messages'
import { useBench, useExperiment, usePick } from '../context'
import { elementName } from '../preview'
import { Button } from '@/components/ui/button'
import { Section } from '../section'
import type { Drawing } from '../drawings'
import { Legend } from './legend'

/** What the open view found, once the preview has answered for it. */
export function useSeen<V extends Lens>(view: V) {
  const seen = useExperiment((state) => state.measurement?.lens)
  return seen?.view === view ? (seen as Extract<Seen, { view: V }>) : undefined
}

/** The name of an element. Null is the root element. */
export function useName() {
  const elements = useExperiment((state) => state.measurement?.elements)
  return (path: string | null) => {
    const element = elements?.find((one) => one.path === path)
    return element ? elementName(element) : path === null ? 'html' : 'body'
  }
}

export const Code = ({ children }: { children: ReactNode }) => (
  <code className="font-mono text-fg wrap-anywhere">{children}</code>
)

export function Name({ path }: { path: string | null }) {
  return <Code>{useName()(path)}</Code>
}

/** The name as a button that selects the element. The page itself cannot be selected. */
export function Pick({ path }: { path: string | null }) {
  const { store } = useBench()
  const pick = usePick()
  const known = useExperiment((state) =>
    state.measurement?.elements.some((one) => one.path === path),
  )
  if (!known) return <Name path={path} />
  const hover = (hovered: string | null) => store.setState({ hovered })
  return (
    <button
      type="button"
      onClick={() => pick(path, false)}
      onPointerEnter={() => hover(path)}
      onPointerLeave={() => hover(null)}
      onFocus={() => hover(path)}
      onBlur={() => hover(null)}
      className="inline-block min-h-6 cursor-pointer rounded-control text-left font-mono text-fg underline underline-offset-4 wrap-anywhere"
    >
      <Name path={path} />
    </button>
  )
}

/** Who says so. Every fact in these views stands under one of the two. */
export const Origin = ({ measured }: { measured: boolean }) => (
  <p
    className={`mt-4 border-t pt-2 text-label text-fg-2 ${measured ? 'border-measure' : 'border-dashed border-control'}`}
  >
    {measured ? 'Measured by the browser' : 'Worked out from the CSS'}
  </p>
)

const NO_BOX: Lens[] = ['position', 'stacking', 'overflow']

/** What surrounds each view: its name, the time before there is an answer, and the legend. */
export function ViewSection({ view, title, children }: Props) {
  const seen = useSeen(view)
  const incomplete = useExperiment((state) => state.incomplete)
  const frame = useExperiment((state) => state.frame)
  const boxless = useExperiment((state) => state.measurement?.selected?.undrawable === 'none')
  return (
    <Section title={`X-Ray: ${title}`}>
      {!seen ? (
        incomplete ? (
          <div role="alert">
            <p className="mb-2">
              This view needs a file that did not arrive. It is loaded once, so check the connection
              and try again.
            </p>
            <Button onPress={() => frame?.restart()}>Try again</Button>
          </div>
        ) : (
          <p className="text-fg-2">Looking at the page…</p>
        )
      ) : boxless && NO_BOX.includes(view) ? (
        <p>This element has no box on the page, so there is nothing to show here.</p>
      ) : (
        <>
          {children}
          <Legend of={view} />
        </>
      )}
    </Section>
  )
}
type Props = { view: Lens & Drawing; title: string; children: ReactNode }

export const px = (value: number) => `${Math.round(value * 100) / 100}px`.replace('-', '−')
export const sizeOf = ({ width, height }: Pick<Rect, 'width' | 'height'>) =>
  `${Math.round(width * 100) / 100} × ${Math.round(height * 100) / 100}px`
export const SIDES = ['top', 'right', 'bottom', 'left'] as const
