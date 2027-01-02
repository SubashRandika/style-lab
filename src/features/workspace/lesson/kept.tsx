'use client'

import { compareKept, type Line, type Reading, type Reason } from '@/engines/css/kept'
import { isComplete } from '@/engines/css/source'
import { useExperiment } from '../context'
import { Section } from '../section'
import { Value } from '../xray-parts'

const WHY: Record<Reason, string> = {
  property: 'Skipped. This browser has no property with that name.',
  value: 'Skipped. This property does not take that value.',
  semicolon: 'Skipped. A semicolon is probably missing here.',
  unread: 'Skipped. This is not a property with a value.',
  replaced: 'Not used. Another line in this rule sets the same property.',
}

/** What was written beside what the browser has in its own style sheet, line by line. */
export function Kept() {
  // Of the same moment: the preview answers a little after each change.
  const css = useExperiment((state) => state.measured!.css)
  const kept = useExperiment((state) => state.measurement!.kept)
  const readings = kept && compareKept(css, kept)
  return (
    <Section title="What the browser kept">
      {readings ? (
        <div className="flex flex-col gap-4">
          {readings.map((one, index) => (
            <Rule key={index} {...one} />
          ))}
        </div>
      ) : (
        <p>
          {isComplete(css)
            ? 'The rules in the code and those in the browser do not match one to one, so they are not compared here.'
            : 'A bracket, quote or comment is not closed, so nobody can say where each line ends. Close it to see the lines again.'}
        </p>
      )}
    </Section>
  )
}

const Rule = ({ selector, lines }: Reading) =>
  lines ? (
    <table className="w-full table-fixed text-left">
      <caption className="text-left font-mono wrap-anywhere">{selector}</caption>
      <thead className="text-fg-2">
        <tr>
          <th scope="col" className="font-normal">
            You wrote
          </th>
          <th scope="col" className="pl-3 font-normal">
            The browser kept
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={index} className="border-t border-line align-top">
            <th scope="row" className="py-1.5 font-mono font-normal wrap-anywhere">
              {line.text}
            </th>
            <td className="py-1.5 pl-3 wrap-anywhere">
              <Result {...line} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <div>
      <p className="font-mono wrap-anywhere">{selector}</p>
      <p>Skipped, with everything in it. The browser does not understand this selector.</p>
    </div>
  )

const Result = ({ kept, why }: Line) =>
  why ? WHY[why] : kept ? <Value>{kept}</Value> : 'Kept, but only as its separate parts.'
