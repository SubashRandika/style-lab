'use client'

import { buttonClass } from '@/components/ui/button-class'

/** Next loads this file's code with every page, so it uses a plain button and link. */
export default function ErrorScreen({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="mb-2 text-title font-semibold">This screen stopped working</h1>
      <p className="mb-6 text-lesson text-fg-2">
        Try it again. If that does not help, delete your saved data in Settings and reload the page.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={reset} className={buttonClass('primary')}>
          Try again
        </button>
        <a href="/settings" className="underline underline-offset-4">
          Open Settings
        </a>
      </div>
    </main>
  )
}
