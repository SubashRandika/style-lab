import { useId, type CSSProperties, type ReactNode } from 'react'

export type Tile = { value: string; note?: string }

type Props = {
  /** The property. It names the group. */
  label: string
  options: readonly Tile[]
  value: string | undefined
  onChange: (value: string) => void
  /** Drawn above the name. Decoration: the name and the note say everything. */
  picture?: (value: string) => ReactNode
}

/** With more than this, the notes would make the tiles too tall to stay beside the preview. */
const NOTED = 4

/**
 * The values of a property, side by side. Native radio buttons, because the home page has them too
 * and must stay small.
 */
export function ValueTiles({ label, options, value, onChange, picture }: Props) {
  const name = useId()
  const noted = options.length <= NOTED
  // Names alone, such as units, need no columns.
  const plain = !picture && options.every(({ note }) => !note)
  const chosen = options.find((option) => option.value === value)
  return (
    <div className="@container flex flex-col gap-2">
      <div
        role="radiogroup"
        aria-label={label}
        style={{ '--tiles': Math.min(options.length, 6) } as CSSProperties}
        className={
          plain
            ? 'flex flex-wrap gap-2 *:grow'
            : 'grid grid-cols-2 gap-2 @xl:grid-cols-[repeat(var(--tiles),minmax(0,1fr))]'
        }
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex min-h-11 min-w-0 cursor-pointer flex-col gap-1.5 rounded-control border-2 border-control p-2 hover:bg-surface-2 has-checked:border-on-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-fg"
          >
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 cursor-[inherit] opacity-0"
            />
            {picture?.(option.value)}
            <code className="font-mono text-label font-medium wrap-anywhere">
              {option.value}
            </code>{' '}
            {option.note && <span className={noted ? 'text-label' : 'sr-only'}>{option.note}</span>}
          </label>
        ))}
      </div>
      {!noted && chosen?.note && (
        // Hidden from screen readers, which already hear it with the tile.
        <p aria-hidden className="text-fg-2">
          {chosen.note}
        </p>
      )}
    </div>
  )
}
