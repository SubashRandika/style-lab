'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import type { Places } from '@/content/curriculum'
import type { PropertyInfo } from '@/content/experiments/schema'
import { changeable } from '@/engines/css/choose'
import { restoreRules } from '@/engines/css/source'
import { newStep } from '@/stores/experiment'
import { BenchContext, useBench, useExperiment } from '@/features/workspace/context'
import { ControlGroup } from '@/features/workspace/controls'
import { elementName } from '@/features/workspace/preview'
import { Section } from '@/features/workspace/section'
import { usePreferences } from '@/stores/preferences'
import { Changing, type AroundControl } from './changing'
import { relevant } from './relevant'
import { ElementTree } from './tree'

const XRay = lazy(() =>
  import('@/features/workspace/layers').then((file) => ({ default: file.XRay })),
)
const TypedValue = lazy(() =>
  import('@/features/workspace/typed-value').then((file) => ({ default: file.TypedValue })),
)
const Computed = lazy(() =>
  import('@/features/workspace/code-panel').then((file) => ({ default: file.Computed })),
)

type Props = {
  /** Brings the Property Lab the same work. */
  address?: string
  places: Record<string, Places>
  /** The properties to start with. The first of them is open. */
  first?: string[]
  /** What an example of the X-Ray is about. The X-Ray then comes right after it. */
  before?: ReactNode
  /** The tests of the Responsive Universe, or the movements of the Motion Studio. */
  panel?: ReactNode
}

/** The selected element, the properties that matter for it, and what they do. */
export function StudioInspector({ address, places, first = [], before, panel }: Props) {
  const mode = usePreferences((state) => state.mode)
  const { xray } = useBench()
  const measured = useExperiment((state) => state.measurement !== undefined)
  // Here, so that it stays open while the second side of a comparison is measured.
  const [active, setActive] = useState(first[0])
  const properties = useRef<HTMLDivElement>(null)
  useArriving(properties)
  if (!measured) return null
  const drawing = <Suspense>{xray && <XRay />}</Suspense>
  return (
    <>
      {before}
      {panel}
      {before && drawing}
      <Section title="Elements">
        <ElementTree />
      </Section>
      <Selected />
      <div ref={properties}>
        <Properties
          address={address}
          places={places}
          first={first}
          active={active}
          setActive={setActive}
          why={before ? 'This example is about these.' : undefined}
        />
      </div>
      {!before && drawing}
      {mode === 'engineer' && (
        <>
          <Rules />
          <Section title="Computed styles">
            <Suspense>
              <Computed />
            </Suspense>
          </Section>
        </>
      )}
    </>
  )
}

/** Brings what can be changed on an element into view once it is chosen: the open property first. */
function useArriving(properties: RefObject<HTMLElement | null>) {
  const { stores } = useBench()
  const arrived = useExperiment(
    ({ arriving, selected, measurement }) =>
      arriving && measurement?.selected?.path === (selected ?? measurement?.target?.path),
  )
  useEffect(() => {
    if (!arrived) return
    for (const one of [stores.a, stores.b]) one?.setState({ arriving: false })
    const box = properties.current
    const next = box?.querySelector('li.arrives') ?? box?.querySelector('.arrives')
    next?.scrollIntoView({ block: 'nearest' })
    // Never at the cost of what has the focus, here or in the bar above the preview.
    const focused = document.activeElement
    if (focused?.matches('.work :focus-visible:not(iframe), .work-panel [type=radio]'))
      focused.scrollIntoView({ block: 'nearest' })
  }, [arrived, stores, properties])
}

/** Which rule the controls change, and who else has it. */
export function Selected() {
  const { writes, stage } = useBench()
  const target = useExperiment((state) => state.target)
  const css = useExperiment((state) => state.measured!.css)
  const rules = useExperiment((state) => state.measurement!.rules)
  const element = useExperiment(({ measurement }) =>
    measurement!.elements.find(({ path }) => path === measurement!.target?.path),
  )
  const changed = useExperiment(({ history, initial, target }) => {
    const { css } = history.present
    return (restoreRules(css, initial.css, target) ?? css) !== css
  })
  if (!element) return null
  const options = changeable(rules, css, stage?.motion !== undefined)
  const count = rules.find(({ selector }) => selector === target)?.count
  return (
    <Section title="Selected element">
      <p className="mb-2 font-mono wrap-anywhere">{elementName(element)}</p>
      {options.length > 1 && (
        <Select
          label="Rule to change"
          code
          value={target}
          options={options.map((one) => ({ value: one, label: one }))}
          onChange={(selector) => writes.forEach((one) => one.getState().choose(selector))}
        />
      )}
      <p className="my-2 text-fg-2">
        {count === undefined ? (
          <>
            It has no rule of its own yet. Your first change adds one for{' '}
            <code className="font-mono text-fg">{target}</code>.
          </>
        ) : (
          <>
            Changes go into the rule <code className="font-mono text-fg">{target}</code>, which
            applies to <span className="font-mono text-measure">{count}</span>{' '}
            {count === 1 ? 'element' : 'elements'}.
          </>
        )}
      </p>
      <Button
        isDisabled={!changed}
        onPress={() => {
          const step = newStep()
          for (const one of writes) one.getState().resetTarget(step)
        }}
      >
        Reset this rule
      </Button>
    </Section>
  )
}

type Shown = {
  active?: string
  setActive: (property?: string) => void
  /** Why the first property is there. */
  why?: string
  /** Around the control and the outcome of the open property. */
  Around?: AroundControl
}

export function Properties({
  address,
  places,
  first = [],
  active,
  setActive,
  why = 'You came here for this one.',
  Around,
}: Props & Shown) {
  const bench = useBench()
  const mode = usePreferences((state) => state.mode)
  const measurement = useExperiment((state) => state.measurement!)
  // One that a link asked for comes first, whatever is selected and in every mode.
  const groups = [
    { why, properties: first },
    ...relevant(measurement, mode).map(({ why, properties }) => ({
      why,
      // Not every studio has a control for all of them.
      properties: properties.filter(
        (name) =>
          !first.includes(name) && bench.properties.some(({ property }) => property === name),
      ),
    })),
  ].filter(({ properties }) => properties.length > 0)
  const infos = groups
    .flatMap(({ properties }) => properties)
    .flatMap((name) => bench.properties.filter(({ property }) => property === name))
  // In the Arena a value says whose it is when the other side has a different one.
  const { arena, side, stores } = bench
  const other = useStore(side === 'a' ? (stores.b ?? stores.a) : stores.a, (state) =>
    arena ? state.measurement?.target?.computed : undefined,
  )
  const valueOf = (name: string) => {
    const value = measurement.target?.computed[name] ?? ''
    return other && other[name] !== value ? `${side.toUpperCase()}: ${value}` : value
  }
  const path = measurement.target?.path
  if (infos.length === 0) return null
  return (
    <>
      <Section title="What you can change">
        <div className="flex flex-col gap-5">
          {groups.map(({ why, properties }) => (
            <div key={why} className="arrives">
              <p className="mb-1 text-fg-2">{why}</p>
              <ul>
                {properties.map((name) => {
                  const info = infos.find(({ property }) => property === name)
                  return (
                    info && (
                      <Property
                        key={name}
                        info={info}
                        all={infos}
                        value={valueOf(name)}
                        isOpen={name === active}
                        onToggle={() => setActive(name === active ? undefined : name)}
                        places={places[name]!}
                        address={address && path ? `${address}&at=${path}` : address}
                        Around={Around}
                      />
                    )
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </Section>
      {mode !== 'explorer' && (
        <Section title="Type any value">
          <ControlGroup>
            <Suspense>
              <BenchContext value={{ ...bench, properties: infos }}>
                <TypedValue key={infos.map(({ property }) => property).join()} Around={Around} />
              </BenchContext>
            </Suspense>
          </ControlGroup>
        </Section>
      )}
    </>
  )
}

const link = 'inline-block py-0.5 text-fg underline underline-offset-4'

function Property({
  info,
  all,
  value,
  isOpen,
  onToggle,
  places: { lab, about },
  address,
  Around,
}: {
  info: PropertyInfo
  all: PropertyInfo[]
  /** What the browser uses now. */
  value: string
  isOpen: boolean
  onToggle: () => void
  places: Places
  address?: string
  Around?: Shown['Around']
}) {
  const { property } = info
  return (
    <li className={`border-t border-line ${isOpen ? 'arrives' : ''}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex min-h-9 w-full cursor-pointer items-center gap-2 text-left -outline-offset-2 hover:bg-surface-2 pointer-coarse:min-h-11"
      >
        <ChevronRight
          size={16}
          aria-hidden
          className={`shrink-0 text-fg-2 transition-transform ${isOpen ? 'rotate-90' : ''}`}
        />
        <span className="shrink-0 font-mono">{property}</span>
        <span className="ml-auto min-w-0 truncate pl-3 font-mono text-measure">{value}</span>
      </button>
      {isOpen && (
        <div className="pb-3 pl-6 pt-1">
          <Changing info={info} all={all} Around={Around}>
            <p className="mt-3 flex flex-wrap gap-x-5">
              {lab && address && (
                <Link href={`${lab}?${address}`} className={link}>
                  Open in the Lab
                </Link>
              )}
              <Link href={about.path} className={link}>
                {about.label}
                <span className="sr-only"> about {property}</span>
              </Link>
            </p>
          </Changing>
        </div>
      )}
    </li>
  )
}

/** Every rule the browser applies, also those that only apply under a condition. */
export function Rules({ title = 'Rules that apply' }: { title?: string }) {
  const { arena } = useBench()
  const rules = useExperiment((state) => state.measurement!.rules)
  return (
    <Section title={title}>
      <p className="mb-2 text-fg-2">
        In the order of the code. For any property, the Cascade view of the X-Ray shows which one
        wins and why.
      </p>
      <ol className="flex flex-col gap-1">
        {rules.map(({ selector, within, count, own }, index) => (
          <li key={index} className="border-t border-line pt-1">
            <code className="font-mono wrap-anywhere">{selector}</code>
            <span className="block text-fg-2">
              {!own ? 'Page around it' : arena ? 'Your code' : 'Component'}
              {within && (
                <>
                  , while <code className="font-mono">{within}</code>
                </>
              )}
              , <span className="font-mono text-measure">{count}</span>{' '}
              {count === 1 ? 'element' : 'elements'}
            </span>
          </li>
        ))}
      </ol>
    </Section>
  )
}
