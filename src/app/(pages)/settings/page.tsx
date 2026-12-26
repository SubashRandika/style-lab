import type { Metadata } from 'next'
import { Page } from '@/components/layout/page'
import { Settings } from '@/features/settings/settings'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <Page
      title="Settings"
      summary="Changes apply straight away and are remembered in this browser."
    >
      <Settings />
    </Page>
  )
}
