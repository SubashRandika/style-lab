'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { ButtonLink } from '@/components/ui/button-link'
import type { LessonLink } from '@/content/lessons'
import { usePreferences } from '@/stores/preferences'

const link = 'inline-block py-0.5 underline underline-offset-4'

/**
 * Start, or continue where you left off. The saved lesson is known only once React runs. Until
 * then this keeps its place but stays hidden from a returning visitor.
 */
export function StartButton({ lessons }: { lessons: LessonLink[] }) {
  const last = usePreferences((state) => state.lastLesson)
  const seen = usePreferences((state) => state.welcomeSeen)
  const lesson = lessons.find(({ path }) => path === last)
  useEffect(() => {
    const frame = requestAnimationFrame(() => delete document.documentElement.dataset.restoring)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-lesson restoring:invisible">
      <ButtonLink variant="primary" large href={lesson?.path ?? lessons[0]!.path}>
        {lesson ? `Continue: ${lesson.title}` : 'Start with the first lesson'}
      </ButtonLink>
      <p>
        Never written any CSS?{' '}
        <Link href="/learn/how-to-read-css" className={link}>
          Learn to read a rule first
        </Link>
      </p>
      {/* Keeps its place when it is not needed, so that nothing below moves. */}
      <Link href="/welcome" className={`${link} ${seen ? 'invisible' : ''}`}>
        Choose how you learn
      </Link>
    </div>
  )
}
