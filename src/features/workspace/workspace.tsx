'use client'

import { useEffect, type ReactNode } from 'react'
import { SplitPanels } from '@/components/ui/split-panels'
import { Tabs } from '@/components/ui/tabs'
import { lessonPath, type Lesson } from '@/content/lessons'
import { ModeSelect } from '@/features/shell/mode-select'
import { setPanel, usePreferences } from '@/stores/preferences'

export function Workspace({ lesson }: { lesson: Lesson }) {
  const inspector = usePreferences((state) => state.inspector)
  const code = usePreferences((state) => state.code)

  useEffect(() => {
    usePreferences.setState({ lastLesson: lessonPath(lesson) })
  }, [lesson])

  // The panels have their saved sizes one frame after this runs, so they can be shown.
  useEffect(() => {
    const frame = requestAnimationFrame(() => delete document.documentElement.dataset.restoring)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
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
            main={<Stage lesson={lesson} />}
            side={<Code lesson={lesson} />}
          />
        }
        side={<Inspector lesson={lesson} />}
      />
    </div>
  )
}

function Stage({ lesson }: { lesson: Lesson }) {
  return (
    <div
      role="group"
      aria-label="Lesson"
      tabIndex={0}
      className="flex h-full flex-col overflow-auto -outline-offset-2"
    >
      <div className="px-4 py-5 sm:px-6">
        <h1
          className={`mb-1 text-title ${lesson.code ? 'font-mono font-medium' : 'font-semibold'}`}
        >
          {lesson.title}
        </h1>
        <p className="max-w-[62ch] text-lesson text-fg-2">{lesson.summary}</p>
        <div className="mt-4 lg:hidden">
          <ModeSelect />
        </div>
      </div>
      <div className="grid min-h-48 flex-1 place-items-center border-t border-line bg-bench p-6 text-center">
        <div className="max-w-[44ch]">
          <p className="font-medium">The live preview is not built yet</p>
          <p className="text-fg-2">
            It is planned. Until then you can read the lesson and see its code.
          </p>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line px-4 py-4 first:border-t-0 first:pt-1">
      <h3 className="mb-2 font-medium">{title}</h3>
      {children}
    </section>
  )
}

/** Three real flex items, arranged by the value beside them. */
function Glyph({ value }: { value: string }) {
  return (
    <span
      aria-hidden
      style={{ justifyContent: value }}
      className="flex h-4 w-20 shrink-0 gap-0.5 rounded-control border border-control p-0.5"
    >
      {[1, 2, 3].map((item) => (
        <span key={item} className="w-2.5 bg-control" />
      ))}
    </span>
  )
}

function Inspector({ lesson }: { lesson: Lesson }) {
  const mode = usePreferences((state) => state.mode)
  const explorer = mode === 'explorer'
  const values = explorer ? lesson.values.filter(({ recommended }) => recommended) : lesson.values
  return (
    <>
      <Section title={explorer ? 'Values to learn first' : 'Values'}>
        <ul className="flex flex-col gap-3">
          {values.map(({ value, note }) => (
            <li key={value}>
              <div className="flex items-center justify-between gap-3">
                <code className="font-mono">{value}</code>
                <Glyph value={value} />
              </div>
              <p className="text-fg-2">{note}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Why it works this way">
        <p className="text-fg-2">{lesson.why}</p>
      </Section>
      {!explorer && (
        <Section title="Works together with">
          <Terms items={lesson.worksWith.map(({ name, note }) => [name, note])} code />
        </Section>
      )}
      <Section title="Common mistake">
        <p className="text-fg-2">{lesson.mistake}</p>
      </Section>
      {mode === 'engineer' && (
        <Section title="Specification facts">
          <Terms items={lesson.facts.map(({ name, value }) => [name, value])} />
        </Section>
      )}
    </>
  )
}

function Terms({ items, code }: { items: [string, string][]; code?: boolean }) {
  return (
    <dl className="flex flex-col gap-2">
      {items.map(([name, text]) => (
        <div key={name}>
          <dt className={code ? 'font-mono' : ''}>{name}</dt>
          <dd className="wrap-anywhere text-fg-2">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

function Code({ lesson }: { lesson: Lesson }) {
  const block = (source: string) => <pre className="overflow-auto font-mono">{source}</pre>
  return (
    <Tabs
      label="Code"
      tabs={[
        { id: 'css', title: 'CSS', content: block(lesson.css) },
        { id: 'html', title: 'HTML', content: block(lesson.html) },
      ]}
    />
  )
}
