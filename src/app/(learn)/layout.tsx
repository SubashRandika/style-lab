import type { ReactNode } from 'react'
import { AppShell } from '@/features/shell/app-shell'

export default function LearnLayout({ children }: { children: ReactNode }) {
  return <AppShell curriculum>{children}</AppShell>
}
