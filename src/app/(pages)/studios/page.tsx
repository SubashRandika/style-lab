import type { Metadata } from 'next'
import Link from 'next/link'
import { areas } from '@/content/areas'
import { arena, comparisons } from '@/content/comparisons'
import { kinds } from '@/content/comparisons/schema'
import { components, studio } from '@/content/components'
import { categories } from '@/content/components/schema'
import { examples, gallery } from '@/content/examples'
import { examplePath } from '@/content/examples/path'
import { Overview } from '@/features/overview/overview'

export const metadata: Metadata = { title: areas.studios.title, description: areas.studios.summary }

export default function Page() {
  return (
    <Overview area="studios">
      <section>
        <h2 className="mb-1 text-section font-semibold">
          <Link href="/studios/components" className="text-accent underline underline-offset-4">
            {studio.title}
          </Link>
        </h2>
        <p className="mb-4 max-w-[62ch] text-fg-2">{studio.summary}</p>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {categories.map(({ id, title }) => (
            <li key={id} className="border-t border-line py-3">
              <Link
                href={`/studios/components?category=${id}`}
                className="font-medium text-accent underline underline-offset-4"
              >
                {title}
              </Link>
              <p className="text-fg-2">
                {components
                  .filter(({ category }) => category === id)
                  .map((one) => one.title)
                  .join(', ')}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-1 text-section font-semibold">
          <Link href="/studios/x-ray" className="text-accent underline underline-offset-4">
            {gallery.title}
          </Link>
        </h2>
        <p className="mb-4 max-w-[62ch] text-fg-2">{gallery.summary}</p>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {examples.map(({ id, title, summary }) => (
            <li key={id} className="border-t border-line py-3">
              <Link
                href={examplePath(id)}
                prefetch={false}
                className="font-medium text-accent underline underline-offset-4"
              >
                {title}
              </Link>
              <p className="text-fg-2">{summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-1 text-section font-semibold">
          <Link href="/studios/compare" className="text-accent underline underline-offset-4">
            {arena.title}
          </Link>
        </h2>
        <p className="mb-4 max-w-[62ch] text-fg-2">{arena.summary}</p>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {kinds.map(({ id, title }) => (
            <li key={id} className="border-t border-line py-3">
              <Link
                href={`/studios/compare?category=${id}`}
                className="font-medium text-accent underline underline-offset-4"
              >
                {title}
              </Link>
              <p className="text-fg-2">
                {comparisons
                  .filter(({ kind }) => kind === id)
                  .map((one) => one.title)
                  .join(', ')}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </Overview>
  )
}
