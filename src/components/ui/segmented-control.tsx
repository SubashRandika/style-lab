import { useId, type ReactNode } from 'react'

type Props<T extends string> = {
  label: string
  options: readonly { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
  isDisabled?: boolean
}

/**
 * A few short options where exactly one is chosen. They wrap where there is no room.
 * Native radio buttons, because this sits in the header of every page and must stay small.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  isDisabled,
}: Props<T>) {
  const name = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex flex-wrap rounded-control border border-control ${isDisabled ? 'opacity-50' : ''}`}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="relative inline-flex min-h-8 cursor-pointer items-center px-3 text-fg-2 transition-colors first:rounded-l-[5px] last:rounded-r-[5px] hover:text-fg has-checked:bg-accent has-checked:font-medium has-checked:text-on-accent has-checked:shadow-[inset_0_0_0_2px_var(--on-accent)] has-disabled:cursor-not-allowed has-focus-visible:z-1 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-fg pointer-coarse:min-h-11"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            disabled={isDisabled}
            className="absolute inset-0 cursor-[inherit] opacity-0"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
