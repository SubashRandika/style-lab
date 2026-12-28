import type { Metadata } from 'next'
import Link from 'next/link'
import { areas } from '@/content/areas'
import { components, studio } from '@/content/components'
import { categories } from '@/content/components/schema'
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
    </Overview>
  )
}
