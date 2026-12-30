'use client'

import { useMemo, useState } from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { Tabs } from '@/components/ui/tabs'
import { differingLines } from '@/engines/compare/lines'
import { BenchContext, useBench, useSource, type Side } from '@/features/workspace/context'
import { Computed } from '@/features/workspace/code-panel'
import { CodeEditor } from '@/features/workspace/editor/code-editor'
import { Highlighted, highlightedLines } from '@/features/workspace/highlighted'
import { isChanged } from '@/features/workspace/history-buttons'
import type { ExperimentStore } from '@/stores/experiment'

const block = 'overflow-auto font-mono'

export function ArenaCode() {
  const { side, stores } = useBench()
  const htmlA = useStore(stores.a, (state) => state.history.present.html)
  const htmlB = useStore(stores.b!, (state) => state.history.present.html)
  return (
    <Tabs
      label="Code"
      tabs={[
        { id: 'css', title: 'CSS', content: <Css /> },
        {
          id: 'html',
          title: 'HTML',
          content: (
            <>
              <p className="mb-3 text-fg-2">
                {htmlA === htmlB
                  ? 'The same for both sides. Only the CSS differs.'
                  : `The HTML of side ${side.toUpperCase()}. The other side has different HTML.`}
              </p>
              <Html />
            </>
          ),
        },
        { id: 'computed', title: 'Computed', content: <Computed /> },
      ]}
    />
  )
}

function Html() {
  const { html } = useSource()
  return (
    <pre className={`${block} whitespace-pre`}>
      <Highlighted code={html} language="html" />
    </pre>
  )
}

function Css() {
  const bench = useBench()
  const { stores, scene, arena } = bench
  const a = useStore(stores.a, (state) => state.history.present.css)
  const b = useStore(stores.b!, (state) => state.history.present.css)
  const lines = useMemo(() => differingLines(a, b), [a, b])
  // One at a time: the editor is large.
  const [editing, setEditing] = useState<Side>()
  const sides: { id: Side; store: ExperimentStore; css: string }[] = [
    { id: 'a', store: stores.a, css: a },
    { id: 'b', store: stores.b!, css: b },
  ]
  return (
    <div className="@container flex flex-col gap-4">
      <p className="text-fg-2">
        {a === b
          ? 'Both sides have the same CSS.'
          : 'Lines with a ≠ in front are only on that side.'}
      </p>
      <div className="grid gap-x-6 gap-y-6 @2xl:grid-cols-2">
        {sides.map(({ id, store, css }) => (
          <BenchContext key={id} value={{ ...bench, store }}>
            <OneSide
              name={`${id.toUpperCase()}: ${arena!.names[id]}`}
              short={id.toUpperCase()}
              css={css}
              marked={lines[id]}
              isEditing={editing === id}
              onEdit={() => setEditing(editing === id ? undefined : id)}
            />
          </BenchContext>
        ))}
      </div>
      <details>
        <summary className="cursor-pointer text-fg-2 pointer-coarse:min-h-11">
          Styles of the page around both
        </summary>
        <pre className={`${block} mt-2 whitespace-pre`}>
          <Highlighted code={scene.base} language="css" />
        </pre>
      </details>
    </div>
  )
}

type Props = {
  name: string
  short: string
  css: string
  marked: boolean[]
  isEditing: boolean
  onEdit: () => void
}

function OneSide({ name, short, css, marked, isEditing, onEdit }: Props) {
  const { store } = useBench()
  const changed = useStore(store, isChanged)
  const [status, setStatus] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(css)
      setStatus('Copied.')
    } catch {
      setStatus('The browser did not allow copying. Select the code and copy it yourself.')
    }
  }

  return (
    <section aria-label={`CSS of ${name}`} className="min-w-0">
      <h3 className="mb-2 font-medium">{name}</h3>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button onPress={onEdit}>{isEditing ? 'Stop editing' : `Edit ${short}`}</Button>
        <Button onPress={copy}>Copy {short}</Button>
        <Button onPress={() => store.getState().reset()} isDisabled={!changed}>
          Reset {short}
        </Button>
        <p role="status" className="text-fg-2">
          {status}
        </p>
      </div>
      {isEditing ? (
        <CodeEditor language="css" />
      ) : (
        <pre className={block}>
          {highlightedLines(css, 'css').map((line, index) => (
            <span
              key={index}
              className={`grid grid-cols-[1.5rem_minmax(0,1fr)] ${marked[index] ? 'bg-surface-2' : ''}`}
            >
              <span className="select-none text-fg-2">
                {marked[index] && (
                  <>
                    <span aria-hidden>≠</span>
                    <span className="sr-only">Differs: </span>
                  </>
                )}
              </span>
              <code className="whitespace-pre-wrap wrap-anywhere">
                {line.length > 0 ? line : ' '}
              </code>
            </span>
          ))}
        </pre>
      )}
    </section>
  )
}
