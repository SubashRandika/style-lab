'use client'

import { Check } from 'lucide-react'
import { pickedWith } from '@/engines/css/picking'
import { strengths } from '@/engines/css/strength'
import { usePreferences } from '@/stores/preferences'
import { useExperiment } from './context'
import { elementName } from './preview'
import { Section } from './section'
import { Value } from './xray-parts'

const PARTS = ['IDs', 'classes', 'elements']

/** Every element of the page, inside each other, and which of them the last selector picks. */
export function Picked() {
  // Of the same moment: the preview answers a little after each change.
  const css = useExperiment((state) => state.measured!.css)
  const { picked, elements } = useExperiment((state) => state.measurement!)
  const explorer = usePreferences((state) => state.mode === 'explorer')
  const chain = pickedWith(css)
  return (
    <Section title="What this selector picks">
      {chain && <p className="font-mono wrap-anywhere">{chain.join(' { ')}</p>}
      <ol className="my-2 rounded-control border border-line">
        {elements.map((element) => {
          const { path, text } = element
          const level = path.split('.').length
          const at = picked?.paths.indexOf(path) ?? -1
          return (
            <li
              key={path}
              style={{ paddingLeft: `${level * 0.75}rem` }}
              className="flex min-h-8 items-center gap-2 border-t border-line pr-2 first:border-t-0"
            >
              <span className="sr-only">Level {level}: </span>
              <code className="font-mono">{elementName(element)}</code>
              {text && <span className="min-w-0 truncate text-fg-2">{text}</span>}
              {at >= 0 && (
                <span className="ml-auto flex shrink-0 items-center gap-1 font-medium">
                  <Check size={16} aria-hidden />
                  Picked <Value>{at + 1}</Value>
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <p>The preview has the same numbers on the elements that are picked.</p>
      {chain && picked && !explorer && (
        <div className="mt-3">
          <h3 className="font-semibold">How strong it is</h3>
          <ul>
            {strengths(chain).map(({ selector, specificity }, index) => (
              <li key={index}>
                <code className="font-mono wrap-anywhere">{selector}</code>:{' '}
                {specificity.map((count, part) => `${PARTS[part]} ${count}`).join(', ')}
              </li>
            ))}
          </ul>
          <p className="text-fg-2">
            Worked out by StyleLab, not measured. Of two rules that set the same property, the
            stronger one wins. The first number counts before the second, and the second before the
            third.
          </p>
        </div>
      )}
    </Section>
  )
}
