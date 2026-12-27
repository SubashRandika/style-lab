'use client'

import type { ReactNode } from 'react'
import { besides, changeIn, isLevel, leftOver, sizeOf } from '@/engines/diagnostics/flex'
import type { Flex, FlexLine, Way } from '@/engines/preview/messages'
import { useExperiment } from './context'
import { elementName } from './preview'
import { Section } from './section'
import { Swatch, Value } from './xray-parts'

// The Flexbox X-Ray in words and numbers: everything it draws can be read here as well.

const WAYS: Record<Way, string> = {
  right: 'left to right',
  left: 'right to left',
  down: 'top to bottom',
  up: 'bottom to top',
}
const FREE = 'radial-gradient(currentColor 1px, transparent 1.4px) 0 0 / 4px 4px'
const GAP = 'repeating-linear-gradient(currentColor 0 1px, transparent 1px 3px)'
const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`.replace('-', '−'))

function Table({ caption, columns, rows }: { caption: string; columns: string[]; rows: Row[] }) {
  return (
    <table className="mt-3 w-full text-right">
      <caption className="text-left font-medium">{caption}</caption>
      <thead className="text-fg-2">
        <tr>
          {columns.map((name, index) => (
            <th
              key={name}
              scope="col"
              className={`font-normal ${index === 0 ? 'text-left' : 'pl-2'}`}
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, name, note, values }) => (
          <tr key={key} className="border-t border-line align-top">
            <th scope="row" className="py-1.5 text-left font-normal">
              {name}
              {note && <span className="block text-fg-2">{note}</span>}
            </th>
            {values.map((value, index) => (
              <td key={index} className="py-1.5 pl-2">
                <Value>{value}</Value>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
type Row = { key: string; name: ReactNode; note?: string; values: (string | number)[] }

export function FlexLayers() {
  const flex = useExperiment((state) => state.measurement?.flex)
  const container = useExperiment((state) => state.measurement?.container)
  const elements = useExperiment((state) => state.measurement?.elements)
  const nameOf = (path: string) => {
    const element = elements?.find((one) => one.path === path)
    return element ? element.text || elementName(element) : 'the page'
  }
  const element = elements?.find(({ path }) => path === container)
  const name = (
    <code className="font-mono text-fg">{element ? elementName(element) : 'the page'}</code>
  )
  return (
    <Section title="X-Ray">
      {flex ? (
        <>
          <p className="text-fg-2">How {name} arranges its items, measured in pixels.</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4">
            <dt>Main axis</dt>
            <dd>{WAYS[flex.main]}</dd>
            <dt>Cross axis</dt>
            <dd>{WAYS[flex.cross]}</dd>
          </dl>
          <p className="text-fg-2">
            The dashed arrows. They follow from your CSS, and the solid lines are measured.
          </p>
          {flex.loose && (
            <p className="mt-3">
              This container also holds loose text, or content from ::before or ::after. That is an
              item too, but there is no element to measure, so the space left over is not shown.
            </p>
          )}
          {flex.lines.map((line, index) => (
            <Line
              key={index}
              flex={flex}
              line={line}
              nameOf={nameOf}
              title={flex.lines.length > 1 ? `Line ${index + 1} of ${flex.lines.length}` : ''}
            />
          ))}
          <Gaps flex={flex} />
        </>
      ) : (
        <p>
          The items of {name} cannot be measured now. They are still moving, or they are turned or
          scaled, or there are none.
        </p>
      )}
    </Section>
  )
}

function Line({
  flex,
  line,
  title,
  nameOf,
}: {
  flex: Flex
  line: FlexLine
  title: string
  nameOf: (path: string) => string
}) {
  const [along, over] = isLevel(flex) ? ['Width', 'Height'] : ['Height', 'Width']
  const { room, across, items } = line
  const left = leftOver(flex, line)
  const auto = items.reduce((sum, item) => sum + item.auto, 0)
  return (
    <div className="mt-4">
      {title && <h4 className="font-medium text-flex-line">{title}</h4>}
      {room !== null && (
        <p>
          {room < 0 ? (
            <>
              Before shrinking, the items need <Value>{`${-room}px`}</Value> more than there is.
            </>
          ) : (
            <>
              Before growing, <Value>{`${room}px`}</Value> is left over.
            </>
          )}
        </p>
      )}
      <Table
        caption={`${along}, along the main axis`}
        columns={['Item', 'Start', 'Change', 'On screen']}
        rows={items.map((item) => ({
          key: item.path,
          name: nameOf(item.path),
          note:
            item.held === 'min'
              ? 'Cannot get smaller'
              : item.held === 'max'
                ? 'Cannot get larger'
                : undefined,
          values: [item.base, signed(changeIn(flex, item)), sizeOf(flex, item)],
        }))}
      />
      {left !== null && (
        <p className="mt-2">
          <Swatch color="text-flex-free" pattern={FREE} />
          {left < 0 ? (
            <>
              The items stick out by <Value>{`${-left}px`}</Value>.
            </>
          ) : (
            <>
              Still free: <Value>{`${left}px`}</Value>.
            </>
          )}
          {auto > 0 && (
            <>
              {' '}
              Auto margins took <Value>{`${auto}px`}</Value>.
            </>
          )}
        </p>
      )}
      {across ? (
        <>
          <Table
            caption={`${over}, across the line`}
            columns={['Item', 'Before', 'Size', 'After']}
            rows={items.map((item) => {
              const [before, after] = besides(flex, item, across)
              const size = item.rect[isLevel(flex) ? 'height' : 'width']
              return {
                key: item.path,
                name: nameOf(item.path),
                values: [before!, size, after!],
              }
            })}
          />
          <p className="mt-2">
            <Swatch color="text-flex-line" />
            The line itself is <Value>{`${across.size}px`}</Value> {isLevel(flex) ? 'tall' : 'wide'}
            .
          </p>
        </>
      ) : (
        <p className="mt-2 text-fg-2">
          These items share a baseline. The browser does not say where such a line starts and ends
          when there can be several.
        </p>
      )}
    </div>
  )
}

function Gaps({ flex: { gap, lineGap, lines } }: { flex: Flex }) {
  return (
    <p className="mt-4">
      <Swatch color="text-flex-gap" pattern={GAP} />
      {gap === null ? (
        'The gap mixes units, so its size is not shown.'
      ) : (
        <>
          Gap between items: <Value>{`${gap}px`}</Value>.
        </>
      )}
      {lines.length > 1 && lineGap !== null && (
        <>
          {' '}
          Between lines: <Value>{`${lineGap}px`}</Value>.
        </>
      )}
    </p>
  )
}
