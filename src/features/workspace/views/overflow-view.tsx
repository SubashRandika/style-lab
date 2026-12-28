'use client'

import type { Overflow, Sides } from '@/engines/preview/messages'
import { usePreferences } from '@/stores/preferences'
import { useExperiment } from '../context'
import { Table, Value } from '../xray-parts'
import { Code, Name, Origin, Pick, px, SIDES, sizeOf, useSeen, ViewSection } from './shared'

export function OverflowView() {
  const seen = useSeen('overflow')
  return (
    <ViewSection view="overflow" title="Overflow">
      {seen && <Found {...seen} />}
    </ViewSection>
  )
}

/** Only the sides where there is something, such as "100px on the right". */
const sidesOf = (by: Sides) =>
  by
    .flatMap((size, side) =>
      size > 0 ? [`${px(size)} ${['above', 'on the right', 'below', 'on the left'][side]}`] : [],
    )
    .join(' and ')

function Found({ x, y, cuts, box, size, room, out, more, cut, text, page }: Overflow) {
  const mode = usePreferences((state) => state.mode)
  const path = useExperiment((state) => state.measurement!.selected!.path)
  const scrolls = room.some((one) => one > 0)
  const sticks = out.length > 0 || text
  const [across, down] = cuts
  return (
    <>
      <Origin measured />
      <p>
        {!sticks ? (
          <>
            Everything in <Name path={path} /> fits.
          </>
        ) : (
          <>
            {text ? (
              <>
                The text of <Name path={path} /> is larger than its box.
              </>
            ) : (
              <>
                Something in <Name path={path} /> sticks out of it.
              </>
            )}{' '}
            {scrolls
              ? `Someone can scroll to it: ${SIDES.flatMap((side, index) => (room[index]! > 0 ? [`${px(room[index]!)} to the ${side}`] : [])).join(', ')}.`
              : across && down
                ? 'The box cuts it off.'
                : across || down
                  ? `The box cuts it off ${across ? 'on the left and right' : 'above and below'} only.`
                  : 'The box shows it all the same, over whatever is there.'}
          </>
        )}
      </p>
      {out.length > 0 && (
        <ol className="mt-2">
          {out.map((one, index) => (
            <li key={one.path} className="border-t border-line py-1">
              <span className="mr-2 font-mono text-label">{index + 1}</span>
              <Pick path={one.path} /> <Value>{sidesOf(one.by)}</Value>
            </li>
          ))}
        </ol>
      )}
      {more > 0 && <p className="text-fg-2">And {more} more.</p>}
      {cut && (
        <p className="mt-3">
          <Pick path={cut.path} /> hides a part of <Name path={path} /> itself:{' '}
          <Value>{sidesOf(cut.by)}</Value>.{' '}
          {cut.scrolls ? 'It can be scrolled into view.' : 'Nobody can scroll to it.'}
        </p>
      )}
      {page.x > 0 && (
        <p className="mt-3">
          The whole page is <Value>{px(page.x)}</Value> wider than the window, so it scrolls
          sideways.
        </p>
      )}
      {mode !== 'explorer' && (
        <Table
          caption="Sizes"
          columns={['What', 'Width × height']}
          rows={[
            { key: 'box', name: 'Inside the borders', values: [sizeOf(box)] },
            { key: 'all', name: 'With everything in it', values: [sizeOf(size)] },
          ]}
        />
      )}
      <Origin measured={false} />
      <p>
        <Code>
          overflow: {x}
          {x === y ? '' : ` ${y}`}
        </Code>{' '}
        {/auto|scroll/.test(x + y)
          ? 'makes the box scroll when its content is larger.'
          : /hidden/.test(x + y)
            ? 'cuts off what does not fit, and gives nobody a way to scroll there.'
            : /clip/.test(x + y)
              ? 'cuts off what does not fit.'
              : 'cuts nothing off.'}
      </p>
      {mode === 'engineer' && (
        <p className="mt-2 text-fg-2">
          An absolute element is cut off by the boxes it is positioned against, not by every box
          around it. If only one of the two directions is <Code>visible</Code>, the browser turns it
          into <Code>auto</Code>, unless the other one is <Code>clip</Code>.
        </p>
      )}
    </>
  )
}
