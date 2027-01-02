'use client'

import Link from 'next/link'
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { ButtonLink } from '@/components/ui/button-link'
import { Tabs } from '@/components/ui/tabs'
import type { Lesson } from '@/content/lessons'
import { FactList, type FactRow } from '@/features/reference/fact-list'
import { usePreferences } from '@/stores/preferences'
import { useBench, useExperiment } from '../context'
import type { LessonParts } from './parts'
import { Predict } from './predict'
import { ShowButton } from './show-button'
import { stepsOf, type SectionId, type StepId } from './steps'
import { Support } from './support'
import { Tries } from './tries'

const Task = lazy(() => import('./task').then((file) => ({ default: file.Task })))
const Kept = lazy(() => import('./kept').then((file) => ({ default: file.Kept })))
const Stages = lazy(() => import('./stages').then((file) => ({ default: file.Stages })))
const Picked = lazy(() => import('../picked').then((file) => ({ default: file.Picked })))
const Explained = lazy(() => import('./explained').then((file) => ({ default: file.Explained })))
const XRay = lazy(() => import('../layers').then((file) => ({ default: file.XRay })))

/** What a lesson about the language itself shows below its steps. */
const PANELS = { kept: Kept, stages: Stages, matches: Picked }

const link = 'inline-block py-0.5 text-fg underline underline-offset-4'

const List = ({ items }: { items: Lesson['mistakes'] }) => (
  <ul className="flex flex-col gap-4">
    {items.map(({ title, text, css }) => (
      <li key={title} className="flex flex-col items-start gap-2">
        <div>
          <p className="font-medium text-fg">{title}</p>
          <p>{text}</p>
        </div>
        {css && <ShowButton css={css} title={title} />}
      </li>
    ))}
  </ul>
)

const Links = ({ to }: { to: { title: string; path: string }[] }) => (
  <ul className="flex flex-wrap gap-x-5 gap-y-1">
    {to.map(({ title, path }) => (
      <li key={path}>
        <Link href={path} prefetch={false} className={link}>
          {title}
        </Link>
      </li>
    ))}
  </ul>
)

const HEADINGS: Record<StepId, string> = {
  guess: 'What do you expect?',
  try: 'Try it and watch',
  why: 'Why it works this way',
  mistakes: 'Common mistakes',
  practice: 'Practice',
}
const NEXT: Record<StepId, string> = {
  guess: '',
  try: 'Next: try it',
  why: 'Next: why it works',
  mistakes: 'Next: common mistakes',
  practice: 'Next: practice',
}

type Props = LessonParts & { facts: FactRow[]; task: number }

/** Everything a lesson says, one step at a time. The playground beside it works in every step. */
export function LessonSteps({ facts, task, ...parts }: Props) {
  const { experiment, properties, compare, practice: running, xray, setXray } = useBench()
  const mode = usePreferences((state) => state.mode)
  const predict = usePreferences((state) => state.predict)
  const measured = useExperiment((state) => state.measurement !== undefined)
  const { requires } = properties[0]!
  const { lesson, related, examples, arena, questions, components, support, next } = parts
  const Panel = lesson.language && PANELS[lesson.language]
  const steps = stepsOf(parts, {
    predict,
    facts: mode === 'engineer',
    depends: requires.length > 0,
  })

  const box = useRef<HTMLDivElement>(null)
  const [guessed, setGuessed] = useState(false)
  const [open, setOpen] = useState<string>(steps[0]!.id)
  // The open one can go away: with the X-Ray, or with another mode.
  if (open === 'xray' ? !xray : !steps.some(({ id }) => id === open)) setOpen(steps[0]!.id)

  /** Opens a step from inside another one, which hides the button that was pressed. */
  function go(id: string) {
    flushSync(() => setOpen(id))
    box.current?.querySelector('[role=tablist]')?.scrollIntoView({ block: 'nearest' })
    const target = id === 'xray' ? '[role=tab][aria-selected=true]' : `#step-${id}`
    box.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
  }

  const parted: Partial<Record<SectionId, ReactNode>> = {
    predict: lesson.predict && (
      <Predict {...lesson.predict} locked={task > 0} onAnswer={() => setGuessed(true)} />
    ),
    see: (
      <>
        {lesson.tries ? (
          <Tries tries={lesson.tries} />
        ) : lesson.language === 'matches' ? (
          <p>
            Choose another selector below the preview, or type your own in the code. The preview
            puts a number on every element that it picks.
          </p>
        ) : (
          <p>
            Give <code className="font-mono">{experiment.property}</code> another value. The preview
            follows at once, and the text right below it says what happened.
          </p>
        )}
        {lesson.visual && (
          <>
            <p>{lesson.visual}</p>
            {!lesson.language && (
              <div>
                <Button onPress={() => (xray ? go('xray') : setXray(true))}>
                  {xray ? 'See the numbers in the X-Ray' : 'Turn on X-Ray'}
                </Button>
              </div>
            )}
          </>
        )}
      </>
    ),
    reason: <p>{lesson.why}</p>,
    explained: lesson.explained && (
      <Suspense>
        <Explained items={lesson.explained} />
      </Suspense>
    ),
    mistakes: <List items={lesson.mistakes} />,
    practice:
      lesson.practice &&
      (task > 0 ? (
        <div className="-mx-4">
          <Suspense>
            <Task key={task} {...lesson.practice} />
          </Suspense>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p>{lesson.practice.task}</p>
          <Button onPress={() => running.start(lesson.practice!.css)}>Start the task</Button>
        </div>
      )),
    remember: lesson.remember && (
      <section>
        <h3 className="mb-1 font-semibold">Remember</h3>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {lesson.remember.map((one) => (
            <li key={one}>{one}</li>
          ))}
        </ul>
      </section>
    ),
  }

  const folded: Partial<Record<SectionId, { title: string; content: ReactNode }>> = {
    depends: {
      title: 'What it depends on',
      content: (
        <ul className="flex flex-col gap-2">
          {requires.map((rule) => (
            <li key={rule.id}>{rule.explain}</li>
          ))}
        </ul>
      ),
    },
    examples: {
      title: 'On real pages',
      content: (
        <ul className="flex flex-col gap-3">
          {examples.map(({ title, path, note }) => (
            <li key={path}>
              <Link href={path} className={link}>
                {title}
              </Link>
              <p>{note}</p>
            </li>
          ))}
        </ul>
      ),
    },
    related: {
      title: 'Works together with',
      content: (
        <ul className="flex flex-col gap-3">
          {related.map(({ name, code, path, note }) => (
            <li key={path}>
              <Link href={path} className={`${code ? 'font-mono' : ''} ${link}`}>
                {name}
              </Link>
              <p>{note}</p>
            </li>
          ))}
        </ul>
      ),
    },
    comparison: {
      title: 'Compare',
      content: (
        <div className="flex flex-col items-start gap-2">
          {lesson.comparison && (
            <>
              <p>{lesson.comparison.text}</p>
              <Button onPress={() => compare.start(lesson.comparison)}>
                Compare them in the preview
              </Button>
            </>
          )}
          {arena.map(({ title, path }) => (
            <Link key={path} href={path} prefetch={false} className={link}>
              {title}, in the Comparison Arena
            </Link>
          ))}
        </div>
      ),
    },
    advanced: {
      title: 'Going further',
      content: lesson.advanced && <List items={lesson.advanced} />,
    },
    facts: { title: 'Specification facts', content: <FactList rows={facts} /> },
    components: {
      title: 'In the Real-World Studio',
      content: (
        <>
          <p className="mb-2">Components that use it, ready to take apart.</p>
          <Links to={components} />
        </>
      ),
    },
    xray: { title: 'In the CSS X-Ray', content: <Links to={questions} /> },
  }

  const tabs = steps.map(({ id, title, sections }, index) => {
    const after = steps[index + 1]
    const items = sections.flatMap((one) => (folded[one] ? [{ id: one, ...folded[one] }] : []))
    return {
      id,
      title: id === 'practice' && task > 0 ? `${title}, task running` : title,
      keep: true,
      content: (
        <section className="flex flex-col gap-4 p-1 text-lesson">
          <h2 id={`step-${id}`} tabIndex={-1} className="text-step font-bold">
            {HEADINGS[id]}
          </h2>
          {sections.map(
            (one) =>
              parted[one] && (
                <div key={one} className="flex flex-col gap-3">
                  {parted[one]}
                </div>
              ),
          )}
          {/* A beginner opens these when ready for them. A new key applies the choice for the new mode. */}
          {items.length > 0 && (
            <Accordion
              key={String(mode === 'explorer')}
              items={items}
              defaultOpen={mode === 'explorer' ? [] : items.map((one) => one.id)}
            />
          )}
          {after && (
            <div>
              {id === 'guess' && !guessed ? (
                <Button onPress={() => go(after.id)}>Skip the guess</Button>
              ) : (
                <Button variant="primary" onPress={() => go(after.id)}>
                  {NEXT[after.id]}
                </Button>
              )}
            </div>
          )}
          {next && sections.includes('next') && (
            <div>
              <ButtonLink href={next.path} variant="primary">
                Next lesson: {next.title}
              </ButtonLink>
            </div>
          )}
        </section>
      ),
    }
  })

  return (
    <div ref={box}>
      {support && <Support text={support} />}
      <Tabs
        label="Steps of the lesson"
        wrap
        selected={open}
        onSelect={setOpen}
        tabs={[
          ...tabs,
          ...(xray
            ? [
                {
                  id: 'xray',
                  title: 'X-Ray',
                  // Not kept, so that it costs nothing while it is closed.
                  content: (
                    <div className="-mx-3 -my-1">
                      <Suspense>{measured && <XRay />}</Suspense>
                    </div>
                  ),
                },
              ]
            : []),
        ]}
      />
      <Suspense>{measured && Panel && <Panel />}</Suspense>
    </div>
  )
}
