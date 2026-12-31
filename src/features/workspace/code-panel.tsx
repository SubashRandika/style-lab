'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs } from '@/components/ui/tabs'
import { isComplete, readValue, rulesFor } from '@/engines/css/source'
import { useBench, useExperiment, useSource } from './context'
import { CodeEditor } from './editor/code-editor'
import { Highlighted } from './highlighted'
import { COMPUTED, elementName } from './preview'

export function CodePanel() {
  return (
    <Tabs
      label="Code"
      tabs={[
        { id: 'css', title: 'CSS', content: <Source language="css" /> },
        { id: 'html', title: 'HTML', content: <Source language="html" /> },
        { id: 'computed', title: 'Computed', content: <Computed /> },
      ]}
    />
  )
}

const block = 'overflow-auto whitespace-pre font-mono'

function Source({ language }: { language: 'css' | 'html' }) {
  const { scene } = useBench()
  const source = useSource()[language]
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setStatus('Copied.')
    } catch {
      setStatus('The browser did not allow copying. Select the code and copy it yourself.')
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button onPress={() => setEditing(!editing)}>
          {editing ? 'Stop editing' : `Edit ${language.toUpperCase()}`}
        </Button>
        <Button onPress={copy}>Copy {language.toUpperCase()}</Button>
        <p role="status" className="text-fg-2">
          {status}
        </p>
      </div>
      {editing ? (
        <CodeEditor language={language} />
      ) : (
        <pre className={block}>
          {language === 'css' ? (
            <Marked css={source} />
          ) : (
            <Highlighted code={source} language="html" />
          )}
        </pre>
      )}
      {language === 'css' && (
        <details>
          <summary className="cursor-pointer text-fg-2 pointer-coarse:min-h-11">
            Styles of the page around it
          </summary>
          <pre className={`${block} mt-2`}>
            <Highlighted code={scene.base} language="css" />
          </pre>
        </details>
      )}
    </div>
  )
}

/** Marks the declaration the experiment is about, or in a component the rule that changes. */
function Marked({ css }: { css: string }) {
  const { properties, clicks } = useBench()
  const code = useRef<HTMLElement>(null)
  const target = useExperiment((state) => state.target)
  const { property } = properties[0]!
  const value = readValue(css, target, property, () => true)
  const rules = rulesFor(css, target)
  const [rule] = rules
  const found = clicks
    ? rule && { start: rule.start, end: rule.start + rule.selector.length }
    : rules
        .flatMap(({ declarations }) => declarations)
        .findLast((one) => one.property === property && one.value === value)

  // Scrolls only the box around the code: scrollIntoView would move the page as well.
  useEffect(() => {
    if (!clicks) return
    const mark = code.current?.querySelector('mark')
    const box = mark?.closest('[role=group]')
    if (!mark || !box) return
    const [at, view] = [mark.getBoundingClientRect(), box.getBoundingClientRect()]
    if (at.top < view.top || at.bottom > view.bottom) box.scrollBy(0, at.top - view.top)
  }, [clicks, target])

  return (
    <code ref={code}>
      <Highlighted code={css} language="css" marked={isComplete(css) ? found : undefined} />
    </code>
  )
}

export function Computed() {
  const measurement = useExperiment((state) => state.measurement)
  const selected = measurement?.selected
  const element = measurement?.elements.find(({ path }) => path === selected?.path)
  if (!selected || !element) return <p className="text-fg-2">There is no element to measure.</p>
  return (
    <>
      <p className="mb-3 text-fg-2">
        What the browser uses for <code className="font-mono text-fg">{elementName(element)}</code>.
        Click an element in the preview, or choose one above it, to see another.
      </p>
      <dl className="grid max-w-2xl grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-4 gap-y-1 font-mono">
        {COMPUTED.map((property) => (
          <div key={property} className="col-span-2 grid grid-cols-subgrid">
            <dt className="wrap-anywhere">{property}</dt>
            <dd className="wrap-anywhere text-measure">{selected.computed[property]}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
