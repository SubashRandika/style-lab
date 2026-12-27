'use client'

import { Wordmark } from '@/components/layout/wordmark'
import { ButtonLink } from '@/components/ui/button-link'
import { lessons } from '@/content/lessons'
import { lessonPath } from '@/content/lessons/path'
import { modes } from '@/content/modes'
import { ModeSelect } from '@/features/shell/mode-select'
import { usePreferences } from '@/stores/preferences'

export function Welcome() {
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
        <ButtonLink variant="primary" href={lessonPath(lessons[0]!)} onClick={done}>
          Open the sample lesson
        </ButtonLink>
        <ButtonLink href="/" onClick={done}>
          Skip to the home page
        </ButtonLink>
      </div>
    </main>
  )
}
