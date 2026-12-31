'use client'

import { Slider } from '@/components/ui/slider'
import { HistoryButtons } from '@/features/workspace/history-buttons'
import { Breakpoints } from './breakpoints'
import { LIMITS, useSize } from './size'

/** The size of the page, and every query that depends on it. */
export function SizeDock({ names }: { names: string[] }) {
  const { size, setSize } = useSize()
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4">
        <h2 className="font-sans font-semibold">Size and queries</h2>
        <HistoryButtons />
      </div>
      <p role="status" className="empty:hidden">
        {names.length > 0 && `The preview is changed. ${names.join('. ')}.`}
      </p>
      <div className="grid gap-x-8 pb-2 lg:grid-cols-2">
        <Slider
          label="Page width"
          unit="px"
          value={size.width}
          min={LIMITS.least}
          max={LIMITS.width}
          onChange={(width) => setSize({ ...size, width })}
        />
        <Slider
          label="Page height"
          unit="px"
          value={size.height}
          min={LIMITS.least}
          max={LIMITS.height}
          onChange={(height) => setSize({ ...size, height })}
        />
      </div>
      <Breakpoints />
    </>
  )
}
