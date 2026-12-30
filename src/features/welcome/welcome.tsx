'use client'

import Link from 'next/link'
import { Page } from '@/components/layout/page'
import { Wordmark } from '@/components/layout/wordmark'
import { ButtonLink } from '@/components/ui/button-link'
import { modes } from '@/content/modes'
import { ModeSelect } from '@/features/shell/mode-select'
import { usePreferences } from '@/stores/preferences'

type Props = { boxModel: string; flexbox: string; grid: string }

export function Welcome({ boxModel, flexbox, grid }: Props) {
  const mode = usePreferences((state) => state.mode)
  const done = () => usePreferences.setState({ welcomeSeen: true })
  return (
    <main>
      <Page
        above={
          <div className="mb-8">
            <Wordmark />
          </div>
        }
        title="How much CSS do you know?"
        summary="This decides how much you see at once. You can change it at any time."
      >
        <div className="mb-10 flex flex-col items-start gap-3">
          <ModeSelect />
          <p aria-live="polite" className="min-h-16 max-w-[52ch] sm:min-h-11">
            {modes.find(({ value }) => value === mode)!.description}
          </p>
        </div>
        <div>
          <h2 className="mb-2 text-section font-semibold">Where do you want to start?</h2>
          <p className="mb-4 max-w-[52ch] text-fg-2">
            Every element is a box. Flexbox arranges boxes in one row or column, and Grid in rows
            and columns together. Start with the boxes if width, padding or margin still surprise
            you.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink variant="primary" href={boxModel} onClick={done}>
              Start with the box model
            </ButtonLink>
            <ButtonLink href={flexbox} onClick={done}>
              Start with Flexbox
            </ButtonLink>
            <ButtonLink href={grid} onClick={done}>
              Start with Grid
            </ButtonLink>
            <ButtonLink href="/" onClick={done}>
              Skip to the home page
            </ButtonLink>
          </div>
        </div>
        <p className="mt-8 text-fg-2">
          Never written any CSS?{' '}
          <Link
            href="/learn/how-to-read-css"
            onClick={done}
            className="inline-block py-0.5 text-fg underline underline-offset-4"
          >
            Learn to read a rule first
          </Link>
          . It takes one short page.
        </p>
      </Page>
    </main>
  )
}
