'use client'

import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { PropertyInfo } from '@/content/experiments/schema'
import { BenchContext, useBench } from '@/features/workspace/context'
import { ControlGroup, PropertyControl } from '@/features/workspace/controls'

const Outcome = lazy(() =>
  import('@/features/workspace/outcome').then((file) => ({ default: file.Outcome })),
)

export type AroundControl = ComponentType<{ info: PropertyInfo; children: ReactNode }>
const Plain: AroundControl = ({ children }) => children

/** The control of one property for the selected element. What it does is told below the preview. */
export function Changing({
  info,
  all,
  Around = Plain,
  before,
  children,
}: {
  info: PropertyInfo
  all: PropertyInfo[]
  /** Around the control and the outcome. */
  Around?: AroundControl
  before?: ReactNode
  children?: ReactNode
}) {
  const bench = useBench()
  return (
    <BenchContext value={{ ...bench, properties: [info, ...all.filter((one) => one !== info)] }}>
      <Around info={info}>
        {before}
        <ControlGroup>
          <PropertyControl info={info} main />
        </ControlGroup>
        {children}
        <Suspense>{bench.slot && createPortal(<Outcome />, bench.slot)}</Suspense>
      </Around>
    </BenchContext>
  )
}
