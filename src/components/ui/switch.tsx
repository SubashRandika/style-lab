'use client'

import { Switch as AriaSwitch, type SwitchProps } from 'react-aria-components'

type Props = Omit<SwitchProps, 'className' | 'style' | 'children'> & { children: string }

/** For settings that apply immediately. The knob position shows the state without relying on colour. */
export function Switch({ children, ...props }: Props) {
  return (
    <AriaSwitch
      {...props}
      className="group inline-flex min-h-8 cursor-pointer items-center gap-2.5 rounded-control data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:min-h-11"
    >
      <span className="flex h-5 w-9 items-center rounded-full border border-control bg-bg p-0.5 transition-colors group-data-hovered:border-fg-2 group-data-selected:border-accent group-data-selected:bg-accent">
        <span className="size-3.5 rounded-full bg-control transition-transform group-data-selected:translate-x-4 group-data-selected:bg-on-accent" />
      </span>
      {children}
    </AriaSwitch>
  )
}
