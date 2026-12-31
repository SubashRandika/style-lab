'use client'

import { Check, Minus } from 'lucide-react'
import type { Responsive } from '@/engines/preview/messages'
import { usePreferences } from '@/stores/preferences'
import { useBench } from '../context'
import { Value } from '../xray-parts'
import { Code, Origin, Pick, px, sizeOf, useSeen, ViewSection } from './shared'

export function ResponsiveView() {
  const seen = useSeen('responsive')
  return (
    <ViewSection view="responsive" title="Responsive">
      {seen && <Found {...seen} />}
    </ViewSection>
  )
}

function Found({ width, height, breakpoints, conditions, containers }: Responsive) {
  const mode = usePreferences((state) => state.mode)
  const { stage } = useBench()
  const next = breakpoints.find((one) => one > width)
  const before = breakpoints.findLast((one) => one <= width)
  return (
    <>
      <Origin measured />
      <p>
        The page is <Value>{sizeOf({ width, height })}</Value>.
      </p>
      {conditions.length === 0 ? (
        <p>This code has no media or container queries, so nothing changes at a certain width.</p>
      ) : (
        <>
          <h4 className="mt-4 font-medium">Conditions</h4>
          <ul>
            {conditions.map(({ text, on, rules, kind }, index) => (
              <li key={index} className="flex items-start gap-2 border-t border-line py-1.5">
                {on ? (
                  <Check size={16} aria-hidden className="mt-1 shrink-0 text-success" />
                ) : (
                  <Minus size={16} aria-hidden className="mt-1 shrink-0 text-fg-2" />
                )}
                <span>
                  <Code>{text}</Code>
                  <span className="block text-fg-2">
                    {on ? 'Applies' : 'Does not apply'}
                    {kind === 'container' && ' to the selected element'}
                    {mode !== 'explorer' && `, ${rules} ${rules === 1 ? 'rule' : 'rules'}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {containers.length > 0 && (
        <>
          <h4 className="mt-4 font-medium">Containers</h4>
          <ul>
            {containers.map(({ path, name, type, nearest, ...size }) => (
              <li key={path} className="border-t border-line py-1.5">
                <Pick path={path} />{' '}
                <Value>{type === 'size' ? sizeOf(size) : `${px(size.width)} wide`}</Value>
                <span className="block text-fg-2">
                  {nearest && 'The closest one around the selected element. '}
                  {mode !== 'explorer' && (
                    <>
                      <Code>{type}</Code>
                      {name && name !== 'none' && (
                        <>
                          , called <Code>{name}</Code>
                        </>
                      )}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {(before !== undefined || next !== undefined) && (
        <>
          <Origin measured={false} />
          <p>
            Widths in the code where a media query changes:{' '}
            {breakpoints.map((one) => px(one)).join(', ')}.{' '}
            {next !== undefined && `The next one is ${px(next - width)} wider than this page.`}
          </p>
          <p className="mt-2 text-fg-2">
            {stage
              ? 'Change the page width below the preview to try them.'
              : 'Turn on “Set width” above the preview to try them.'}
          </p>
        </>
      )}
    </>
  )
}
