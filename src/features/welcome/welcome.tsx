'use client'

import Link from 'next/link'
import { Wordmark } from '@/components/layout/wordmark'
import { ButtonLink } from '@/components/ui/button-link'
import { modes } from '@/content/modes'
import { ModeSelect } from '@/features/shell/mode-select'
import { usePreferences } from '@/stores/preferences'

export function Welcome({ firstLesson }: { firstLesson: string }) {
  const mode = usePreferences((state) => state.mode)
  const done = () => usePreferences.setState({ welcomeSeen: true })
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-8 px-4 py-10">
      <Wordmark />
      <div>
        <h1 className="mb-2 text-title font-semibold">How much CSS do you know?</h1>
        <p className="text-lesson text-fg-2">
          This decides how much you see at once. You can change it at any time.
        </p>
      </div>
      <div className="flex flex-col items-start gap-3">
        <ModeSelect />
        <p aria-live="polite" className="min-h-16 max-w-[52ch] sm:min-h-11">
          {modes.find(({ value }) => value === mode)!.description}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <ButtonLink variant="primary" href={firstLesson} onClick={done}>
          Open the first lesson
        </ButtonLink>
        <ButtonLink href="/" onClick={done}>
          Skip to the home page
        </ButtonLink>
      </div>
      <p className="text-fg-2">
        Never written any CSS?{' '}
        <Link
          href="/learn/how-to-read-css"
          onClick={done}
          className="inline-block py-0.5 text-accent underline underline-offset-4"
        >
          Learn to read a rule first
        </Link>
        . It takes one short page.
      </p>
    </main>
  )
}
