'use client'

import Link from 'next/link'
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { beforeAndAfterPath } from '@/content/comparisons/path'
import type { ExperimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { lessonPath } from '@/content/lessons/path'
import { FactList, type FactRow } from '@/features/reference/fact-list'
import { Keeping } from '@/features/saved/keeping'
import { ModeSelect } from '@/features/shell/mode-select'
import { OpenCurriculum } from '@/features/shell/open-curriculum'
import { createExperiment, redoable, undoable, type ExperimentStore } from '@/stores/experiment'
import { setXray, usePreferences } from '@/stores/preferences'
import {
  BenchContext,
  useBench,
  useExperiment,
  type Clicks,
  type Side,
  type Stage,
  type View,
} from './context'
import { WorkspaceFrame } from './frame'
import type { LessonParts } from './lesson/parts'
import { Preview } from './preview'
import { Readout } from './readout'
import { Section } from './section'

// None of these are on the first paint, so their code loads afterwards: the code panel when it is
// open, the layers with the X-Ray on. Each has its own boundary, so that waiting for one never holds up the rest of the page.
const CodePanel = lazy(() => import('./code-panel').then((file) => ({ default: file.CodePanel })))
const LessonSteps = lazy(() =>
  import('./lesson/lesson-steps').then((file) => ({ default: file.LessonSteps })),
)
const XRay = lazy(() => import('./layers').then((file) => ({ default: file.XRay })))
const Picked = lazy(() => import('./picked').then((file) => ({ default: file.Picked })))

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
  /** Only in the Responsive Universe and the Motion Studio. */
  stage?: Stage
  /**
   * Added to the bar above the preview, and below it. The Arena has its own. Each page brings what it
   * needs there, so that no other page loads the controls of a lesson.
   */
  bar?: ReactNode
  dock?: ReactNode
}

type Arena = {
  names: Record<Side, string>
  /** What side B starts with. Side A has the CSS of the experiment. */
  b: string
  /** The side that is the learner's own work. The other one is saved with it. */
  main: Side
  /** Where that work is opened again. */
  path: string
  /** Added to the bar above the previews. */
  bar: ReactNode
  /** What is worth changing, below the previews. */
  dock?: ReactNode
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
  const { component, arena } = page
  const [a] = useState(() => {
    const store = createExperiment({ html: scene.html, css: experiment.css }, scene.target)
    if (component?.at) store.setState({ selected: component.at })
    return store
  })
  const [clicks, setClicks] = useState<Clicks | undefined>(component && 'select')
  const [b, setB] = useState<ExperimentStore | undefined>(() => {
    if (!arena) return
    const store = createExperiment({ html: scene.html, css: arena.b }, scene.target)
    if (component?.at) store.setState({ selected: component.at })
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
  // The Motion Studio starts without it, because a drawing would cover what moves.
  const moves = page.stage?.motion !== undefined
  const [own, setOwn] = useState(moves ? false : page.show && true)
  const xray = own ?? preferred
  // Counted, so that starting one again brings it back into view.
  const [lessonPair, setLessonPair] = useState(0)
  const [task, setTask] = useState(0)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const store = side === 'b' && b ? b : a
  const language = experiment.selectors ? 'matches' : page.teaching?.lesson.language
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
      stage: page.stage,
      language,
      xray,
      setXray: page.show || moves ? setOwn : setXray,
      view,
      setView,
      focus,
      setFocus,
      clicks,
      setClicks,
      slot,
      setSlot,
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
        task,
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
      page.stage,
      language,
      moves,
      task,
      view,
      focus,
      clicks,
      slot,
    ],
  )

  // Not in the lesson text, which loads later: someone may leave before that.
  const lesson = page.teaching?.lesson
  useEffect(() => {
    if (lesson) usePreferences.setState({ lastLesson: lessonPath(lesson) })
  }, [lesson])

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

  const dock = arena?.dock ?? page.dock
  return (
    <BenchContext value={bench}>
      {component && <SelectionInAddress />}
      <WorkspaceFrame
        panelTitle={page.teaching ? 'Lesson' : 'Inspector'}
        title={<Title {...page} />}
        stage={<Preview bar={arena?.bar ?? page.bar} hasDock={Boolean(dock)} />}
        readout={<Readout lessonPair={lessonPair} />}
        panel={page.inspector ?? <Inspector {...page} task={task} />}
        dock={dock}
        code={<Suspense>{arena?.code ?? <CodePanel key={side} />}</Suspense>}
      />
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

function Title({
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
    // On a wide screen the actions share the first line, or the preview would have to be smaller.
    <header className="flex flex-col gap-y-1 wide:grid wide:grid-cols-[auto_1fr] wide:gap-x-6">
      {/* On a phone these fit on one line in the font that shows first as well. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 wide:gap-x-6">
        {teaching && (
          <OpenCurriculum>
            {teaching.place.module}, lesson {teaching.place.at} of {teaching.place.of}
          </OpenCurriculum>
        )}
        <Link
          href={back ? `${more.path}&at=${selected}` : more.path}
          className="underline underline-offset-4"
        >
          {more.label}
        </Link>
      </div>
      <h1 className={`col-span-2 text-title font-bold ${code ? 'font-mono' : ''}`}>{title}</h1>
      {/* The first thing to go when there is little room for the preview. */}
      <p className="col-span-2 max-wide:max-w-text max-wide:text-lesson wide:group-data-code/work:hidden wide:[@media(height<50rem)]:hidden">
        {summary}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 wide:col-start-2 wide:row-start-1 wide:justify-end">
        <Keeping
          store={(arena && stores[arena.main]) ?? stores.a}
          other={arena && stores[arena.main === 'a' ? 'b' : 'a']}
          path={arena?.path ?? experimentPath(experiment.id)}
          experiment={experiment.id}
          savedId={savedId}
          name={component && scene.title}
        />
        {!arena && !teaching && (
          <Link
            href={beforeAndAfterPath(experiment.id, savedId)}
            prefetch={false}
            className="underline underline-offset-4"
          >
            Compare with the original
          </Link>
        )}
        <div className="lg:hidden">
          <ModeSelect />
        </div>
      </div>
    </header>
  )
}

function Inspector({ facts, teaching, task }: PageProps & { task: number }) {
  const { properties, xray, language } = useBench()
  const mode = usePreferences((state) => state.mode)
  const measured = useExperiment((state) => state.measurement !== undefined)
  const { requires } = properties[0]!
  if (teaching)
    return (
      <Suspense>
        <LessonSteps {...teaching} facts={facts} task={task} />
      </Suspense>
    )
  return (
    <>
      {/* First what the experiment is about. The facts would be those of a property that it is not about. */}
      <Suspense>{measured && language === 'matches' && <Picked />}</Suspense>
      <Suspense>{measured && xray && <XRay />}</Suspense>
      {requires.length > 0 && (
        <Section title="What it depends on">
          <ul className="flex flex-col gap-2 text-fg-2">
            {requires.map((rule) => (
              <li key={rule.id}>{rule.explain}</li>
            ))}
          </ul>
        </Section>
      )}
      {mode === 'engineer' && !language && (
        <Section title="Specification facts">
          <FactList rows={facts} />
        </Section>
      )}
    </>
  )
}
