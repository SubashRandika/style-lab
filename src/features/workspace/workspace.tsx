'use client'

import Link from 'next/link'
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SplitPanels } from '@/components/ui/split-panels'
import { beforeAndAfterPath } from '@/content/comparisons/path'
import type { ExperimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { lessonPath } from '@/content/lessons/path'
import { FactList, type FactRow } from '@/features/reference/fact-list'
import { Keeping } from '@/features/saved/keeping'
import { ModeSelect } from '@/features/shell/mode-select'
import { createExperiment, redoable, undoable, type ExperimentStore } from '@/stores/experiment'
import { setPanel, setXray, usePreferences } from '@/stores/preferences'
import { BenchContext, useBench, useExperiment, type Clicks, type Side, type View } from './context'
import { ControlGroup, PropertyControl } from './controls'
import type { LessonParts } from './lesson/teaching'
import { Preview } from './preview'
import { Section } from './section'

// None of these are on the first paint, so their code loads afterwards: the code panel when it is
// open, the outcome once the browser has measured the page, the layers with the X-Ray on, the typed
// value outside Explorer. Each has its own boundary, so that waiting for one never holds up the rest of the page.
const CodePanel = lazy(() => import('./code-panel').then((file) => ({ default: file.CodePanel })))
const Outcome = lazy(() => import('./outcome').then((file) => ({ default: file.Outcome })))
const Differences = lazy(() =>
  import('./differences').then((file) => ({ default: file.Differences })),
)
const Teaching = lazy(() =>
  import('./lesson/teaching').then((file) => ({ default: file.Teaching })),
)
const Task = lazy(() => import('./lesson/task').then((file) => ({ default: file.Task })))
const Predict = lazy(() => import('./lesson/predict').then((file) => ({ default: file.Predict })))
const Support = lazy(() => import('./lesson/support').then((file) => ({ default: file.Support })))
const XRay = lazy(() => import('./layers').then((file) => ({ default: file.XRay })))
const TypedValue = lazy(() =>
  import('./typed-value').then((file) => ({ default: file.TypedValue })),
)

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
  /** For a component: the controls change whatever is selected, starting with this element. */
  component?: { at?: string }
  /** Opens with the X-Ray on and this view, whatever was chosen elsewhere. */
  show?: View
  /** The property that the Cascade view starts with. */
  focus?: string
  /** In place of the controls for one property. */
  inspector?: ReactNode
  arena?: Arena
}

type Arena = {
  names: Record<Side, string>
  /** What side B starts with. Side A has the CSS of the experiment. */
  b: string
  /** The side that is the learner's own work. The other one is saved with it. */
  main: Side
  /** Where that work is opened again. */
  path: string
  /** Added to the bar below the previews. */
  bar: ReactNode
  /** In place of the code of one side. */
  code: ReactNode
}

/** Typing has its own undo in the browser. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.matches('textarea, [contenteditable], input:not([type=radio], [type=range], [type=color])')

/** Experiments that start with the X-Ray of a container. The others start with the layers of a box. */
const aboutItems = (property: string) =>
  /^(flex|grid|order$|justify-|align-|place-|(margin-left|min-width)$)|gap$/.test(property)

export function Workspace({ experiment, scene, properties, ...page }: WorkspaceProps) {
  const inspector = usePreferences((state) => state.inspector)
  const code = usePreferences((state) => state.code)
  const { component, arena } = page
  const [a] = useState(() => {
    const store = createExperiment({ html: scene.html, css: experiment.css }, scene.target)
    if (component?.at) store.getState().pick(component.at)
    return store
  })
  const [clicks, setClicks] = useState<Clicks | undefined>(component && 'select')
  const [b, setB] = useState<ExperimentStore | undefined>(() => {
    if (!arena) return
    const store = createExperiment({ html: scene.html, css: arena.b }, scene.target)
    if (component?.at) store.getState().pick(component.at)
    return store
  })
  const [side, setSide] = useState<Side>(arena?.main ?? 'a')
  const [both, setBoth] = useState(false)
  const [view, setView] = useState<View>(
    page.show ?? (aboutItems(experiment.property) ? 'items' : 'box'),
  )
  const [focus, setFocus] = useState(page.focus ?? experiment.property)
  const preferred = usePreferences((state) => state.xray)
  // A page that is about a view shows it without changing what somebody prefers on the others.
  const [own, setOwn] = useState(page.show && true)
  const xray = own ?? preferred
  // Counted, so that starting one again brings it back into view.
  const [lessonPair, setLessonPair] = useState(0)
  const [task, setTask] = useState(0)
  const store = side === 'b' && b ? b : a
  const names = arena?.names
  const bench = useMemo(
    () => ({
      experiment,
      scene,
      properties,
      store,
      stores: { a, b },
      side,
      setSide,
      writes: both && b ? [a, b] : [store],
      steps: names && b ? [a, b] : [store],
      arena: names && { names, both, setBoth },
      xray,
      setXray: page.show ? setOwn : setXray,
      view,
      setView,
      focus,
      setFocus,
      clicks,
      setClicks,
      compare: {
        start(css?: { a: string; b: string }) {
          if (css) a.getState().edit({ css: css.a })
          const { present } = a.getState().history
          const { target, wanted, selected } = a.getState()
          const next = createExperiment({ ...present, css: css?.b ?? present.css }, target)
          next.setState({ wanted, selected })
          setB(next)
          // The first change someone makes should show a difference to their own work.
          setSide(css ? 'a' : 'b')
          setLessonPair((count) => (css ? count + 1 : 0))
        },
        stop() {
          setB(undefined)
          setSide('a')
        },
      },
      practice: {
        start(css: string) {
          store.getState().edit({ css })
          setTask((count) => count + 1)
        },
        stop: () => setTask(0),
      },
    }),
    [
      experiment,
      scene,
      properties,
      store,
      a,
      b,
      side,
      both,
      names,
      xray,
      page.show,
      view,
      focus,
      clicks,
    ],
  )

  // Not in the lesson text, which loads later: someone may leave before that.
  const lesson = page.teaching?.lesson
  useEffect(() => {
    if (lesson) usePreferences.setState({ lastLesson: lessonPath(lesson) })
  }, [lesson])

  // The panels have their saved sizes one frame after this runs, so they can be shown.
  useEffect(() => {
    const frame = requestAnimationFrame(() => delete document.documentElement.dataset.restoring)
    return () => cancelAnimationFrame(frame)
  }, [])

  const { steps } = bench
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || isTyping(event.target)) return
      const key = event.key.toLowerCase()
      const redo = key === 'y' || (key === 'z' && event.shiftKey)
      if (!redo && key !== 'z') return
      event.preventDefault()
      for (const one of redo ? redoable(steps) : undoable(steps))
        one.getState()[redo ? 'redo' : 'undo']()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [steps])

  return (
    <BenchContext value={bench}>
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
              side={<Suspense>{code.open && (arena?.code ?? <CodePanel key={side} />)}</Suspense>}
            />
          }
          side={
            <>
              {component && <SelectionInAddress />}
              {page.inspector ? (
                <>
                  <Suspense>{b && !arena && <Differences arrive={false} />}</Suspense>
                  {page.inspector}
                </>
              ) : (
                <Inspector {...page} lessonPair={lessonPair} task={task} />
              )}
            </>
          }
        />
      </div>
    </BenchContext>
  )
}

/** So that a link, the Back button and a reload bring back the same element. */
function SelectionInAddress() {
  const selected = useExperiment((state) => state.selected)
  useEffect(() => {
    if (selected === null) return
    const params = new URLSearchParams(location.search)
    params.set('at', selected)
    history.replaceState(null, '', `?${params}`)
  }, [selected])
  return null
}

type PageProps = Omit<WorkspaceProps, keyof ExperimentData>

function Stage({
  title,
  code,
  summary,
  more,
  savedId,
  component,
  inspector,
  arena,
  teaching,
}: PageProps) {
  const { stores, experiment, scene } = useBench()
  const selected = useExperiment((state) => state.selected)
  // From the Property Lab back to the component, to the same element.
  const back = component && !inspector && selected !== null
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
          <Keeping
            store={(arena && stores[arena.main]) ?? stores.a}
            other={arena && stores[arena.main === 'a' ? 'b' : 'a']}
            path={arena?.path ?? experimentPath(experiment.id)}
            experiment={experiment.id}
            savedId={savedId}
            name={component && scene.title}
          />
          <Link
            href={back ? `${more.path}&at=${selected}` : more.path}
            className="text-accent underline underline-offset-4"
          >
            {more.label}
          </Link>
          {!arena && !teaching && (
            <Link
              href={beforeAndAfterPath(experiment.id, savedId)}
              prefetch={false}
              className="text-accent underline underline-offset-4"
            >
              Compare with the original
            </Link>
          )}
          <div className="lg:hidden">
            <ModeSelect />
          </div>
        </div>
      </div>
      <Preview bar={arena?.bar} />
    </div>
  )
}

function Inspector({
  facts,
  teaching,
  lessonPair,
  task,
}: PageProps & { lessonPair: number; task: number }) {
  const { experiment, properties, stores, xray } = useBench()
  const mode = usePreferences((state) => state.mode)
  const predict = usePreferences((state) => state.predict)
  const measured = useExperiment((state) => state.measurement !== undefined)
  const explorer = mode === 'explorer'
  const [first, ...others] = properties
  const main = first!
  // A task can need any of these controls, so Explorer shows them while one is running.
  const together =
    explorer && task === 0
      ? others.filter(({ property }) => experiment.basics?.includes(property))
      : others
  const question = teaching?.lesson.predict
  return (
    <>
      <Suspense>{teaching?.support && <Support text={teaching.support} />}</Suspense>
      <Suspense>
        {task > 0 && teaching?.lesson.practice && <Task key={task} {...teaching.lesson.practice} />}
      </Suspense>
      <Suspense>{predict && question && task === 0 && <Predict {...question} />}</Suspense>
      <Suspense>{stores.b && <Differences key={lessonPair} arrive={lessonPair > 0} />}</Suspense>
      <Section
        title={
          explorer && main.control.type === 'choice'
            ? 'Values to learn first'
            : 'layouts' in main.control
              ? 'Layouts to try'
              : 'Value'
        }
      >
        <ControlGroup>
          <PropertyControl info={main} main />
        </ControlGroup>
      </Section>
      <Suspense>{measured && <Outcome />}</Suspense>
      <Suspense>{measured && xray && <XRay />}</Suspense>
      {together.length > 0 && (
        <Section title="Change it together with">
          <ControlGroup>
            <div className="flex flex-col gap-5">
              {together.map((info) => (
                <PropertyControl key={info.property} info={info} />
              ))}
            </div>
          </ControlGroup>
        </Section>
      )}
      {(!explorer || task > 0) && (
        <Section title="Type any value">
          <ControlGroup>
            <Suspense>
              <TypedValue />
            </Suspense>
          </ControlGroup>
        </Section>
      )}
      <Suspense>{teaching && <Teaching {...teaching} />}</Suspense>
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
