'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import type { Lesson, LessonLink } from '@/content/lessons'
import { usePreferences } from '@/stores/preferences'
import { useBench } from '../context'
import { Section } from '../section'
import { ShowButton } from './show-button'

export type LessonParts = {
  lesson: Lesson
  related: { name: string; code: boolean; path: string; note: string }[]
  examples: { title: string; path: string; note: string }[]
  /** Comparisons about the same thing. */
  arena: { title: string; path: string }[]
  /** Questions that the X-Ray answers about the same thing. */
  questions: { title: string; path: string }[]
  /** Components that use the property. */
  components: { title: string; path: string }[]
  /** Who has it, for a feature that only some browsers have. */
  support?: string
  /** The lesson after this one in the module. */
  next?: LessonLink
}

type Shown = Lesson['mistakes']
const link = 'inline-block py-0.5 text-accent underline underline-offset-4'

const List = ({ items }: { items: Shown }) => (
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

/** Everything a lesson says. The controls and the measurements above it are the playground. */
export function Teaching({
  lesson,
  related,
  examples,
  arena,
  questions,
  components,
  next,
}: LessonParts) {
  const { compare, practice: running, xray, setXray } = useBench()
  const explorer = usePreferences((state) => state.mode === 'explorer')
  const { visual, comparison, advanced, practice, remember } = lesson

  const sections: { id: string; title: string; content: ReactNode }[] = []
  const add = (id: string, title: string, content: ReactNode) =>
    content && sections.push({ id, title, content })
  add(
    'examples',
    'On real pages',
    examples.length > 0 && (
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
  )
  add(
    'components',
    'In the Real-World Studio',
    components.length > 0 && (
      <>
        <p className="mb-2">Components that use it, ready to take apart.</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {components.map(({ title, path }) => (
            <li key={path}>
              <Link href={path} prefetch={false} className={link}>
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </>
    ),
  )
  add(
    'related',
    'Works together with',
    <ul className="flex flex-col gap-3">
      {related.map(({ name, code, path, note }) => (
        <li key={path}>
          <Link href={path} className={`${code ? 'font-mono' : ''} ${link}`}>
            {name}
          </Link>
          <p>{note}</p>
        </li>
      ))}
    </ul>,
  )
  add('mistakes', 'Common mistakes', <List items={lesson.mistakes} />)
  add(
    'xray',
    'In the CSS X-Ray',
    questions.length > 0 && (
      <ul className="flex flex-col gap-1">
        {questions.map(({ title, path }) => (
          <li key={path}>
            <Link href={path} prefetch={false} className={link}>
              {title}
            </Link>
          </li>
        ))}
      </ul>
    ),
  )
  add(
    'comparison',
    'Compare',
    (comparison || arena.length > 0) && (
      <div className="flex flex-col items-start gap-2">
        {comparison && (
          <>
            <p>{comparison.text}</p>
            <Button onPress={() => compare.start(comparison)}>Compare them in the preview</Button>
          </>
        )}
        {arena.map(({ title, path }) => (
          <Link key={path} href={path} prefetch={false} className={link}>
            {title}, in the Comparison Arena
          </Link>
        ))}
      </div>
    ),
  )
  add('advanced', 'Going further', advanced && <List items={advanced} />)
  add(
    'practice',
    'Practice',
    practice && (
      <div className="flex flex-col items-start gap-2">
        <p>{practice.task}</p>
        <Button onPress={() => running.start(practice.css)}>Start the task</Button>
      </div>
    ),
  )

  return (
    <>
      {visual && (
        <Section title="See it">
          <p className="mb-2 text-fg-2">{visual}</p>
          {!xray && <Button onPress={() => setXray(true)}>Turn on X-Ray</Button>}
        </Section>
      )}
      <Section title="Why it works this way">
        <p className="text-fg-2">{lesson.why}</p>
      </Section>
      {/* A beginner opens these when ready for them. A new key applies the choice for the new mode. */}
      <div className="px-4">
        <Accordion
          key={String(explorer)}
          items={sections}
          defaultOpen={explorer ? [] : sections.map(({ id }) => id)}
        />
      </div>
      {remember && (
        <Section title="Remember">
          <ul className="flex list-disc flex-col gap-1 pl-5 text-fg-2">
            {remember.map((one) => (
              <li key={one}>{one}</li>
            ))}
          </ul>
        </Section>
      )}
      {next && (
        <Section title="Next lesson">
          <Link href={next.path} className={`${next.code ? 'font-mono' : ''} ${link}`}>
            {next.title}
          </Link>
        </Section>
      )}
    </>
  )
}
