import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { baseOf, components } from '@/content/components'
import { responsiveGroups, responsivePages, universe } from '@/content/responsive'
import { responsiveComponentPath, responsivePath } from '@/content/responsive/path'
import { Library, LibraryView, type Card } from '@/features/studio/library'

export const metadata: Metadata = { title: universe.title, description: universe.summary }

const cards = responsivePages.map((one): Card => {
  const { id, title, group, summary, keywords, html, css } = one
  return {
    id,
    path: responsivePath(id),
    title,
    category: group,
    summary,
    keywords,
    pages: [`<!doctype html><style>${baseOf(one)}${css}</style>${html}`],
  }
})
const props = { cards, categories: responsiveGroups, one: 'page', filter: 'About' }

export default function ResponsivePages() {
  return (
    <Page title={universe.title} summary={universe.summary}>
      <Suspense fallback={<LibraryView {...props} />}>
        <Library {...props} />
      </Suspense>
      <section className="border-t border-line py-6">
        <h2 className="mb-1 text-section font-semibold">Test a component</h2>
        <p className="mb-3 max-w-text text-fg-2">
          Every component of the Real-World Studio opens here too, with your own changes to it.
        </p>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {components.map(({ id, title }) => (
            <li key={id} className="border-t border-line py-2">
              <Link
                href={responsiveComponentPath(id)}
                prefetch={false}
                className="text-fg underline underline-offset-4"
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="border-t border-line py-6">
        <h2 className="mb-1 text-section font-semibold">What this cannot show</h2>
        <p className="max-w-text text-fg-2">
          A small page is not a phone. Touch, the bars of a mobile browser, the keyboard on the
          screen, slow processors and other browsers are missing here. Test on real devices as well.
        </p>
      </section>
    </Page>
  )
}
