'use client'

import { useState } from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { isShown, unequal, type Condition, type Differing } from '@/engines/compare/boxes'
import type { Rect } from '@/engines/preview/messages'
import { useBench } from '@/features/workspace/context'
import { differencesOf, Rows } from '@/features/workspace/differences'
import { elementName } from '@/features/workspace/preview'
import { Section } from '@/features/workspace/section'
import { MOST, useDiffering } from './use-differing'

const px = (value: number) => Math.round(value * 10) / 10

const warnings: Record<Condition, string> = {
  html: 'The HTML of the two sides is not the same. Only elements that are in both are compared.',
  size: 'The two previews are not the same size, so a difference may come from that.',
  scroll: 'One page cannot scroll as far as the other, so you see different parts of them.',
}

export function WhatDiffers({ plays }: { plays: boolean }) {
  const { stores } = useBench()
  const found = useDiffering()
  const htmlA = useStore(stores.a, (state) => state.measured?.html ?? '')
  const htmlB = useStore(stores.b!, (state) => state.measured?.html ?? '')
  const sameCss =
    useStore(stores.a, (state) => state.measured?.css) ===
    useStore(stores.b!, (state) => state.measured?.css)
  const [all, setAll] = useState(false)
  if (!found) return null
  const { a, b, boxes } = found
  const problems = unequal(a, b, { a: htmlA, b: htmlB })
  const rows = differencesOf(a, b)
  const moves = plays && !sameCss
  const shown = all ? boxes : boxes.slice(0, MOST)
  return (
    <Section title="What differs">
      {problems.map((one) => (
        <p key={one} className="mb-2 font-medium">
          {warnings[one]}
        </p>
      ))}
      {!problems.includes('html') && !problems.includes('size') && (
        <p className="mb-2 text-fg-2">
          Same HTML, same page around it, and both{' '}
          <span className="font-mono text-measure">
            {a.width} × {a.height}px
          </span>
          . Only the CSS can make a difference.
        </p>
      )}
      <p className="mb-2" role="status">
        {boxes.length === 0 ? (
          'Every element has the same place and size on both sides.'
        ) : (
          <>
            <span className="font-mono text-measure">{boxes.length}</span> of{' '}
            <span className="font-mono text-measure">{a.elements.length}</span> elements{' '}
            {boxes.length === 1 ? 'has' : 'have'} another place or size.
          </>
        )}
      </p>
      {boxes.length > 0 && (
        <table className="w-full table-fixed text-left">
          <thead className="text-fg-2">
            <tr>
              <th scope="col" className="font-medium">
                Element
              </th>
              <th scope="col" className="font-medium">
                A
              </th>
              <th scope="col" className="font-medium">
                B
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((box, index) => (
              <Box key={box.element.path} box={box} number={index < MOST ? index + 1 : undefined} />
            ))}
          </tbody>
        </table>
      )}
      {boxes.length > MOST && (
        <Button onPress={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${boxes.length}`}
        </Button>
      )}
      {boxes.length === 0 && moves && (
        <p className="mb-2">
          They only differ while something moves. Choose “Play again” above the previews.
        </p>
      )}
      {boxes.length === 0 && rows.length === 0 && !moves && (
        <p>The selected element also has the same styles.</p>
      )}
      {boxes.length === 0 && rows.length > 0 && (
        <>
          <p className="mb-1">These styles of the selected element are not the same:</p>
          <Rows rows={rows} />
        </>
      )}
    </Section>
  )
}

function Box({ box, number }: { box: Differing; number?: number }) {
  const { stores } = useBench()
  const { element, a, b, size, place } = box
  const hover = (hovered: string | null) => {
    for (const store of [stores.a, stores.b!]) store.setState({ hovered })
  }
  const cell = (rect: Rect) =>
    isShown(rect) ? (
      <>
        {size && (
          <span className="block">
            {px(rect.width)} × {px(rect.height)}px
          </span>
        )}
        {place && (
          <span className="block">
            at {px(rect.x)}, {px(rect.y)}
          </span>
        )}
      </>
    ) : (
      'not on the page'
    )
  return (
    <tr
      onPointerEnter={() => hover(element.path)}
      onPointerLeave={() => hover(null)}
      className="border-t border-line align-top"
    >
      <th scope="row" className="py-1.5 pr-2 font-normal wrap-anywhere">
        {number && <span className="mr-1.5 font-mono font-medium">{number}</span>}
        <code className="font-mono">{elementName(element)}</code>
        {element.text && <span className="block truncate text-fg-2">{element.text}</span>}
      </th>
      <td className="py-1.5 pr-2 font-mono text-measure">{cell(a)}</td>
      <td className="py-1.5 font-mono text-measure">{cell(b)}</td>
    </tr>
  )
}
