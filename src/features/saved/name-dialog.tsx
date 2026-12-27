'use client'

import { useId, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'

/** Asks for a name. Native parts only, because the list of saved work is on a reading page. */
export function NameDialog({
  trigger,
  title,
  initial = '',
  action,
  onName,
}: {
  trigger: ReactNode
  title: string
  initial?: string
  /** Text of the button that saves. */
  action: string
  onName: (name: string) => void
}) {
  const id = useId()
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')
  const submit = (close: () => void) => {
    if (!name.trim()) return setError('Type a name first.')
    setError('')
    onName(name.trim())
    close()
  }
  return (
    <Dialog
      trigger={trigger}
      title={title}
      actions={(close) => (
        <>
          <Button onPress={close}>Cancel</Button>
          <Button variant="primary" onPress={() => submit(close)}>
            {action}
          </Button>
        </>
      )}
    >
      {(close) => (
        <div className="flex flex-col gap-1 text-fg">
          <label htmlFor={id}>Name</label>
          <input
            id={id}
            // The browser's own attribute: showModal() moves focus to it, and React's prop does not set it.
            ref={(input) => input?.setAttribute('autofocus', '')}
            value={name}
            maxLength={80}
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && submit(close)}
            className="min-h-8 w-full rounded-control border border-control bg-bg px-2.5 hover:border-fg-2 aria-invalid:border-error pointer-coarse:min-h-11"
          />
          {error && (
            <p id={`${id}-error`} role="alert" className="text-error">
              {error}
            </p>
          )}
        </div>
      )}
    </Dialog>
  )
}
