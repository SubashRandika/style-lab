'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { lazy, Suspense, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import type { Places } from '@/content/curriculum'
import type { PropertyInfo } from '@/content/experiments/schema'
import { changeable } from '@/engines/css/choose'
import { restoreRules } from '@/engines/css/source'
import { BenchContext, useBench, useExperiment } from '@/features/workspace/context'
import { ControlGroup, PropertyControl } from '@/features/workspace/controls'
import { elementName } from '@/features/workspace/preview'
import { Section } from '@/features/workspace/section'
import { usePreferences } from '@/stores/preferences'
import { relevant } from './relevant'
import { ElementTree } from './tree'

const Outcome = lazy(() =>
  import('@/features/workspace/outcome').then((file) => ({ default: file.Outcome })),
)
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
  address: string
  places: Record<string, Places>
  /** The property to start with. */
  first?: string
}

/** The selected element, the properties that matter for it, and what they do. */
export function StudioInspector({ address, places, first }: Props) {
  const mode = usePreferences((state) => state.mode)
  const xray = usePreferences((state) => state.xray)
  const measured = useExperiment((state) => state.measurement !== undefined)
  // Here, so that it stays open while the second side of a comparison is measured.
  const [active, setActive] = useState(first)
  if (!measured) return null
  return (
    <>
      <Section title="Elements">
        <ElementTree />
      </Section>
      <Selected />
      <Properties
        address={address}
        places={places}
        first={first}
        active={active}
        setActive={setActive}
      />
      <Suspense>{xray && <XRay />}</Suspense>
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

/** Which rule the controls change, and who else has it. */
function Selected() {
  const { store } = useBench()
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
  const options = changeable(rules, css)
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
          onChange={(selector) => store.getState().choose(selector)}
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
      <Button isDisabled={!changed} onPress={() => store.getState().resetTarget()}>
        Reset this rule
      </Button>
    </Section>
  )
}

type Active = { active?: string; setActive: (property?: string) => void }

function Properties({ address, places, first, active, setActive }: Props & Active) {
  const bench = useBench()
  const mode = usePreferences((state) => state.mode)
  const measurement = useExperiment((state) => state.measurement!)
  // One that a link asked for comes first, whatever is selected and in every mode.
  const groups = [
    ...(first ? [{ why: 'You came here for this one.', properties: [first] }] : []),
    ...relevant(measurement, mode).map(({ why, properties }) => ({
      why,
      properties: properties.filter((name) => name !== first),
    })),
  ].filter(({ properties }) => properties.length > 0)
  const infos = groups
    .flatMap(({ properties }) => properties)
    .flatMap((name) => bench.properties.filter(({ property }) => property === name))
  const path = measurement.target?.path
  if (infos.length === 0) return null
  return (
    <>
      <Section title="What you can change">
        <div className="flex flex-col gap-5">
          {groups.map(({ why, properties }) => (
            <div key={why}>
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
                        value={measurement.target?.computed[name] ?? ''}
                        isOpen={name === active}
                        onToggle={() => setActive(name === active ? undefined : name)}
                        places={places[name]!}
                        address={path ? `${address}&at=${path}` : address}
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
                <TypedValue key={infos.map(({ property }) => property).join()} />
              </BenchContext>
            </Suspense>
          </ControlGroup>
        </Section>
      )}
    </>
  )
}

const link = 'inline-block py-0.5 text-accent underline underline-offset-4'

function Property({
  info,
  all,
  value,
  isOpen,
  onToggle,
  places: { lab, about },
  address,
}: {
  info: PropertyInfo
  all: PropertyInfo[]
  /** What the browser uses now. */
  value: string
  isOpen: boolean
  onToggle: () => void
  places: Places
  address: string
}) {
  const bench = useBench()
  const { property } = info
  return (
    <li className="border-t border-line">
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
        <span className="font-mono">{property}</span>
        <span className="ml-auto min-w-0 truncate pl-3 font-mono text-measure">{value}</span>
      </button>
      {isOpen && (
        <BenchContext
          value={{
            ...bench,
            properties: [info, ...all.filter((one) => one !== info)],
          }}
        >
          <div className="pb-3 pl-6 pt-1">
            <ControlGroup>
              <PropertyControl info={info} main />
            </ControlGroup>
            <p className="mt-3 flex flex-wrap gap-x-5">
              {lab && (
                <Link href={`${lab}?${address}`} className={link}>
                  Open in the Property Lab
                </Link>
              )}
              <Link href={about.path} className={link}>
                {about.label}
                <span className="sr-only"> about {property}</span>
              </Link>
            </p>
          </div>
          <div className="-mr-4 ml-2 border-t border-line">
            <Suspense>
              <Outcome />
            </Suspense>
          </div>
        </BenchContext>
      )}
    </li>
  )
}

/** Every rule the browser applies, also those that only apply under a condition. */
function Rules() {
  const rules = useExperiment((state) => state.measurement!.rules)
  return (
    <Section title="Rules that apply">
      <p className="mb-2 text-fg-2">
        In the order of the code. A later rule wins, unless an earlier one is more specific.
      </p>
      <ol className="flex flex-col gap-1">
        {rules.map(({ selector, within, count, own }, index) => (
          <li key={index} className="border-t border-line pt-1">
            <code className="font-mono wrap-anywhere">{selector}</code>
            <span className="block text-fg-2">
              {own ? 'Component' : 'Page around it'}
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
