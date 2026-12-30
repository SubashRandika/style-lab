export type ButtonVariant = 'primary' | 'secondary' | 'quiet'

const variants: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-accent text-on-accent font-medium hovered:bg-accent-hover pressed:bg-accent-pressed',
  secondary: 'border-control hovered:bg-surface-2 pressed:bg-surface-2 pressed:border-fg-2',
  quiet: 'border-transparent text-fg-2 hovered:bg-surface-2 hovered:text-fg pressed:text-fg',
}

/** Exported so the design-system page can show each state without waiting for a pointer. */
export const buttonClass = (variant: ButtonVariant, shape: 'text' | 'icon' | 'large' = 'text') =>
  [
    'inline-flex min-h-8 cursor-pointer items-center justify-center gap-2 rounded-control border transition-colors',
    'pointer-coarse:min-h-11 unavailable:cursor-not-allowed unavailable:opacity-50',
    { icon: 'min-w-8 pointer-coarse:min-w-11', text: 'px-3', large: 'min-h-12 px-5 text-lesson' }[
      shape
    ],
    variants[variant],
  ].join(' ')

/** For icon links and buttons in the page frame, which load on every page and avoid React Aria. */
export const frameIconClass =
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-control text-fg-2 hover:bg-surface-2 hover:text-fg pointer-coarse:size-11'
