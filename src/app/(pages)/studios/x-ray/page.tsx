import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { baseOf } from '@/content/components'
import { examples, gallery } from '@/content/examples'
import { examplePath } from '@/content/examples/path'
import { groups, views } from '@/content/examples/schema'
import { Library, LibraryView, type Card } from '@/features/studio/library'

export const metadata: Metadata = { title: gallery.title, description: gallery.summary }

const cards = examples.map((one): Card => {
  const { id, title, view, summary, keywords, html, css } = one
  return {
    id,
    path: examplePath(id),
    title,
    category: views[view],
    summary,
    keywords: `${keywords} ${view}`,
    pages: [`<!doctype html><style>${baseOf(one)}${css}</style>${html}`],
  }
})
const props = { cards, categories: groups, one: 'example', filter: 'About' }
const link = 'text-accent underline underline-offset-4'

export default function GalleryPage() {
  return (
    <Page title={gallery.title} summary={gallery.summary}>
      <Suspense fallback={<LibraryView {...props} />}>
        <Library {...props} />
      </Suspense>
      <section className="border-t border-line py-6">
        <h2 className="mb-1 text-section font-semibold">Everywhere else</h2>
        <p className="max-w-[62ch] text-fg-2">
          The same views work in every lesson, in the{' '}
          <Link href="/lab" className={link}>
            Property Lab
          </Link>
          , the{' '}
          <Link href="/studios/components" className={link}>
            Real-World Studio
          </Link>{' '}
          and the{' '}
          <Link href="/studios/compare" className={link}>
            Comparison Arena
          </Link>
          . Turn on “X-Ray” below the preview and choose one from the list beside it.
        </p>
      </section>
    </Page>
  )
}
