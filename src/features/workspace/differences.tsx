'use client'

import { useStore } from 'zustand'
import type { Measured, Measurement } from '@/engines/preview/messages'
import { useBench } from './context'
import { COMPUTED, HIDDEN } from './preview'
import { Section } from './section'

const size = ({ width, height }: { width: number; height: number }) =>
  `${Math.round(width * 10) / 10} × ${Math.round(height * 10) / 10}px`
const text = (box: Measured, property: string) => box.computed[property] ?? ''

export type Row = [name: string, a: string, b: string]
const STYLES = [...COMPUTED, ...HIDDEN]

/** What is not the same about the target. */
export function differencesOf(a: Measurement, b: Measurement): Row[] {
  if (!a.target || !b.target) return []
  const after = ({ target, next }: Measurement) =>
    next ? `${Math.round((next.y - target!.rect.y) * 10) / 10}px` : ''
  const rows: Row[] = [
    ['Size on screen', size(a.target.rect), size(b.target.rect)],
    ['Content', size(a.target.content), size(b.target.content)],
    // From the top of the box, so that it stays comparable when the box itself moves.
    ['Next element starts after', after(a), after(b)],
    ...STYLES.map((name): Row => [name, text(a.target!, name), text(b.target!, name)]),
  ]
  return rows.filter(([, one, other]) => one !== other)
}

/** What the browser reports differently for the same element in the two previews. */
export function Differences({ arrive }: { arrive: boolean }) {
  const { stores } = useBench()
  const a = useStore(stores.a, (state) => state.measurement)
  const b = useStore(stores.b ?? stores.a, (state) => state.measurement)
  if (!a?.target || !b?.target) return null
  const rows = differencesOf(a, b)
  return (
    <Section title="What differs" arrive={arrive}>
      {a.width !== b.width && (
        <p className="mb-2">
          The two pages are not equally wide, so this is not a fair comparison yet.
        </p>
      )}
      {rows.length === 0 ? (
        <p>Nothing. The browser measures the same for A and B.</p>
      ) : (
        <Rows rows={rows} />
      )}
    </Section>
  )
}

export function Rows({ rows }: { rows: Row[] }) {
  return (
    <table className="w-full table-fixed text-left align-top">
      <thead className="text-fg-2">
        <tr>
          <td />
          <th scope="col" className="font-medium">
            A
          </th>
          <th scope="col" className="font-medium">
            B
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, one, other]) => (
          <tr key={name} className="border-t border-line align-top">
            <th
              scope="row"
              className={`py-1.5 pr-2 font-normal wrap-anywhere ${STYLES.includes(name) ? 'font-mono' : ''}`}
            >
              {name}
            </th>
            <td className="py-1.5 pr-2 font-mono wrap-anywhere text-measure">{one}</td>
            <td className="py-1.5 font-mono wrap-anywhere text-measure">{other}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
