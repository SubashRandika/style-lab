'use client'

import { ButtonLink } from '@/components/ui/button-link'
import { lessons } from '@/content/lessons'
import { lessonPath } from '@/content/lessons/path'
import { usePreferences } from '@/stores/preferences'

/** Continue where you left off, or start. The fixed minimum height stops the page from jumping. */
export function HomeLead() {
  const last = usePreferences((state) => state.lastLesson)
  const seen = usePreferences((state) => state.welcomeSeen)
  const lesson = lessons.find((candidate) => lessonPath(candidate) === last)
  const sample = lessonPath(lessons[0]!)
  return (
    <section className="flex min-h-56 flex-col items-start pb-8 sm:min-h-44">
      {lesson ? (
        <>
          <h1 className="mb-2 text-title font-semibold">
            Continue with <span className="font-mono font-medium">{lesson.title}</span>
          </h1>
          <p className="mb-5 max-w-[60ch] text-lesson text-fg-2">{lesson.summary}</p>
          <ButtonLink variant="primary" href={lessonPath(lesson)}>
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
            <ButtonLink variant={seen ? 'primary' : 'secondary'} href={sample}>
              Open the sample lesson
            </ButtonLink>
          </div>
        </>
      )}
    </section>
  )
}
