import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { motion, motionExamples, motionGroups, stillOf } from '@/content/motion'
import { motionPath } from '@/content/motion/path'
import { Library, LibraryView, type Card } from '@/features/studio/library'

export const metadata: Metadata = { title: motion.title, description: motion.summary }

const cards = motionExamples.map((one): Card => {
  const { id, title, group, summary, keywords } = one
  return {
    id,
    path: motionPath(id),
    title,
    category: group,
    summary,
    keywords,
    pages: [stillOf(one)],
  }
})
const props = { cards, categories: motionGroups, one: 'movement', filter: 'About' }

export default function MotionExamples() {
  return (
    <Page title={motion.title} summary={motion.summary}>
      <Suspense fallback={<LibraryView {...props} />}>
        <Library {...props} />
      </Suspense>
      <section className="border-t border-line py-6">
        <h2 className="mb-1 text-section font-semibold">When you want less motion</h2>
        <p className="max-w-text text-fg-2">
          If your device asks for less motion, nothing here plays on its own. You can still go
          through every movement by hand. Each example also has a version for people who ask for
          less, and “Less motion” shows it to everybody.
        </p>
      </section>
    </Page>
  )
}
