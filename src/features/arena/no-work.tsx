import Link from 'next/link'
import { Page } from '@/components/layout/page'

const link = 'text-accent underline underline-offset-4'

/** For an address that names nothing we have. */
export function NoWork() {
  return (
    <Page title="Before and after" summary="Your own work beside the original.">
      <p className="max-w-[62ch]">
        Open something in the{' '}
        <Link href="/lab" className={link}>
          Property Lab
        </Link>{' '}
        or in the{' '}
        <Link href="/studios/components" className={link}>
          Real-World Studio
        </Link>
        , change it, and choose “Compare with the original”.
      </p>
    </Page>
  )
}
