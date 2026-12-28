'use client'

import { Select } from '@/components/ui/select'
import { isCertain, judge, type Judged, type Reason } from '@/engines/css/cascade'
import type { Cascade, CascadeList } from '@/engines/preview/messages'
import { usePreferences } from '@/stores/preferences'
import { useBench, useExperiment } from '../context'
import { Value } from '../xray-parts'
import { Code, Name, Origin, Pick, useSeen, ViewSection } from './shared'

/** Handed down from element to element, so worth asking about although nothing here sets them. */
const HANDED_DOWN = ['color', 'font-family', 'font-size', 'font-weight', 'line-height']

export function CascadeView() {
  const { focus, setFocus } = useBench()
  const seen = useSeen('cascade')
  const names = [...new Set([focus, ...HANDED_DOWN, ...(seen?.declared ?? [])])].sort()
  return (
    <ViewSection view="cascade" title="Cascade">
      <Select
        label="Property"
        code
        value={focus}
        options={names.map((name) => ({ value: name, label: name }))}
        onChange={setFocus}
      />
      {seen?.name === focus && <Found {...seen} />}
    </ViewSection>
  )
}

function Found({ now, lists, layers, name }: Cascade) {
  const mode = usePreferences((state) => state.mode)
  const path = useExperiment((state) => state.measurement!.selected!.path)
  const layered = lists.some(({ entries }) => entries.some(({ layer }) => layer.length > 0))
  return (
    <>
      <Origin measured />
      <p>
        For <Name path={path} /> the browser uses{' '}
        {lists.length === 1 || now ? (
          <>
            <Code>{name}</Code>: <Value>{now || 'nothing'}</Value>.
          </>
        ) : (
          'different values for its parts.'
        )}
      </p>
      <Origin measured={false} />
      {lists.map((list) => (
        <List key={list.names[0]} list={list} layers={layers} alone={lists.length === 1} />
      ))}
      {layered && mode !== 'explorer' && (
        <p className="mt-3 text-fg-2">
          Layers, the weakest first:{' '}
          {layers.map((layer) => (
            <span key={layer.join('.')}>
              <Code>{layer.join('.')}</Code>,{' '}
            </span>
          ))}
          then code in no layer. With <Code>!important</Code> it is the other way round.
        </p>
      )}
    </>
  )
}

function List({ list, layers, alone }: { list: CascadeList; layers: string[][]; alone: boolean }) {
  const { names, now, plain, from, moves } = list
  const judged = judge(list.entries, layers)
  const [first, second] = judged
  const above = from ? judge(from.entries, layers) : []
  const same = (a: string[] | null | undefined) => a?.join('\n') === now.join('\n')
  const certain = isCertain(first, now)
  return (
    <div className={alone ? '' : 'mt-4'}>
      {!alone && (
        <h4 className="font-medium">
          <Code>{names.join(', ')}</Code>:{' '}
          <Value>{[...new Set(now)].join(', ') || 'nothing'}</Value>
        </h4>
      )}
      <p>
        {moves ? (
          'An animation or a transition sets this now, and that beats every rule without !important.'
        ) : first ? (
          certain ? (
            <>
              <Selector {...first} /> wins with <Code>{first.value}</Code>
              {second ? `, because ${because(first, second)}.` : ', because nothing else sets it.'}
            </>
          ) : (
            <>
              It is not clear where this value comes from. By the rules of the cascade{' '}
              <Selector {...first} /> would win with <Code>{first.value}</Code>, but the browser
              uses something else.
            </>
          )
        ) : from && same(from.now) ? (
          <>
            No rule sets it here. It is inherited from <Pick path={from.path} />
            {isCertain(above[0], from.now) && (
              <>
                , where <Selector {...above[0]!} /> sets <Code>{above[0]!.value}</Code>
              </>
            )}
            .
          </>
        ) : same(plain) ? (
          'No rule sets it. It is the value it starts with, or it comes from the browser’s own styles, which a page cannot read.'
        ) : (
          'No rule for it was found, but the browser uses another value than it would without rules. It is not clear where that comes from.'
        )}
      </p>
      {judged.length > 0 && <Declarations judged={judged} certain={certain && !moves} />}
    </div>
  )
}

const Selector = ({ inline, selector }: Judged) =>
  inline ? 'The style attribute' : <Code>{selector}</Code>

/** From the strongest to the weakest. Each says why it loses to the one above it. */
function Declarations({ judged, certain }: { judged: Judged[]; certain: boolean }) {
  const mode = usePreferences((state) => state.mode)
  return (
    <ol className="mt-2">
      {judged.map((one, index) => (
        <li key={index} className="border-t border-line py-1.5">
          <span className={index > 0 || !certain ? '' : 'font-medium'}>
            <Selector {...one} />
          </span>
          <span className="block">
            <code
              className={`font-mono wrap-anywhere ${index > 0 ? 'text-fg-2 line-through' : ''}`}
            >
              {one.value}
              {one.important && ' !important'}
            </code>
            {index === 0 && certain && <span className="ml-2 font-medium text-success">wins</span>}
          </span>
          {one.beaten && (
            <span className="block text-fg-2">
              Beaten: {LOSES[one.beaten]}
              {one.beaten === 'specificity' &&
                mode === 'experimenter' &&
                ` (${one.specificity.join(', ')} against ${judged[index - 1]!.specificity.join(', ')})`}
              .
            </span>
          )}
          {mode === 'engineer' && <Details {...one} />}
        </li>
      ))}
    </ol>
  )
}

function Details({ specificity, inline, layer, near, within, own, parts, selector }: Judged) {
  const matching = parts.join(', ')
  return (
    <span className="block text-fg-2">
      {[
        !inline && `Specificity ${specificity.join(', ')}`,
        layer.length > 0 && `layer ${layer.join('.')}`,
        near !== null && `scope ${near} ${near === 1 ? 'step' : 'steps'} up`,
        !own && 'page around it',
        matching !== selector && !inline && `matches as ${matching}`,
        within,
      ]
        .filter(Boolean)
        .join('; ')}
    </span>
  )
}

const LOSES: Record<Reason, string> = {
  important: 'it is not marked !important',
  inline: 'the style attribute beats every selector',
  layer: 'its layer is weaker',
  specificity: 'its selector is less specific',
  scope: 'the start of its scope is further away',
  order: 'it comes earlier in the code',
}

function because(first: Judged, second: Judged) {
  switch (second.beaten) {
    case 'important':
      return 'it is marked !important'
    case 'inline':
      return 'the style attribute beats every selector'
    case 'layer':
      return first.important
        ? 'with !important the layer that is named first is the strongest'
        : first.layer.length === 0
          ? 'code in no layer beats every layer'
          : 'its layer is the stronger one'
    case 'specificity':
      return 'its selector is more specific than the next one'
    case 'scope':
      return 'the start of its scope is closer to the element'
    default:
      return 'it comes last among those that are equally specific'
  }
}
