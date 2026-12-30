'use client'

import { Minus, Plus } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { IconButton } from './icon-button'

type Position = 'left' | 'bottom'

type Props = {
  /** What it resizes, as in "Resize inspector". */
  name: string
  /** Where the panel that it resizes sits. */
  position: Position
  /** The id of that panel. */
  controls: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** In percent: of the element around both for a panel on the left, of the window for one at the bottom. */
  size: number
  onSizeChange: (size: number) => void
  className?: string
}

const STEP = 10
const KEY_STEP = 5
const MIN = 20
const MAX = 60
const clamp = (size: number) => Math.round(Math.min(MAX, Math.max(MIN, size)))

/**
 * The movable edge of a panel. It can be dragged or moved with arrow keys, and EdgeButtons do the
 * same, so dragging is never required. While it is dragged, its parent has the size as --left or
 * --bottom, so that nothing else has to be drawn again for every movement. That parent has to be
 * the element that uses them, and for a panel on the left the one that the size is a share of.
 */
export function Edge({
  name,
  position,
  controls,
  open,
  onOpenChange,
  size,
  onSizeChange,
  className = '',
}: Props) {
  const [dragged, setDragged] = useState<number>()
  /** Where the drag began, and the last size, which may not be drawn yet when it ends. */
  const drag = useRef<{ from: number; size: number; last?: number }>(null)
  const left = position === 'left'
  const shown = dragged ?? size

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { from: left ? event.clientX : event.clientY, size: open ? size : 0 }
  }
  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const around = event.currentTarget.parentElement!
    const { from, size: start } = drag.current
    const moved = left
      ? (event.clientX - from) / around.getBoundingClientRect().width
      : (from - event.clientY) / innerHeight
    const next = start + moved * 100
    // Dragged well below its smallest size, the panel closes; pulled out again, it opens.
    if (next < MIN / 2 === open) onOpenChange(!open)
    drag.current.last = clamp(next)
    around.style.setProperty(`--${position}`, `${clamp(next)}`)
    setDragged(clamp(next))
  }
  function onPointerEnd(event: PointerEvent<HTMLElement>) {
    if (drag.current?.last !== undefined) {
      if (open) onSizeChange(drag.current.last)
      // Closed by the drag, so it opens again with the size from before.
      else event.currentTarget.parentElement!.style.setProperty(`--${position}`, `${size}`)
    }
    drag.current = null
    setDragged(undefined)
  }
  function onKeyDown(event: KeyboardEvent) {
    const change = {
      [left ? 'ArrowRight' : 'ArrowUp']: size + KEY_STEP,
      [left ? 'ArrowLeft' : 'ArrowDown']: size - KEY_STEP,
      Home: left ? MIN : MAX,
      End: left ? MAX : MIN,
    }[event.key]
    if (event.key === 'Enter') onOpenChange(!open)
    else if (change !== undefined && open) onSizeChange(clamp(change))
    else return
    event.preventDefault()
  }

  return (
    // Its position is the share of what is on its left or above it.
    <div
      role="separator"
      tabIndex={0}
      aria-label={`Resize ${name}`}
      aria-orientation={left ? 'vertical' : 'horizontal'}
      aria-controls={controls}
      aria-valuemin={left ? 0 : 100 - MAX}
      aria-valuemax={left ? MAX : 100}
      aria-valuenow={left ? (open ? shown : 0) : open ? 100 - shown : 100}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      className={`group relative grid touch-none place-items-center before:absolute ${left ? 'h-full cursor-col-resize before:inset-y-0 before:-inset-x-2.5' : 'w-full cursor-row-resize before:inset-x-0 before:-inset-y-2.5'} ${className}`}
    >
      <span
        className={`drawn rounded-full bg-control transition-colors group-hover:bg-fg ${left ? 'h-12 w-1' : 'h-1 w-12'}`}
      />
    </div>
  )
}

export function EdgeButtons({
  name,
  position,
  size,
  onSizeChange,
}: Pick<Props, 'name' | 'position' | 'size' | 'onSizeChange'>) {
  const [smaller, larger] = position === 'left' ? ['narrower', 'wider'] : ['shorter', 'taller']
  return (
    <>
      <IconButton
        icon={Minus}
        label={`Make ${name} ${smaller}`}
        onPress={() => onSizeChange(Math.max(MIN, size - STEP))}
        isDisabled={size <= MIN}
      />
      <IconButton
        icon={Plus}
        label={`Make ${name} ${larger}`}
        onPress={() => onSizeChange(Math.min(MAX, size + STEP))}
        isDisabled={size >= MAX}
      />
    </>
  )
}
