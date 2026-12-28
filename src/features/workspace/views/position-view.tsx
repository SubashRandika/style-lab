'use client'

import { usePreferences } from '@/stores/preferences'
import { useExperiment } from '../context'
import type { Position } from '@/engines/preview/messages'
import { Table, Value } from '../xray-parts'
import { Code, Name, Origin, Pick, px, SIDES, sizeOf, useSeen, ViewSection } from './shared'

export function PositionView() {
  const seen = useSeen('position')
  return (
    <ViewSection view="position" title="Position">
      {seen && <Found {...seen} />}
    </ViewSection>
  )
}

function Found(seen: Position) {
  const mode = usePreferences((state) => state.mode)
  const path = useExperiment((state) => state.measurement!.selected!.path)
  const { kind, float, block, offsets, home, rect, owner, sticky, others } = seen
  const outside = kind === 'absolute' || kind === 'fixed'
  const moved = home && [rect.x - home.x, rect.y - home.y]
  return (
    <>
      <p>
        <Name path={path} /> has <Code>position: {kind}</Code>. <Meaning {...seen} />
      </p>
      {outside && !owner.agrees && block && (
        <p className="mt-2">
          The box in the drawing is measured. Which element it belongs to could not be worked out.
        </p>
      )}
      {(offsets || (moved && !outside) || block) && <Origin measured />}
      {offsets && (
        <Table
          caption="From the edges of that box"
          columns={['Side', 'Distance']}
          rows={SIDES.map((side, index) => ({
            key: side,
            name: side,
            values: [px(offsets[index]!)],
          }))}
        />
      )}
      {moved && !outside && (
        <p className="mt-2">
          {moved.every((one) => Math.abs(one) < 0.5) ? (
            'It is exactly in its own place now.'
          ) : (
            <>
              It is <Value>{px(moved[0]!)}</Value> to the right of its own place and{' '}
              <Value>{px(moved[1]!)}</Value> below it.
            </>
          )}
        </p>
      )}
      {block && mode !== 'explorer' && (
        <p className="mt-2">
          The box is <Value>{sizeOf(block)}</Value>, and the element is{' '}
          <Value>{sizeOf(rect)}</Value>.
        </p>
      )}
      {sticky && mode !== 'explorer' && (
        <p className="mt-2">
          In the box around it, it has <Value>{px(sticky.travel.y)}</Value> to travel up and down,
          and <Value>{px(sticky.travel.x)}</Value> sideways.
        </p>
      )}
      {(outside || mode === 'engineer') && <Origin measured={false} />}
      {outside && owner.agrees && (
        <p>
          {owner.to === 'element' ? (
            <>
              Reason: <Pick path={owner.path} /> has <Code>{owner.why}</Code>.
            </>
          ) : (
            <>
              Reason: no element around it has{' '}
              {kind === 'absolute' && (
                <>
                  a <Code>position</Code> other than <Code>static</Code>, or{' '}
                </>
              )}
              something else that would hold it, such as a <Code>transform</Code>.
            </>
          )}
        </p>
      )}
      {mode === 'engineer' && (
        <p className="mt-2 text-fg-2">
          {outside
            ? 'The box is the closest one around the element that has a position (for absolute only), a transform, translate, rotate, scale or perspective, a filter or backdrop-filter, layout or paint containment, or a will-change that announces one of these. It reaches to the inside of the borders. In a grid it can be a single area.'
            : 'It stays in the flow, so its containing block is the content box of the closest block around it.'}
          {float && ' It floats, so lines of text next to it get shorter.'}
        </p>
      )}
      {others.length > 0 && mode !== 'explorer' && (
        <>
          <h4 className="mt-4 font-medium">Others that are out of the flow</h4>
          <ul>
            {others.map((one) => (
              <li key={one.path}>
                <Pick path={one.path} /> <Code>{one.kind}</Code>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function Meaning({ kind, owner, sticky }: Position) {
  if (kind === 'relative')
    return (
      <>
        It keeps its place on the page, and nothing around it notices when it moves. Absolute
        elements inside it are positioned against it.
      </>
    )
  if (kind === 'sticky' && sticky)
    return sticky.sides.length === 0 ? (
      <>
        It never sticks, because <Code>top</Code>, <Code>right</Code>, <Code>bottom</Code> and{' '}
        <Code>left</Code> are all <Code>auto</Code>. One of them has to say where.
      </>
    ) : (
      <>
        It scrolls along until it is at its distance from the {sticky.sides.join(' and ')} edge of{' '}
        {sticky.to === null ? 'the window' : <Pick path={sticky.to} />}. There it stays, for as long
        as the box around it is in view.{' '}
        {!sticky.scrolls &&
          `Now ${sticky.to === null ? 'the page' : 'that element'} has nothing to scroll, so it stays in its place.`}
      </>
    )
  if (kind === 'absolute' || kind === 'fixed')
    return (
      <>
        It is taken out of the flow: the others close the gap.{' '}
        {!owner.agrees ? null : owner.to === 'element' ? (
          <>
            Its place is counted from the box of <Pick path={owner.path} />
            {kind === 'fixed' && ', and not from the window'}.
          </>
        ) : owner.to === 'window' ? (
          'Its place is counted from the window, so it stays when the page scrolls.'
        ) : (
          'Its place is counted from the first screen of the page, so it scrolls away with it.'
        )}
      </>
    )
  return (
    <>
      The page decides where it is, inside <Name path={owner.path} />. <Code>top</Code> and{' '}
      <Code>left</Code> do nothing here.
    </>
  )
}
