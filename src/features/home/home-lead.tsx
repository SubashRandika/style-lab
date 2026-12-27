'use client'

import Link from 'next/link'
import { ButtonLink } from '@/components/ui/button-link'
import type { LessonLink } from '@/content/lessons'
import { usePreferences } from '@/stores/preferences'

/** Continue where you left off, or start. The fixed minimum height stops the page from jumping. */
export function HomeLead({ lessons }: { lessons: (LessonLink & { summary: string })[] }) {
  const last = usePreferences((state) => state.lastLesson)
  const seen = usePreferences((state) => state.welcomeSeen)
  const lesson = lessons.find(({ path }) => path === last)
  return (
    <section className="flex min-h-64 flex-col items-start pb-8 sm:min-h-48">
      {lesson ? (
        <>
          <h1 className="mb-2 text-title font-semibold">
            Continue with{' '}
            <span className={lesson.code ? 'font-mono font-medium' : ''}>{lesson.title}</span>
          </h1>
          <p className="mb-5 max-w-[60ch] text-lesson text-fg-2">{lesson.summary}</p>
          <ButtonLink variant="primary" href={lesson.path}>
            Continue lesson
          </ButtonLink>
        </>
      ) : (
        <>
          <h1 className="mb-2 text-title font-semibold">See what CSS really does</h1>
          <p className="mb-5 max-w-[60ch] text-lesson text-fg-2">
            Change real styles, watch the browser respond, and find out why.
          </p>
          <div className="flex flex-wrap gap-3">
            {!seen && (
              <ButtonLink variant="primary" href="/welcome">
                Get started
              </ButtonLink>
            )}
            <ButtonLink variant={seen ? 'primary' : 'secondary'} href={lessons[0]!.path}>
              Open the first lesson
            </ButtonLink>
          </div>
          <p className="mt-4 text-fg-2">
            Never written any CSS?{' '}
            <Link
              href="/learn/how-to-read-css"
              className="inline-block py-0.5 text-accent underline underline-offset-4"
            >
              Learn to read a rule first
            </Link>
            . It takes one short page.
          </p>
        </>
      )}
    </section>
  )
}
