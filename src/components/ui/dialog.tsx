'use client'

import { X } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
} from 'react-aria-components'
import { IconButton } from './button'

type Props = {
  trigger: ReactElement
  title: string
  children: ReactNode
  actions?: (close: () => void) => ReactNode
}

/** Interrupts the learner, so use it only when they must decide something before continuing. */
export function Dialog({ trigger, title, children, actions }: Props) {
  return (
    <DialogTrigger>
      {trigger}
      <ModalOverlay
        isDismissable
        className="fixed inset-0 z-50 grid place-items-center bg-scrim p-4 transition-opacity data-entering:opacity-0 data-exiting:opacity-0"
      >
        <Modal className="max-h-full w-full max-w-md overflow-auto rounded-float border border-line bg-surface-1">
          <AriaDialog className="flex flex-col gap-3 p-4 outline-none">
            {({ close }) => (
              <>
                <div className="flex items-center justify-between gap-4">
                  <Heading slot="title" className="text-section font-semibold">
                    {title}
                  </Heading>
                  <IconButton icon={X} label="Close" onPress={close} />
                </div>
                <div className="text-fg-2">{children}</div>
                {actions && (
                  <div className="mt-2 flex flex-wrap justify-end gap-2">{actions(close)}</div>
                )}
              </>
            )}
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  )
}
