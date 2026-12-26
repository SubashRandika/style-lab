import type { Metadata } from 'next'
import { areas } from '@/content/areas'
import { Overview } from '@/features/overview/overview'

export const metadata: Metadata = { title: areas.lab.title, description: areas.lab.summary }

export default function Page() {
  return <Overview area="lab" />
}
