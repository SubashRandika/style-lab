import type { Metadata } from 'next'
import Link from 'next/link'
import { Page } from '@/components/layout/page'

export const metadata: Metadata = { title: 'Help' }

const shortcuts = [
  ['Ctrl K, or Command K on a Mac', 'Open or close search'],
  ['Tab and Shift Tab', 'Move between controls'],
  ['Arrow keys', 'Move inside a control, such as tabs, options or a slider'],
  [
    'Left and right arrows on a panel edge',
    'Resize a side panel. Use up and down for the code panel',
  ],
  ['Ctrl Z, or Command Z on a Mac', 'Undo the last change to an experiment'],
  ['Ctrl Shift Z or Ctrl Y, or Command Shift Z on a Mac', 'Redo it'],
  ['Escape', 'Close search, a menu or a dialog'],
] as const

export default function HelpPage() {
  return (
    <Page title="Help" summary="Everything in StyleLab works with the keyboard.">
      <p className="mb-8 max-w-[70ch]">
        New to code?{' '}
        <Link
          href="/learn/how-to-read-css"
          className="inline-block py-0.5 text-accent underline underline-offset-4"
        >
          How to read a CSS rule
        </Link>{' '}
        explains the few signs you will see in every lesson.
      </p>
      <h2 className="mb-3 text-section font-semibold">Keyboard shortcuts</h2>
      <dl>
        {shortcuts.map(([keys, action]) => (
          <div key={keys} className="grid gap-x-8 border-t border-line py-3 sm:grid-cols-2">
            <dt className="font-medium">{keys}</dt>
            <dd className="text-fg-2">{action}</dd>
          </div>
        ))}
      </dl>
    </Page>
  )
}
