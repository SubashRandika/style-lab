'use client'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { modes } from '@/content/modes'
import { setMode, usePreferences } from '@/stores/preferences'

export function ModeSelect() {
  const mode = usePreferences((state) => state.mode)
  return <SegmentedControl label="Learning mode" options={modes} value={mode} onChange={setMode} />
}
