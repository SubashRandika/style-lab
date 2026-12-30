import type { Metadata } from 'next'
import { Page } from '@/components/layout/page'
import { Wordmark } from '@/components/layout/wordmark'
import { buttonClass } from '@/components/ui/button-class'

export const metadata: Metadata = { title: 'Page not found' }

/** Next loads this file's code with every page, so it uses a plain link and no app frame. */
export default function NotFound() {
  return (
    <main>
      <Page
        above={
          <div className="mb-8">
            <Wordmark />
          </div>
        }
        title="Page not found"
        summary="Nothing exists at this address. The link may be old or mistyped."
      >
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={buttonClass('primary')}>
          Go to the home page
        </a>
      </Page>
    </main>
  )
}
