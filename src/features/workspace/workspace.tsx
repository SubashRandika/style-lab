'use client'

import Link from 'next/link'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { SplitPanels } from '@/components/ui/split-panels'
import type { ExperimentData } from '@/content/experiments/data'
import { lessonPath, type Lesson } from '@/content/lessons'
import { FactList, type FactRow } from '@/features/reference/fact-list'
import { Keeping } from '@/features/saved/keeping'
import { ModeSelect } from '@/features/shell/mode-select'
import { createExperiment } from '@/stores/experiment'
import { setPanel, usePreferences } from '@/stores/preferences'
import { BenchContext, useBench, useExperiment } from './context'
import { ControlGroup, PropertyControl } from './controls'
import { Preview } from './preview'
import { Section } from './section'

// None of these are on the first paint, so their code loads afterwards: the code panel when it is
// open, the outcome once the browser has measured the page, the layers with the X-Ray on, the typed
// value outside Explorer. Each has its own boundary, so that waiting for one never holds up the rest of the page.
const CodePanel = lazy(() => import('./code-panel').then((file) => ({ default: file.CodePanel })))
const Outcome = lazy(() => import('./outcome').then((file) => ({ default: file.Outcome })))
const Layers = lazy(() => import('./layers').then((file) => ({ default: file.Layers })))
const TypedValue = lazy(() =>
  import('./typed-value').then((file) => ({ default: file.TypedValue })),
)

type LessonParts = { lesson: Lesson; related: { name: string; path: string; note: string }[] }
export type WorkspaceProps = ExperimentData & {
  title: string
  /** True when the title is CSS code. */
  code: boolean
  summary: string
  /** Where to go from here: from a lesson to the lab, and back. */
  more: { label: string; path: string }
  facts: FactRow[]
  /** Only in a lesson. The lab has the same workspace without it. */
  teaching?: LessonParts
  /** A named copy to open instead of the work in progress. */
  savedId?: string
}

/** Typing has its own undo in the browser. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.matches('textarea, [contenteditable], input:not([type=radio], [type=range], [type=color])')

export function Workspace({ experiment, scene, properties, ...page }: WorkspaceProps) {
  const inspector = usePreferences((state) => state.inspector)
  const code = usePreferences((state) => state.code)
  const [store] = useState(() =>
    createExperiment({ html: scene.html, css: experiment.css }, scene.target),
  )

  // The panels have their saved sizes one frame after this runs, so they can be shown.
  useEffect(() => {
    const frame = requestAnimationFrame(() => delete document.documentElement.dataset.restoring)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || isTyping(event.target)) return
      const key = event.key.toLowerCase()
      const redo = key === 'y' || (key === 'z' && event.shiftKey)
      if (!redo && key !== 'z') return
      event.preventDefault()
      store.getState()[redo ? 'redo' : 'undo']()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [store])

  return (
    <BenchContext value={{ experiment, scene, properties, store }}>
      <div className="md:h-[calc(100dvh-3.5rem)] restoring:invisible">
        <SplitPanels
          title="Inspector"
          position="right"
          {...inspector}
          onOpenChange={(open) => setPanel('inspector', { open })}
          onSizeChange={(size) => setPanel('inspector', { size })}
          main={
            <SplitPanels
              title="Code"
              position="bottom"
              {...code}
              onOpenChange={(open) => setPanel('code', { open })}
              onSizeChange={(size) => setPanel('code', { size })}
              main={<Stage {...page} />}
              side={<Suspense>{code.open && <CodePanel />}</Suspense>}
            />
          }
          side={<Inspector {...page} />}
        />
      </div>
    </BenchContext>
  )
}

type PageProps = Omit<WorkspaceProps, keyof ExperimentData>

function Stage({ title, code, summary, more, savedId }: PageProps) {
  const { store, experiment } = useBench()
  return (
    <div
      role="group"
      aria-label={title}
      tabIndex={0}
      className="flex h-full flex-col overflow-auto -outline-offset-2 max-md:contents"
    >
      <div className="px-4 py-5 sm:px-6">
        <h1 className={`mb-1 text-title ${code ? 'font-mono font-medium' : 'font-semibold'}`}>
          {title}
        </h1>
        <p className="max-w-[62ch] text-lesson text-fg-2">{summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Keeping store={store} property={experiment.property} savedId={savedId} />
          <Link href={more.path} className="text-accent underline underline-offset-4">
            {more.label}
          </Link>
          <div className="lg:hidden">
            <ModeSelect />
          </div>
        </div>
      </div>
      <Preview />
    </div>
  )
}

function Inspector({ facts, teaching }: PageProps) {
  const { properties } = useBench()
  const mode = usePreferences((state) => state.mode)
  const xray = usePreferences((state) => state.xray)
  const measured = useExperiment((state) => state.measurement !== undefined)
  const explorer = mode === 'explorer'
  const [first, ...others] = properties
  const main = first!
  return (
    <>
      <Section
        title={explorer && main.control.type === 'choice' ? 'Values to learn first' : 'Value'}
      >
        <ControlGroup>
          <PropertyControl info={main} main />
        </ControlGroup>
      </Section>
      <Suspense>{measured && <Outcome />}</Suspense>
      <Suspense>{measured && xray && <Layers />}</Suspense>
      {!explorer && (
        <>
          <Section title="Change it together with">
            <ControlGroup>
              <div className="flex flex-col gap-5">
                {others.map((info) => (
                  <PropertyControl key={info.property} info={info} />
                ))}
              </div>
            </ControlGroup>
          </Section>
          <Section title="Type any value">
            <ControlGroup>
              <Suspense>
                <TypedValue />
              </Suspense>
            </ControlGroup>
          </Section>
        </>
      )}
      {teaching && <Teaching {...teaching} explorer={explorer} />}
      {main.requires.length > 0 && (
        <Section title="What it depends on">
          <ul className="flex flex-col gap-2 text-fg-2">
            {main.requires.map((rule) => (
              <li key={rule.id}>{rule.explain}</li>
            ))}
          </ul>
        </Section>
      )}
      {mode === 'engineer' && (
        <Section title="Specification facts">
          <FactList rows={facts} />
        </Section>
      )}
    </>
  )
}

function Teaching({ lesson, related, explorer }: LessonParts & { explorer: boolean }): ReactNode {
  useEffect(() => {
    usePreferences.setState({ lastLesson: lessonPath(lesson) })
  }, [lesson])
  return (
    <>
      <Section title="Why it works this way">
        <p className="text-fg-2">{lesson.why}</p>
      </Section>
      {!explorer && (
        <Section title="Works together with">
          <ul className="flex flex-col gap-2">
            {related.map(({ name, path, note }) => (
              <li key={path}>
                <Link href={path} className="font-mono text-accent underline underline-offset-4">
                  {name}
                </Link>
                <p className="text-fg-2">{note}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="Common mistake">
        <p className="text-fg-2">{lesson.mistake}</p>
      </Section>
    </>
  )
}
