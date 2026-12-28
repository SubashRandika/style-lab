import type { ReactNode } from 'react'
import type { Way } from '@/engines/preview/messages'
import { useExperiment } from './context'
import { elementName } from './preview'

export const WAYS: Record<Way, string> = {
  right: 'left to right',
  left: 'right to left',
  down: 'top to bottom',
  up: 'bottom to top',
}
export const FREE = 'radial-gradient(currentColor 1px, transparent 1.4px) 0 0 / 4px 4px'
export const GAP = 'repeating-linear-gradient(currentColor 0 1px, transparent 1px 3px)'

/** In place of a pattern, for lines that are explained and not measured. */
export const DASHED = 'dashed'
/** A sample of a pattern in the preview, so that nobody has to tell the parts apart by colour. */
export const Swatch = ({ color, pattern }: { color: string; pattern?: string }) => (
  <span
    aria-hidden
    className={`mr-2 inline-block size-3 shrink-0 border border-current ${pattern === DASHED ? 'border-dashed' : ''} align-[-1px] ${color}`}
    style={{ background: pattern === DASHED ? undefined : pattern }}
  />
)

export const Value = ({ children }: { children: string | number }) => (
  <span className="font-mono text-measure">{children}</span>
)

/** The selected container, and a short name for any of its items. */
export function useNames() {
  const container = useExperiment((state) => state.measurement?.container)
  const elements = useExperiment((state) => state.measurement?.elements)
  const find = (path: string | null | undefined) => elements?.find((one) => one.path === path)
  const nameOf = (path: string) => {
    const element = find(path)
    return element ? element.text || elementName(element) : 'the page'
  }
  const element = find(container)
  const name = (
    <code className="font-mono text-fg">{element ? elementName(element) : 'the page'}</code>
  )
  return { name, nameOf }
}

export function Table({
  caption,
  columns,
  rows,
}: {
  caption: string
  columns: string[]
  rows: Row[]
}) {
  return (
    <table className="mt-3 w-full text-right">
      <caption className="text-left font-medium">{caption}</caption>
      <thead className="text-fg-2">
        <tr>
          {columns.map((name, index) => (
            <th
              key={name}
              scope="col"
              className={`font-normal ${index === 0 ? 'text-left' : 'pl-2'}`}
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, name, note, values }) => (
          <tr key={key} className="border-t border-line align-top">
            <th scope="row" className="py-1.5 text-left font-normal">
              {name}
              {note && <span className="block text-fg-2">{note}</span>}
            </th>
            {values.map((value, index) => (
              <td key={index} className="py-1.5 pl-2">
                <Value>{value}</Value>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
type Row = { key: string; name: ReactNode; note?: string; values: (string | number)[] }
