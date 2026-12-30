'use client'

import { useEffect, useRef, useState } from 'react'
import { useStore } from 'zustand'
import { differingBoxes } from '@/engines/compare/boxes'
import { connectPreview, SANDBOX, type Connection } from '@/engines/preview/client'
import type { Measurement, Show } from '@/engines/preview/messages'
import { useBench } from '@/features/workspace/context'
import { Section } from '@/features/workspace/section'
import type { Source } from '@/stores/experiment'

export const WIDTHS = [320, 480, 640, 800, 1024]
const HEIGHT = 600
/** Longer than a run of key presses, so that only the last change is measured. */
const QUIET = 500
const PATIENCE = 15_000

type Result = { width: number; differing: number; of: number }
type Watch = (measurement: Measurement, shown: Show) => void

/** Two pages that nobody sees take one width after the other. The browser measures each. */
export function Widths() {
  const { stores, scene } = useBench()
  const a = useStore(stores.a, (state) => state.history.present)
  const b = useStore(stores.b!, (state) => state.history.present)
  const frames = useRef<(HTMLIFrameElement | null)[]>([])
  const watch = useRef<Watch[]>([() => {}, () => {}])
  const connections = useRef<Connection[]>([])
  const [results, setResults] = useState<Result[]>()
  const [measured, setMeasured] = useState<{ a: Source; b: Source }>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    connections.current = frames.current.map((frame, index) =>
      connectPreview(frame!, {
        onMeasured: (measurement, shown) => watch.current[index]!(measurement, shown),
        onPicked: () => {},
        onLost: () => setFailed(true),
      }),
    )
    return () => connections.current.forEach((one) => one.disconnect())
  }, [])

  useEffect(() => {
    let stopped = false
    const at = (index: number, { html, css }: Source, width: number) =>
      new Promise<Measurement>((done, fail) => {
        const giveUp = setTimeout(() => fail(new Error('no answer')), PATIENCE)
        const show: Show = {
          base: scene.base,
          html,
          css,
          target: scene.target,
          selected: null,
          xray: null,
          around: false,
          properties: [],
          declarations: [],
          all: true,
        }
        watch.current[index] = (measurement, shown) => {
          // Answers can still be about the width or the code before.
          if (measurement.width !== width || shown !== show) return
          clearTimeout(giveUp)
          done(measurement)
        }
        frames.current[index]!.style.width = `${width}px`
        connections.current[index]!.show(show)
      })
    const run = async () => {
      const next: Result[] = []
      for (const width of WIDTHS) {
        const [one, two] = await Promise.all([at(0, a, width), at(1, b, width)])
        if (stopped) return
        next.push({ width, differing: differingBoxes(one, two).length, of: one.elements.length })
      }
      setResults(next)
      setMeasured({ a, b })
      setFailed(false)
    }
    const timer = setTimeout(() => run().catch(() => !stopped && setFailed(true)), QUIET)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [a, b, scene])

  const waiting = measured?.a !== a || measured.b !== b
  return (
    <Section title="Across widths">
      <p className="mb-2 text-fg-2">
        Both pages, measured at five widths. The previews above keep the width they have.
      </p>
      {failed && <p className="mb-2">The browser did not measure every width this time.</p>}
      {results && (
        <div className={waiting ? 'opacity-50' : ''} aria-busy={waiting}>
          <p className="mb-2">{summary(results)}</p>
          <table className="w-full text-left">
            <thead className="text-fg-2">
              <tr>
                <th scope="col" className="font-medium">
                  Page width
                </th>
                <th scope="col" className="font-medium">
                  Elements that differ
                </th>
              </tr>
            </thead>
            <tbody className="font-mono text-measure">
              {results.map(({ width, differing, of }) => (
                <tr key={width} className="border-t border-line">
                  <th scope="row" className="py-1.5 font-normal text-fg">
                    {width}px
                  </th>
                  <td>{differing === 0 ? 'none' : `${differing} of ${of}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Kept inside the window, because browsers pause frames that are outside of it. */}
      <div
        inert
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 size-px overflow-hidden opacity-0"
      >
        {['A', 'B'].map((name, index) => (
          <iframe
            key={name}
            ref={(frame) => void (frames.current[index] = frame)}
            title={`Measuring ${name}`}
            tabIndex={-1}
            sandbox={SANDBOX}
            style={{ width: WIDTHS[0], height: HEIGHT }}
            className="max-w-none"
          />
        ))}
      </div>
    </Section>
  )
}

const listed = (all: number[]) =>
  all.map((one, i) => `${i ? (i === all.length - 1 ? ' and ' : ', ') : ''}${one}px`).join('')

export function summary(results: Result[]) {
  const differ = results.filter(({ differing }) => differing > 0).map(({ width }) => width)
  const same = results.filter(({ differing }) => differing === 0).map(({ width }) => width)
  if (differ.length === 0) return 'No box differs at any of these widths.'
  if (same.length === 0) return 'They differ at every one of these widths.'
  return `Boxes differ at ${listed(differ)}. At ${listed(same)} they are the same.`
}
