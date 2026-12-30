'use client'

import { Label, Slider as AriaSlider, SliderThumb, SliderTrack } from 'react-aria-components'
import { NumberField } from './field'

type Props = {
  label: string
  value: number
  onChange: (value: number) => void
  /** Called once when a drag ends, which is when an undo step should be recorded. */
  onChangeEnd?: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  /** Use when the label is a CSS property name. */
  code?: boolean
  isDisabled?: boolean
}

/** Always paired with a number field, so an exact value never requires dragging. */
export function Slider({
  label,
  value,
  onChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  unit,
  code,
  isDisabled,
}: Props) {
  return (
    <div className="grid grid-cols-[1fr_8rem] items-end gap-4 pointer-coarse:grid-cols-[1fr_10rem]">
      <AriaSlider
        value={value}
        onChange={(next) => onChange(next as number)}
        onChangeEnd={(next) => onChangeEnd?.(next as number)}
        minValue={min}
        maxValue={max}
        step={step}
        isDisabled={isDisabled}
        className="flex flex-col gap-1"
      >
        <Label className={code ? 'font-mono' : ''}>{label}</Label>
        <SliderTrack className="relative mx-2 h-8 cursor-pointer data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:h-11">
          {({ state }) => (
            <>
              <div className="drawn absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-control" />
              <div
                className="drawn absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-fg"
                style={{ width: `${state.getThumbPercent(0) * 100}%` }}
              />
              <SliderThumb className="drawn top-1/2 size-4 rounded-full bg-accent ring-2 ring-fg pointer-coarse:size-6" />
            </>
          )}
        </SliderTrack>
      </AriaSlider>
      <NumberField
        label={`${label}, exact value`}
        hideLabel
        value={value}
        onChange={(next) => {
          // Clearing the input reports NaN; keep the last valid value instead.
          if (Number.isNaN(next)) return
          onChange(next)
          onChangeEnd?.(next)
        }}
        minValue={min}
        maxValue={max}
        step={step}
        unit={unit}
        isDisabled={isDisabled}
      />
    </div>
  )
}
