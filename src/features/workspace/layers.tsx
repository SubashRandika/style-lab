'use client'

import type { ComponentType } from 'react'
import { readValue } from '@/engines/css/source'
import type { Measured, Undrawable } from '@/engines/preview/messages'
import { useBench, useExperiment, useSource } from './context'
import { elementName } from './preview'
import { drawingOf, type Drawing } from './drawings'
import { FlexLayers } from './flex-layers'
import { GridLayers } from './grid-layers'
import { Section } from './section'
import { CascadeView } from './views/cascade-view'
import { Legend } from './views/legend'
import { OverflowView } from './views/overflow-view'
import { PositionView } from './views/position-view'
import { ResponsiveView } from './views/responsive-view'
import { StackingView } from './views/stacking-view'
import { Swatch, Value } from './xray-parts'

// The X-Ray in words and numbers: everything it draws can be read here as well.

const REASONS: Record<Undrawable, string> = {
  none: 'This element has no box on the page, so there are no layers to show.',
  split:
    'This box is split into several pieces, for example over two lines of text. Its layers are not one rectangle inside another, so only an outline is drawn.',
  turned:
    'This element, or one around it, is turned or scaled. Its size on screen is no longer the sum of its layers, so only an outline is drawn.',
  table:
    'This is part of a table. The table shares out space and borders between its cells, so only an outline is drawn.',
}

/** The same patterns as in the preview, so that nobody has to tell the layers apart by colour. */
const LAYERS = [
  [
    'margin',
    'text-box-margin',
    'repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 4px)',
  ],
  ['border', 'text-box-border', 'linear-gradient(currentColor, currentColor)'],
  [
    'padding',
    'text-box-padding',
    'repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 4px)',
  ],
] as const

const round = (value: number) => Math.round(value * 100) / 100

export function XRay() {
  const { view } = useBench()
  const layout = useExperiment((state) => state.measurement?.layout)
  const View = VIEWS[drawingOf(view, layout)]
  return <View />
}
const VIEWS: Record<Drawing, ComponentType> = {
  box: Layers,
  flex: FlexLayers,
  grid: GridLayers,
  position: PositionView,
  stacking: StackingView,
  cascade: CascadeView,
  overflow: OverflowView,
  responsive: ResponsiveView,
}

function Layers() {
  const measurement = useExperiment((state) => state.measurement)
  const box = measurement?.selected
  if (!box) return null
  const element = measurement.elements.find(({ path }) => path === box.path)
  return (
    <Section title="X-Ray">
      <p className="mb-3 text-fg-2">
        The layers of{' '}
        <code className="font-mono text-fg">{element ? elementName(element) : 'the page'}</code>,
        measured in pixels.
      </p>
      {box.undrawable ? (
        <p>{REASONS[box.undrawable]}</p>
      ) : (
        <>
          <table className="w-full text-right">
            <thead className="text-fg-2">
              <tr>
                <th scope="col" className="text-left font-normal">
                  Layer
                </th>
                {['Top', 'Right', 'Bottom', 'Left'].map((side) => (
                  <th key={side} scope="col" className="pl-2 font-normal">
                    {side}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LAYERS.map(([name, color, pattern]) => (
                <tr key={name} className="border-t border-line">
                  <th scope="row" className="py-1.5 text-left font-normal">
                    <Swatch color={color} pattern={pattern} />
                    {name}
                  </th>
                  {box[name].map((size, side) => (
                    <td key={side} className="pl-2">
                      <Value>{size}</Value>
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line">
                <th scope="row" className="py-1.5 text-left font-normal">
                  <Swatch color="text-box-content" />
                  content
                </th>
                <td colSpan={4}>
                  <Value>{`${box.content.width} × ${box.content.height}`}</Value>
                </td>
              </tr>
            </tbody>
          </table>
          {box.margin.some((size) => size < 0) && (
            <p className="mt-3 text-fg-2">
              A negative margin takes space away, so its edge is inside the box.
            </p>
          )}
          <Sum box={box} axis="width" isTarget={box.path === measurement.target?.path} />
          <Sum box={box} axis="height" isTarget={box.path === measurement.target?.path} />
          <Legend of="box" />
        </>
      )}
    </Section>
  )
}

/** How one size on screen is made up, and which part of it the learner's own value sets. */
function Sum({
  box,
  axis,
  isTarget,
}: {
  box: Measured
  axis: 'width' | 'height'
  isTarget: boolean
}) {
  const target = useExperiment((state) => state.target)
  const { css } = useSource()
  const [first, last] = axis === 'width' ? ([3, 1] as const) : ([0, 2] as const)
  const sides = (name: 'padding' | 'border') => box[name][first] + box[name][last]
  const total = box.rect[axis]
  const scrollbar = round(total - box.content[axis] - sides('padding') - sides('border'))
  const parts: [string, number][] = [
    ['content', box.content[axis]],
    ['padding', sides('padding')],
    ['border', sides('border')],
    ['scrollbar', scrollbar],
  ]
  return (
    <div className="mt-4">
      <h4 className="font-medium">{axis === 'width' ? 'Width' : 'Height'} on screen</h4>
      <p>
        {parts
          .filter(([, size], index) => index === 0 || size > 0.05)
          .map(([name, size], index) => (
            <span key={name}>
              {index > 0 && ' + '}
              {name} <Value>{round(size)}</Value>
            </span>
          ))}
        {' = '}
        <Value>{`${total}px`}</Value>
      </p>
      {isTarget && box.computed.display !== 'inline' && (
        <p className="text-fg-2">
          <Declared
            axis={axis}
            value={readValue(css, target, axis)}
            sizing={box.computed['box-sizing'] ?? ''}
          />
        </p>
      )}
    </div>
  )
}

const BY_BROWSER = /^(auto|min-content|max-content|fit-content|stretch|-.*)$/

function Declared({ axis, value, sizing }: { axis: string; value?: string; sizing: string }) {
  if (!value) return `Your CSS sets no ${axis}, so the browser works it out.`
  const declared = (
    <code className="font-mono text-fg">
      {axis}: {value}
    </code>
  )
  if (BY_BROWSER.test(value)) return <>{declared} leaves it to the browser to work out.</>
  return sizing === 'border-box' ? (
    <>{declared} covers everything up to the border. The content gets what is left.</>
  ) : (
    <>{declared} covers only the content. Padding and border are added to it.</>
  )
}
