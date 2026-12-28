import { useEffect, useRef } from 'react'

/** Keeps the focus usable after a change that moves, removes or turns off the button that had it. */
export function useNextFocus() {
  const box = useRef<HTMLDivElement>(null)
  const wanted = useRef<string[]>([])
  useEffect(() => {
    for (const label of wanted.current) {
      const button = [...(box.current?.querySelectorAll('button') ?? [])].find(
        (one) => (one.getAttribute('aria-label') ?? one.textContent) === label && !one.disabled,
      )
      if (!button) continue
      button.focus()
      break
    }
    wanted.current = []
  })
  return {
    box,
    /** Labels of buttons. After the change, the first one that can be used gets the focus. */
    focusNext: (...labels: string[]) => {
      wanted.current = labels
    },
  }
}
