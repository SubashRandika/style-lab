'use client'

import { memo } from 'react'
import { useBench, useExperiment, usePick } from '@/features/workspace/context'
import { elementName } from '@/features/workspace/preview'
import type { FrameElement } from '@/engines/preview/messages'

const levelOf = (path: string) => path.split('.').length

/** The elements inside each other, as the browser has them. One choice, moved with the arrow keys. */
export function ElementTree() {
  const elements = useExperiment((state) => state.measurement?.elements)
  // At once, and not when the preview has answered: the browser unchecks a radio button that waits.
  const now = useExperiment(({ selected, measurement }) =>
    measurement?.elements.some(({ path }) => path === selected)
      ? selected
      : measurement?.selected?.path,
  )
  return (
    <div
      role="radiogroup"
      aria-label="Elements"
      className="max-h-64 overflow-auto rounded-control border border-line py-1"
    >
      {elements?.map((element) => (
        <Row key={element.path} element={element} isSelected={element.path === now} />
      ))}
    </div>
  )
}

type RowProps = { element: FrameElement; isSelected: boolean }

const Row = memo(function Row({ element, isSelected }: RowProps) {
  const { store } = useBench()
  const pick = usePick()
  const { path, text } = element
  const hover = (hovered: string | null) => store.setState({ hovered })
  return (
    <label
      onPointerEnter={() => hover(path)}
      onPointerLeave={() => hover(null)}
      style={{ paddingLeft: `${levelOf(path) * 0.75}rem` }}
      className="group/row relative flex min-h-7 cursor-pointer items-center gap-2 whitespace-nowrap pr-3 border-2 border-transparent hover:bg-surface-2 has-checked:border-on-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-fg pointer-coarse:min-h-11"
    >
      <input
        type="radio"
        name="element"
        checked={isSelected}
        onChange={() => pick(path)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
      <span className="sr-only">Level {levelOf(path)}: </span>
      <code className="font-mono">{elementName(element)}</code>
      {text && (
        <span className="truncate text-fg-2 group-has-checked/row:text-on-accent">{text}</span>
      )}
    </label>
  )
})
