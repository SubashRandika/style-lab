import type { ReactNode } from 'react'
import { AppShell } from '@/features/shell/app-shell'

export default function PagesLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>
}
