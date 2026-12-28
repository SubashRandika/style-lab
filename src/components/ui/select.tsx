'use client'

import { Check, ChevronDown } from 'lucide-react'
import {
  Button,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
} from 'react-aria-components'

type Props<T extends string> = {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** Use when choosing the value of a CSS property. */
  code?: boolean
  /** Hide the visible label only when what is chosen already makes it clear. */
  hideLabel?: boolean
  isDisabled?: boolean
  /** The label stands before it, as in a bar. */
  inline?: boolean
}

export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  code,
  hideLabel,
  isDisabled,
  inline,
}: Props<T>) {
  const font = code ? 'font-mono' : ''
  return (
    <AriaSelect
      value={value}
      onChange={(next) => onChange(next as T)}
      isDisabled={isDisabled}
      aria-label={hideLabel ? label : undefined}
      className={`flex min-w-0 data-disabled:opacity-50 ${inline ? 'items-center gap-2' : 'flex-col gap-1'}`}
    >
      {!hideLabel && <Label className={font}>{label}</Label>}
      <Button className="flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-control border border-control bg-bg px-2.5 text-left data-hovered:border-fg-2 data-disabled:cursor-not-allowed pointer-coarse:min-h-11">
        {/* Show only the text: by default this copies the whole option, tick included. */}
        <SelectValue className={`truncate ${font}`}>
          {({ selectedText }) => selectedText}
        </SelectValue>
        <ChevronDown size={16} aria-hidden className="shrink-0 text-fg-2" />
      </Button>
      <Popover className="min-w-(--trigger-width) rounded-float border border-line bg-surface-1 p-1 transition-opacity data-entering:opacity-0 data-exiting:opacity-0">
        <ListBox className="max-h-72 overflow-auto outline-none">
          {options.map((option) => (
            <ListBoxItem
              key={option.value}
              id={option.value}
              textValue={option.label}
              className={`group flex min-h-8 cursor-pointer items-center justify-between gap-3 rounded-control px-2 data-focused:bg-surface-2 outline-offset-[-2px]! pointer-coarse:min-h-11 ${font}`}
            >
              {option.label}
              <Check
                size={16}
                aria-hidden
                className="invisible text-accent group-data-selected:visible"
              />
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </AriaSelect>
  )
}
