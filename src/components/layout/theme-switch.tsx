'use client'

import { SegmentedControl } from '@/components/ui/segmented-control'
import { setTheme, useTheme } from './theme'

const options = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const

export function ThemeSwitch() {
  return <SegmentedControl label="Theme" options={options} value={useTheme()} onChange={setTheme} />
}
