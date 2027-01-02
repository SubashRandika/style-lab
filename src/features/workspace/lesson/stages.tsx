'use client'

import type { ReactNode } from 'react'
import { readValue } from '@/engines/css/source'
import { useBench, useExperiment } from '../context'
import { Section } from '../section'
import { Value } from '../xray-parts'

/** The main property on its way from the code to the screen. Only what the browser says is a value. */
export function Stages() {
  const { property } = useBench().experiment
  const target = useExperiment((state) => state.target)
  // Of the same moment: the preview answers a little after each change.
  const css = useExperiment((state) => state.measured!.css)
  const measurement = useExperiment((state) => state.measurement!)
  const written = readValue(css, target, property)
  const typed = measurement.typed?.find(([name]) => name === property)?.[1]
  const used = measurement.target?.computed[property] ?? ''
  const rows: [name: string, value: ReactNode][] = [
    [
      'Specified',
      written ? <code className="font-mono">{written}</code> : 'Nothing in this rule sets it.',
    ],
    ['Computed', typed ? <Value>{typed}</Value> : 'This browser does not tell it to a page.'],
    [
      'Used',
      /^[\d.]+px$/.test(used) ? (
        <Value>{used}</Value>
      ) : (
        `There is none: ${property} does nothing on this element.`
      ),
    ],
    [
      'Actual',
      'Explained, not measured. The browser may round once more, and tells no page the result.',
    ],
  ]
  return (
    <Section title="From the code to the screen">
      <table className="w-full table-fixed text-left">
        <caption className="text-left font-mono">{property}</caption>
        <thead className="text-fg-2">
          <tr>
            <th scope="col" className="font-normal">
              Stage
            </th>
            <th scope="col" className="pl-3 font-normal">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name} className="border-t border-line align-top">
              <th scope="row" className="py-1.5 font-medium">
                {name}
              </th>
              <td className="py-1.5 pl-3 wrap-anywhere">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3">
        Specified is what the code asks for. Computed is what the browser works out without the
        layout. Used is the size after the layout. Actual is what the dots of the screen can show.
      </p>
    </Section>
  )
}
