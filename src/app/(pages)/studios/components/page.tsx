import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { baseOf, components, studio } from '@/content/components'
import { componentPath } from '@/content/components/path'
import { categories } from '@/content/components/schema'
import { Library, LibraryView, type Card } from '@/features/studio/library'

export const metadata: Metadata = { title: studio.title, description: studio.summary }

const cards = components.map(
  ({ id, title, category, summary, keywords, wide, html, css }): Card => ({
    id,
    path: componentPath(id),
    title,
    category,
    summary,
    keywords,
    pages: [`<!doctype html><style>${baseOf({ wide })}${css}</style>${html}`],
  }),
)
const props = { cards, categories, one: 'component', filter: 'Category' }

export default function LibraryPage() {
  return (
    <Page title={studio.title} summary={studio.summary}>
      <Suspense fallback={<LibraryView {...props} />}>
        <Library {...props} />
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
