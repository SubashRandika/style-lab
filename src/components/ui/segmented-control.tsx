'use client'

import type { ReactNode } from 'react'
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components'

type Props<T extends string> = {
  label: string
  options: readonly { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
  isDisabled?: boolean
}

/** Two to four short options where exactly one is chosen. Use Select for more. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  isDisabled,
}: Props<T>) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys) => onChange([...keys][0] as T)}
      isDisabled={isDisabled}
      className="inline-flex rounded-control border border-control data-disabled:opacity-50"
    >
      {options.map((option) => (
        <ToggleButton
          key={option.value}
          id={option.value}
          className="min-h-8 cursor-pointer px-3 text-fg-2 transition-colors first:rounded-l-[5px] last:rounded-r-[5px] data-hovered:text-fg data-selected:bg-accent data-selected:font-medium data-selected:text-on-accent data-disabled:cursor-not-allowed pointer-coarse:min-h-11"
        >
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
