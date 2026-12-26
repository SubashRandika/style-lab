'use client'

import type { ReactNode } from 'react'
import { buttonClass, type ButtonVariant } from './button-class'

export type ButtonProps = { variant?: ButtonVariant; onPress?: () => void; isDisabled?: boolean }

export function Button({
  variant = 'secondary',
  onPress,
  isDisabled,
  children,
}: ButtonProps & { children: ReactNode }) {
  return (
    <button type="button" onClick={onPress} disabled={isDisabled} className={buttonClass(variant)}>
      {children}
    </button>
  )
}
