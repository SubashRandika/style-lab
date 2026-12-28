'use client'

import { lazy, Suspense, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Layer, Stacking } from '@/engines/preview/messages'
import { usePreferences } from '@/stores/preferences'
import { useExperiment } from '../context'
import { Code, Name, Origin, Pick, useName, useSeen, ViewSection } from './shared'

const Apart = lazy(() => import('./stacking-3d').then((file) => ({ default: file.Apart })))

export function StackingView() {
  const seen = useSeen('stacking')
  return (
    <ViewSection view="stacking" title="Stacking">
      {seen && <Found {...seen} />}
    </ViewSection>
  )
}

function Found(seen: Stacking) {
  const { nodes, own, rival } = seen
  const [apart, setApart] = useState(false)
  const path = useExperiment((state) => state.measurement!.selected!.path)
  return (
    <>
      {rival ? (
        <>
          <Origin measured />
          <p>
            <Pick path={rival.path} /> is {rival.front ? 'in front of' : 'behind'}{' '}
            <Name path={path} /> where the two overlap.
          </p>
          <Origin measured={false} />
          <p>
            <Reason {...seen} rival={rival} />
          </p>
        </>
      ) : (
        <p>
          Nothing in view overlaps <Name path={path} />, so nothing can cover it now.
        </p>
      )}
      {!rival && <Origin measured={false} />}
      {nodes[own]!.path !== path && (
        <p className="mt-2">
          <Name path={path} /> is no layer of its own. It is painted together with{' '}
          <Name path={nodes[own]!.path} />.
        </p>
      )}
      <h4 className="mt-4 font-medium">Layers, from the back to the front</h4>
      <p className="mb-2 text-fg-2">
        What is inside a stacking context stays inside it. A <Code>z-index</Code> only counts among
        its neighbours in the list.
      </p>
      <Tree nodes={nodes} own={own} at={0} />
      <p className="mt-3">
        <Button aria-expanded={apart} onPress={() => setApart(!apart)}>
          {apart ? 'Close the 3D picture' : 'Pull the layers apart in 3D'}
        </Button>
      </p>
      <Suspense>{apart && <Apart {...seen} />}</Suspense>
    </>
  )
}

/** Which of the two is in front is measured. This says why, and only when it leads to the same. */
function Reason({ nodes, rival }: Stacking & { rival: NonNullable<Stacking['rival']> }) {
  const nameOf = useName()
  const { front, common, agrees } = rival
  const [mine, theirs] = [rival.mine, rival.theirs].map((at) => (at === null ? null : nodes[at]!))
  if (agrees === false)
    return 'The layers below would lead to the opposite, so something else decides here. Trust what the browser shows.'
  if (agrees === null)
    return 'Neither of them is a layer of its own, so what comes later in the page is painted over what comes before.'
  const place = <Name path={nodes[common]!.path} />
  const [top, low] = front ? [theirs, mine] : [mine, theirs]
  const say = (one: Layer | null | undefined) =>
    one ? (
      <>
        <Code>{nameOf(one.path)}</Code> {levelOf(one)}
      </>
    ) : (
      'plain content'
    )
  const same = top && low && !top.top && (top.z ?? 0) === (low.z ?? 0)
  return (
    <>
      Both are in the stacking context of {place}, and there {say(top)} comes{' '}
      {same ? 'later in the page than' : 'above'} {say(low)}.{' '}
      {[mine, theirs].some((one) => one && deeper(nodes, one)) &&
        `A z-index further inside does not count in this comparison.`}
    </>
  )
}
const levelOf = ({ z, top }: Layer) =>
  top ? 'in the top layer' : z === null ? 'without a z-index' : `with z-index ${z}`
/** Whether something in it has a z-index that looks as if it would matter. */
const deeper = (nodes: Layer[], context: Layer) =>
  nodes.some(({ inside, z }) => z !== null && inside === nodes.indexOf(context))

function Tree({ nodes, own, at }: { nodes: Layer[]; own: number; at: number }) {
  const mode = usePreferences((state) => state.mode)
  const { path, z, why, top } = nodes[at]!
  const inside = nodes.flatMap((node, index) => (node.inside === at ? [index] : []))
  const content = (
    <>
      <span
        className={`mr-2 inline-block min-w-6 rounded-control px-1.5 text-center font-mono text-label ${at === own ? 'bg-accent text-on-accent' : 'bg-surface-2'}`}
      >
        {at + 1}
      </span>
      <Pick path={path} />{' '}
      <span className="text-fg-2">
        {top ? 'top layer' : z === null ? '' : `z-index ${z}`.replace('-1', '−1')}
        {at === own && <span className="sr-only">, the selected element is painted here</span>}
      </span>
      {(mode !== 'explorer' || at === own) && (
        <span className="block pl-8 text-fg-2">
          {why.length === 0 ? (
            'Positioned, but no stacking context'
          ) : (
            <>
              Stacking context:{' '}
              <Code>{(mode === 'engineer' ? why : why.slice(0, 1)).join(', ')}</Code>
            </>
          )}
        </span>
      )}
      {inside.length > 0 && (
        <ol className="ml-2.5 border-l border-line pl-3">
          {inside.map((index) => (
            <li key={index} className="py-0.5">
              <Tree nodes={nodes} own={own} at={index} />
            </li>
          ))}
        </ol>
      )}
    </>
  )
  return at === 0 ? <div>{content}</div> : content
}
