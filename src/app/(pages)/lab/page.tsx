import type { Metadata } from 'next'
import Link from 'next/link'
import { areas } from '@/content/areas'
import { comparisons } from '@/content/comparisons'
import { comparisonKey } from '@/content/comparisons/path'
import { components } from '@/content/components'
import { workKey } from '@/content/components/path'
import { examples } from '@/content/examples'
import { exampleKey } from '@/content/examples/path'
import { experiments } from '@/content/experiments'
import { experimentPath } from '@/content/experiments/path'
import { motionExamples } from '@/content/motion'
import { motionKey } from '@/content/motion/path'
import { responsivePages } from '@/content/responsive'
import { responsiveKey } from '@/content/responsive/path'
import { Overview } from '@/features/overview/overview'
import { SavedList } from '@/features/saved/saved-list'

export const metadata: Metadata = { title: areas.lab.title, description: areas.lab.summary }

/** What saved work calls the experiments that are not named after a property, and everything from the Studios. */
const titles = Object.fromEntries([
  ...experiments.flatMap(({ id, title }) => (title ? [[id, title]] : [])),
  ...components.map(({ id, title }) => [workKey(id), title]),
  ...comparisons.map(({ id, title }) => [comparisonKey(id), title]),
  ...examples.map(({ id, title }) => [exampleKey(id), title]),
  ...responsivePages.map(({ id, title }) => [responsiveKey(id), title]),
  ...motionExamples.map(({ id, title }) => [motionKey(id), title]),
])

export default function LabPage() {
  return (
    <Overview area="lab">
      <SavedList titles={titles} />
      <section>
        <h2 className="mb-3 text-section font-semibold">Property Lab</h2>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {experiments.map(({ id, title, summary }) => (
            <li key={id} className="border-t border-line py-4">
              <Link
                href={experimentPath(id)}
                className={`${title ? 'font-medium' : 'font-mono'} text-fg underline underline-offset-4`}
              >
                {title ?? id}
              </Link>
              <p className="text-fg-2">{summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </Overview>
  )
}
