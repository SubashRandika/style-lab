'use client'

import {
  Minus,
  PanelBottomClose,
  PanelBottomOpen,
  PanelRightClose,
  PanelRightOpen,
  Plus,
} from 'lucide-react'
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { IconButton } from './icon-button'

type Props = {
  main: ReactNode
  side: ReactNode
  /** Heading of the side panel. Its lower-case form names the buttons, as in "Hide inspector". */
  title: string
  /** Where the side panel sits. */
  position: 'right' | 'bottom'
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Share of the available space, in percent. */
  size: number
  onSizeChange: (size: number) => void
}

const STEP = 10
const KEY_STEP = 5
const MIN = 20
const MAX = 60
const clamp = (size: number) => Math.round(Math.min(MAX, Math.max(MIN, size)))

/**
 * The edge can be dragged, moved with arrow keys, or changed with buttons, so dragging is never
 * required. A closed panel shrinks to a strip that keeps its button in reach. On narrow screens the
 * panels stack (see .split in globals.css) and only opening and closing remain.
 */
export function SplitPanels({
  main,
  side,
  title,
  position,
  open,
  onOpenChange,
  size,
  onSizeChange,
}: Props) {
  const id = useId()
  const [dragged, setDragged] = useState<number>()
  /** The last position, which may not be drawn yet when the pointer is released. */
  const latest = useRef<number>(undefined)
  const name = title.toLowerCase()
  const right = position === 'right'
  const [smaller, larger] = right ? ['narrower', 'wider'] : ['shorter', 'taller']
  const HideIcon = right ? PanelRightClose : PanelBottomClose
  const ShowIcon = right ? PanelRightOpen : PanelBottomOpen

  const shown = dragged ?? size

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    latest.current = undefined
    if (open) setDragged(size)
  }
  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const {
      right: x,
      bottom: y,
      width,
      height,
    } = event.currentTarget.parentElement!.getBoundingClientRect()
    const next = right ? (x - event.clientX) / width : (y - event.clientY) / height
    // Dragged well below its smallest size, the panel closes; pulled out again, it opens.
    if (next * 100 < MIN / 2 === open) onOpenChange(!open)
    latest.current = clamp(next * 100)
    setDragged(latest.current)
  }
  function onPointerEnd() {
    if (latest.current !== undefined && open) onSizeChange(latest.current)
    latest.current = undefined
    setDragged(undefined)
  }
  function onKeyDown(event: KeyboardEvent) {
    const change = {
      [right ? 'ArrowLeft' : 'ArrowUp']: size + KEY_STEP,
      [right ? 'ArrowRight' : 'ArrowDown']: size - KEY_STEP,
      Home: MAX,
      End: MIN,
    }[event.key]
    if (event.key === 'Enter') onOpenChange(!open)
    else if (change !== undefined && open) onSizeChange(clamp(change))
    else return
    event.preventDefault()
  }

  return (
    <div
      className={`split ${right ? 'split-right' : 'split-bottom'}`}
      style={{ '--side': open ? `${shown}%` : '3rem' } as CSSProperties}
    >
      <div id={id} className="split-main min-h-0 min-w-0">
        {main}
      </div>
      {/* Its position is the share the main panel has, which grows to the right or downwards. */}
      <div
        role="separator"
        tabIndex={0}
        aria-label={`Resize ${name}`}
        aria-orientation={right ? 'vertical' : 'horizontal'}
        aria-controls={id}
        aria-valuemin={100 - MAX}
        aria-valuemax={100}
        aria-valuenow={open ? 100 - shown : 100}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className={`relative touch-none bg-line transition-colors before:absolute hover:bg-accent focus-visible:bg-accent max-md:hidden ${right ? 'cursor-col-resize before:inset-y-0 before:-inset-x-1' : 'cursor-row-resize before:inset-x-0 before:-inset-y-1'}`}
      />
      <section
        aria-label={title}
        className="flex min-h-0 min-w-0 flex-col max-md:border-t max-md:border-line"
      >
        <header
          className={`flex min-h-12 shrink-0 flex-wrap items-center gap-1 p-0.5 ${open ? 'pl-4' : right ? 'justify-center max-md:justify-between max-md:pl-4' : 'pl-4'}`}
        >
          <h2 className={`mr-auto font-semibold ${!open && right ? 'md:sr-only' : ''}`}>{title}</h2>
          {open && (
            <div className="flex max-md:hidden">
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
            </div>
          )}
          <IconButton
            icon={open ? HideIcon : ShowIcon}
            label={`${open ? 'Hide' : 'Show'} ${name}`}
            onPress={() => onOpenChange(!open)}
          />
        </header>
        {/* Focusable so that the keyboard can scroll text that has no controls in it. */}
        <div
          role="group"
          aria-label={`${title} content`}
          tabIndex={0}
          hidden={!open}
          className="min-h-0 flex-1 overflow-auto -outline-offset-2"
        >
          {side}
        </div>
      </section>
    </div>
  )
}
