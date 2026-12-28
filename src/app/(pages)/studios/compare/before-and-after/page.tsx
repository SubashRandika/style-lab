import type { Metadata } from 'next'
import { Suspense } from 'react'
import { places } from '@/content/curriculum'
import { NoWork } from '@/features/arena/no-work'
import { OwnPage } from '@/features/arena/own-page'

export const metadata: Metadata = {
  title: 'Before and after',
  description: 'Your own work beside the original.',
}

export default function BeforeAndAfterPage() {
  return (
    <Suspense fallback={<NoWork />}>
      <OwnPage places={places} />
    </Suspense>
  )
}
