'use client'

import {
  Minus,
  PanelBottomClose,
  PanelBottomOpen,
  PanelRightClose,
  PanelRightOpen,
  Plus,
} from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Group, Panel, Separator, type PanelImperativeHandle } from 'react-resizable-panels'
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
const MIN = 20
const MAX = 60

/**
 * The edge can be dragged, moved with arrow keys, or changed with buttons, so dragging is never
 * required. A closed panel shrinks to a strip that keeps its button in reach. On narrow screens the
 * panels stack (see .stackable in globals.css) and only opening and closing remain.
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
  const panel = useRef<PanelImperativeHandle>(null)
  const name = title.toLowerCase()
  const right = position === 'right'
  const [smaller, larger] = right ? ['narrower', 'wider'] : ['shorter', 'taller']
  const HideIcon = right ? PanelRightClose : PanelBottomClose
  const ShowIcon = right ? PanelRightOpen : PanelBottomOpen

  useEffect(() => {
    const handle = panel.current
    if (!handle) return
    if (!open) handle.collapse()
    else if (handle.isCollapsed() || Math.abs(handle.getSize().asPercentage - size) >= 1)
      handle.resize(`${size}%`)
  }, [open, size])

  return (
    <Group
      className="stackable"
      orientation={right ? 'horizontal' : 'vertical'}
      onLayoutChanged={(_, { isUserInteraction }) => {
        const handle = panel.current
        if (!isUserInteraction || !handle) return
        const collapsed = handle.isCollapsed()
        if (collapsed === open) onOpenChange(!collapsed)
        if (!collapsed) onSizeChange(Math.round(handle.getSize().asPercentage))
      }}
    >
      <Panel minSize={`${100 - MAX}%`}>{main}</Panel>
      <Separator
        aria-label={`Resize ${name}`}
        className={`bg-line transition-colors hover:bg-accent focus-visible:bg-accent ${right ? 'w-1' : 'h-1'}`}
      />
      <Panel
        panelRef={panel}
        collapsible
        collapsedSize="48px"
        defaultSize={open ? `${size}%` : '48px'}
        minSize={`${MIN}%`}
        maxSize={`${MAX}%`}
      >
        <section
          aria-label={title}
          className="flex h-full min-h-0 flex-col max-md:border-t max-md:border-line"
        >
          <header
            className={`flex min-h-12 shrink-0 items-center gap-1 p-0.5 ${open ? 'pl-4' : right ? 'justify-center max-md:justify-between max-md:pl-4' : 'pl-4'}`}
          >
            <h2 className={`mr-auto font-semibold ${!open && right ? 'md:sr-only' : ''}`}>
              {title}
            </h2>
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
      </Panel>
    </Group>
  )
}
