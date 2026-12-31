import type { Metadata } from 'next'
import Link from 'next/link'
import { areas } from '@/content/areas'
import { arena, comparisons } from '@/content/comparisons'
import { kinds } from '@/content/comparisons/schema'
import { components, studio } from '@/content/components'
import { categories } from '@/content/components/schema'
import { examples, gallery } from '@/content/examples'
import { examplePath } from '@/content/examples/path'
import { motion, motionExamples } from '@/content/motion'
import { motionPath } from '@/content/motion/path'
import { responsivePages, universe } from '@/content/responsive'
import { responsivePath } from '@/content/responsive/path'
import { Overview } from '@/features/overview/overview'

export const metadata: Metadata = { title: areas.studios.title, description: areas.studios.summary }

type Entry = { path: string; title: string; text: string }

/** A way in, with what is behind it beside it. */
function Entrance({
  path,
  title,
  summary,
  entries,
}: {
  path: string
  title: string
  summary: string
  entries: Entry[]
}) {
  return (
    <section className="grid gap-x-10 gap-y-4 md:grid-cols-[17rem_1fr]">
      <div>
        <h2 className="mb-2 text-section font-bold">
          <Link href={path} className="underline underline-offset-4">
            {title}
          </Link>
        </h2>
        <p>{summary}</p>
      </div>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {entries.map((entry) => (
          <li key={entry.path} className="border-t border-line py-3">
            <Link
              href={entry.path}
              prefetch={false}
              className="font-medium underline underline-offset-4"
            >
              {entry.title}
            </Link>
            <p className="text-fg-2">{entry.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

const names = (list: { title: string }[]) => list.map(({ title }) => title).join(', ')

export default function Page() {
  return (
    <Overview area="studios">
      <Entrance
        path="/studios/components"
        {...studio}
        entries={categories.map(({ id, title }) => ({
          path: `/studios/components?category=${id}`,
          title,
          text: names(components.filter(({ category }) => category === id)),
        }))}
      />
      <Entrance
        path="/studios/x-ray"
        {...gallery}
        entries={examples.map(({ id, title, summary }) => ({
          path: examplePath(id),
          title,
          text: summary,
        }))}
      />
      <Entrance
        path="/studios/responsive"
        {...universe}
        entries={responsivePages.map(({ id, title, summary }) => ({
          path: responsivePath(id),
          title,
          text: summary,
        }))}
      />
      <Entrance
        path="/studios/motion"
        {...motion}
        entries={motionExamples.map(({ id, title, summary }) => ({
          path: motionPath(id),
          title,
          text: summary,
        }))}
      />
      <Entrance
        path="/studios/compare"
        {...arena}
        entries={kinds.map(({ id, title }) => ({
          path: `/studios/compare?category=${id}`,
          title,
          text: names(comparisons.filter(({ kind }) => kind === id)),
        }))}
      />
    </Overview>
  )
}
