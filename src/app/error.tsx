'use client'

import { Page } from '@/components/layout/page'
import { Wordmark } from '@/components/layout/wordmark'
import { buttonClass } from '@/components/ui/button-class'

/** Next loads this file's code with every page, so it uses a plain button and link. */
export default function ErrorScreen({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <Page
        above={
          <div className="mb-8">
            <Wordmark />
          </div>
        }
        title="This screen stopped working"
        summary="Try it again. If that does not help, delete your saved data in Settings and reload the page."
      >
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={reset} className={buttonClass('primary')}>
            Try again
          </button>
          <a href="/settings" className="underline underline-offset-4">
            Open Settings
          </a>
        </div>
      </Page>
    </main>
  )
}
