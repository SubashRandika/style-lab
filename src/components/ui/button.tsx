'use client'

import type { LucideIcon } from 'lucide-react'
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components'
import { Tooltip } from './tooltip'

export type ButtonVariant = 'primary' | 'secondary' | 'quiet'

const variants: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-accent text-on-accent font-medium data-hovered:bg-accent-hover data-pressed:bg-accent-pressed',
  secondary:
    'border-control data-hovered:bg-surface-2 data-pressed:bg-surface-2 data-pressed:border-fg-2',
  quiet:
    'border-transparent text-fg-2 data-hovered:bg-surface-2 data-hovered:text-fg data-pressed:text-fg',
}

/** Exported so the design-system page can show each state without waiting for a pointer. */
export const buttonClass = (variant: ButtonVariant, shape: 'text' | 'icon' = 'text') =>
  [
    'inline-flex min-h-8 cursor-pointer items-center justify-center gap-2 rounded-control border transition-colors',
    'pointer-coarse:min-h-11 data-disabled:cursor-not-allowed data-disabled:opacity-50',
    shape === 'icon' ? 'min-w-8 pointer-coarse:min-w-11' : 'px-3',
    variants[variant],
  ].join(' ')

type Props = Omit<AriaButtonProps, 'className' | 'style'> & { variant?: ButtonVariant }

export function Button({ variant = 'secondary', ...props }: Props) {
  return <AriaButton {...props} className={buttonClass(variant)} />
}

type IconButtonProps = Omit<Props, 'children' | 'aria-label'> & { icon: LucideIcon; label: string }

/** The label is required: it names the button for screen readers and appears as its tooltip. */
export function IconButton({ icon: Icon, label, variant = 'quiet', ...props }: IconButtonProps) {
  return (
    <Tooltip text={label}>
      <AriaButton {...props} aria-label={label} className={buttonClass(variant, 'icon')}>
        <Icon size={16} aria-hidden />
      </AriaButton>
    </Tooltip>
  )
}
