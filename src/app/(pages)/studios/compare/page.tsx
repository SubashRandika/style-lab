import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { arena, comparisons, pageOf } from '@/content/comparisons'
import { comparisonPath } from '@/content/comparisons/path'
import { kinds } from '@/content/comparisons/schema'
import { Library, LibraryView, type Card } from '@/features/studio/library'

export const metadata: Metadata = { title: arena.title, description: arena.summary }

const cards = comparisons.map((one): Card => {
  const { id, title, kind, summary, keywords, html, a, b } = one
  // Something that only moves would be invisible in a picture.
  const still = one.play ? '.toast { opacity: 1; }' : ''
  const page = (css: string) => `<!doctype html><style>${pageOf(one)}${css}${still}</style>${html}`
  return {
    id,
    path: comparisonPath(id),
    title,
    category: kind,
    summary,
    keywords: `${keywords} ${a.name} ${b.name}`,
    pages: [page(a.css), page(b.css)],
  }
})
const props = { cards, categories: kinds, one: 'comparison', filter: 'Type' }
const link = 'text-accent underline underline-offset-4'

export default function ArenaPage() {
  return (
    <Page title={arena.title} summary={arena.summary}>
      <Suspense fallback={<LibraryView {...props} />}>
        <Library {...props} />
      </Suspense>
      <section className="border-t border-line py-6">
        <h2 className="mb-1 text-section font-semibold">Your own work</h2>
        <p className="max-w-[62ch] text-fg-2">
          Change something in the{' '}
          <Link href="/lab" className={link}>
            Property Lab
          </Link>{' '}
          or the{' '}
          <Link href="/studios/components" className={link}>
            Real-World Studio
          </Link>{' '}
          and choose “Compare with the original” there. Copies you save are with your{' '}
          <Link href="/lab" className={link}>
            saved work
          </Link>
          .
        </p>
      </section>
    </Page>
  )
}
