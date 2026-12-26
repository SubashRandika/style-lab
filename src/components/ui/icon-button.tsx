'use client'

import type { LucideIcon } from 'lucide-react'
import { Button as AriaButton } from 'react-aria-components'
import type { ButtonProps } from './button'
import { buttonClass } from './button-class'
import { Tooltip } from './tooltip'

type Props = ButtonProps & { icon: LucideIcon; label: string }

/** The label is required: it names the button for screen readers and appears as its tooltip. */
export function IconButton({ icon: Icon, label, variant = 'quiet', ...props }: Props) {
  return (
    <Tooltip text={label}>
      <AriaButton {...props} aria-label={label} className={buttonClass(variant, 'icon')}>
        <Icon size={16} aria-hidden />
      </AriaButton>
    </Tooltip>
  )
}
