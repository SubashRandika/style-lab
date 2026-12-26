import type { Metadata } from 'next'
import { DesignSystem } from '@/features/design-system/design-system'

export const metadata: Metadata = { title: 'Design system' }

export default function Page() {
  return <DesignSystem />
}
