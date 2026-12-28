'use client'

import { memo } from 'react'
import { Switch } from '@/components/ui/switch'
import { setPart, usePreferences } from '@/stores/preferences'
import type { Drawing } from '../drawings'
import { DASHED, FREE, GAP, Swatch } from '../xray-parts'

const HATCH = 'repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 4px)'
const BACK = 'repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 4px)'
const SOLID = 'linear-gradient(currentColor, currentColor)'

type Part = [name: string, label: string, color: string, pattern?: string]

/** What each drawing is made of. The names are those that the scripts in the preview use. */
export const PARTS: Record<Drawing, Part[]> = {
  box: [
    ['margin', 'Margin', 'text-box-margin', HATCH],
    ['border', 'Border', 'text-box-border', SOLID],
    ['padding', 'Padding', 'text-box-padding', BACK],
    ['content', 'Content', 'text-box-content'],
  ],
  flex: [
    ['lines', 'Lines', 'text-flex-line'],
    ['gap', 'Gaps', 'text-flex-gap', GAP],
    ['free', 'Free space', 'text-flex-free', FREE],
    ['margin', 'Margins', 'text-box-margin', HATCH],
    ['sizes', 'Sizes of the items', 'text-box-content', SOLID],
    ['axes', 'Axes', 'text-fg', DASHED],
  ],
  grid: [
    ['tracks', 'Edges of the tracks', 'text-flex-line'],
    ['numbers', 'Line numbers and sizes', 'text-flex-line', SOLID],
    ['areas', 'Named areas', 'text-flex-line'],
    ['gap', 'Gaps', 'text-flex-gap', GAP],
    ['free', 'Free space', 'text-flex-free', FREE],
    ['margin', 'Margins', 'text-box-margin', HATCH],
  ],
  position: [
    ['block', 'The box it is positioned against', 'text-flex-line'],
    ['place', 'Its place without position', 'text-fg', FREE],
    ['offsets', 'Distances', 'text-box-content', SOLID],
  ],
  stacking: [
    ['contexts', 'Stacking contexts, numbered as in the list', 'text-flex-line', DASHED],
    ['rival', 'What it overlaps', 'text-box-content'],
  ],
  cascade: [],
  overflow: [
    ['edge', 'Where the box ends', 'text-box-content'],
    ['out', 'What sticks out', 'text-flex-line', HATCH],
    ['scroll', 'Which way it scrolls', 'text-box-content', SOLID],
  ],
  responsive: [
    ['page', 'Width of the page', 'text-box-content', SOLID],
    ['breakpoints', 'Widths where a media query changes', 'text-fg', DASHED],
    ['containers', 'Containers', 'text-flex-line'],
  ],
}

/** Explains the drawing, and turns single parts of it off. A new measurement changes nothing here. */
export const Legend = memo(function Legend({ of }: { of: Drawing }) {
  const hidden = usePreferences((state) => state.hidden)
  const parts = PARTS[of]
  if (parts.length === 0) return null
  return (
    <fieldset className="mt-4 min-w-0">
      <legend className="font-medium">In the drawing</legend>
      <ul>
        {parts.map(([name, label, color, pattern]) => (
          <li key={name} className="flex items-center">
            <Swatch color={color} pattern={pattern} />
            <Switch
              isSelected={!hidden.includes(`${of}:${name}`)}
              onChange={(on) => setPart(`${of}:${name}`, on)}
            >
              {label}
            </Switch>
          </li>
        ))}
      </ul>
    </fieldset>
  )
})
