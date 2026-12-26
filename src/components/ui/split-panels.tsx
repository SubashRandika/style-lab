'use client'

import { Minus, PanelRightClose, PanelRightOpen, Plus } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Group, Panel, Separator, type PanelImperativeHandle } from 'react-resizable-panels'
import { IconButton } from './button'

type Props = {
  main: ReactNode
  side: ReactNode
  /** Names the side panel in button labels, for example "inspector". */
  sideName: string
}

const STEP = 10
const MIN = 20
const MAX = 60

/** The edge can be dragged, moved with arrow keys, or changed with buttons, so dragging is never required. */
export function SplitPanels({ main, side, sideName }: Props) {
  const panel = useRef<PanelImperativeHandle>(null)
  const [size, setSize] = useState(35)
  const hidden = size === 0
  const nudge = (by: number) => panel.current?.resize(`${Math.min(MAX, Math.max(MIN, size + by))}%`)

  return (
    <Group orientation="horizontal" className="border border-line">
      <Panel minSize={`${100 - MAX}%`}>
        <div className="flex h-full flex-col">
          <div
            role="group"
            aria-label={`${sideName} size`}
            className="flex justify-end border-b border-line p-1"
          >
            <IconButton
              icon={Minus}
              label={`Make ${sideName} narrower`}
              onPress={() => nudge(-STEP)}
              isDisabled={size <= MIN}
            />
            <IconButton
              icon={Plus}
              label={`Make ${sideName} wider`}
              onPress={() => nudge(STEP)}
              isDisabled={hidden || size >= MAX}
            />
            <IconButton
              icon={hidden ? PanelRightOpen : PanelRightClose}
              label={hidden ? `Show ${sideName}` : `Hide ${sideName}`}
              onPress={() => (hidden ? panel.current?.expand() : panel.current?.collapse())}
            />
          </div>
          <div className="min-h-0 flex-1 overflow-auto">{main}</div>
        </div>
      </Panel>
      <Separator
        aria-label={`Resize ${sideName}`}
        className="w-1 bg-line transition-colors hover:bg-accent focus-visible:bg-accent"
      />
      <Panel
        panelRef={panel}
        collapsible
        defaultSize="35%"
        minSize={`${MIN}%`}
        maxSize={`${MAX}%`}
        onResize={(next) => setSize(Math.round(next.asPercentage))}
      >
        {/* A hidden panel must not keep focusable content. */}
        <div className="h-full overflow-auto" inert={hidden}>
          {side}
        </div>
      </Panel>
    </Group>
  )
}
