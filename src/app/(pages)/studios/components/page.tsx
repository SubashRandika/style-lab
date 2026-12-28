import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { baseOf, components, studio } from '@/content/components'
import { categories } from '@/content/components/schema'
import { Library, LibraryView, type Card } from '@/features/studio/library'

export const metadata: Metadata = { title: studio.title, description: studio.summary }

const cards = components.map(
  ({ id, title, category, summary, keywords, wide, html, css }): Card => ({
    id,
    title,
    category,
    summary,
    keywords,
    page: `<!doctype html><style>${baseOf({ wide })}${css}</style>${html}`,
  }),
)

export default function LibraryPage() {
  return (
    <Page title={studio.title} summary={studio.summary}>
      <Suspense fallback={<LibraryView cards={cards} categories={categories} />}>
        <Library cards={cards} categories={categories} />
      </Suspense>
      <p className="border-t border-line py-6 text-fg-2">
        Copies you save are kept in this browser.{' '}
        <Link href="/lab" className="text-accent underline underline-offset-4">
          See saved work
        </Link>
      </p>
    </Page>
  )
}
