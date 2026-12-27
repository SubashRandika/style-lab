'use client'

import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Button } from './button'
import { frameIconClass } from './button-class'

type Props = {
  /** Text of the button that opens the dialog. */
  trigger: ReactNode
  title: string
  children: ReactNode | ((close: () => void) => ReactNode)
  actions?: (close: () => void) => ReactNode
}

/**
 * Interrupts the learner, so use it only when they must decide something before continuing.
 * The browser's own modal keeps focus inside, closes on Escape and returns focus to the button.
 */
export function Dialog({ trigger, title, children, actions }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  return (
    <>
      <Button onPress={() => setOpen(true)}>{trigger}</Button>
      {/* Clicking outside is a shortcut only: Escape and the Close button do the same. */}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={close}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md overflow-auto rounded-float border border-line bg-surface-1 text-fg backdrop:bg-scrim"
      >
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-section font-semibold">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Close"
              title="Close"
              onClick={close}
              className={frameIconClass}
            >
              <X size={16} aria-hidden />
            </button>
          </div>
          <div className="text-fg-2">
            {typeof children === 'function' ? children(close) : children}
          </div>
          {actions && <div className="mt-2 flex flex-wrap justify-end gap-2">{actions(close)}</div>}
        </div>
      </dialog>
    </>
  )
}
