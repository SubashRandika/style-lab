import type { Metadata } from 'next'
import Link from 'next/link'
import { areas } from '@/content/areas'
import { experiments } from '@/content/experiments'
import { experimentPath } from '@/content/experiments/path'
import { Overview } from '@/features/overview/overview'
import { SavedList } from '@/features/saved/saved-list'

export const metadata: Metadata = { title: areas.lab.title, description: areas.lab.summary }

export default function LabPage() {
  return (
    <Overview area="lab">
      <section>
        <h2 className="mb-3 text-section font-semibold">Property Lab</h2>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {experiments.map(({ property, summary }) => (
            <li key={property} className="border-t border-line py-4">
              <Link
                href={experimentPath(property)}
                className="font-mono text-accent underline underline-offset-4"
              >
                {property}
              </Link>
              <p className="text-fg-2">{summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <SavedList />
    </Overview>
  )
}
