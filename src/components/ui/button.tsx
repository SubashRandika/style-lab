'use client'

import type { ReactNode } from 'react'
import { buttonClass, type ButtonVariant } from './button-class'

export type ButtonProps = { variant?: ButtonVariant; onPress?: () => void; isDisabled?: boolean }

export function Button({
  variant = 'secondary',
  onPress,
  isDisabled,
  isExpanded,
  children,
}: ButtonProps & {
  children: ReactNode
  /** For a button that shows or hides something. */
  isExpanded?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={isDisabled}
      aria-expanded={isExpanded}
      className={buttonClass(variant)}
    >
      {children}
    </button>
  )
}
