'use client'

import { useState, type ComponentType, type ReactNode } from 'react'
import { TextField } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import { browserAccepts, isSingleValue, readValue } from '@/engines/css/source'
import type { PropertyInfo } from '@/content/experiments/schema'
import { invalidValue } from '@/engines/diagnostics/diagnose'
import { useBench, useExperiment } from './context'
import { knownValues, useWrite } from './controls'

/** Any value the browser accepts, for everything the controls do not offer. */
export function TypedValue({
  Around,
}: {
  Around?: ComponentType<{ info: PropertyInfo; children: ReactNode }>
}) {
  const { properties } = useBench()
  const [property, setProperty] = useState(properties[0]!.property)
  const info = properties.find((one) => one.property === property)!
  const value = <Value key={property} info={info} />
  return (
    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-3 *:min-w-48 *:flex-1">
      <Select
        label="Property"
        code
        value={property}
        options={properties.map((one) => ({ value: one.property, label: one.property }))}
        onChange={setProperty}
      />
      {Around ? <Around info={info}>{value}</Around> : value}
    </div>
  )
}

function Value({ info }: { info: PropertyInfo }) {
  const { property } = info
  const { write } = useWrite(property)
  const current = useExperiment(
    ({ history, target }) => readValue(history.present.css, target, property, () => true) ?? '',
  )
  const [draft, setDraft] = useState<string>()
  const [error, setError] = useState<string>()
  // A change made anywhere else replaces what is being typed, so the field never disagrees.
  const [seen, setSeen] = useState(current)
  if (seen !== current) {
    setSeen(current)
    setDraft(undefined)
    setError(undefined)
  }

  function apply() {
    const value = draft?.trim()
    setError(undefined)
    if (value === undefined || value === current) return setDraft(undefined)
    if (!isSingleValue(value))
      return setError('Type one value. Brackets and quotes must be closed, with no semicolon.')
    if (!browserAccepts(property, value))
      return setError(invalidValue(property, value, knownValues(info.control)).message)
    write(value)
    setDraft(undefined)
  }

  return (
    <TextField
      label="Value"
      code
      value={draft ?? current}
      onChange={setDraft}
      onKeyDown={(event) => event.key === 'Enter' && apply()}
      onBlur={apply}
      error={error}
      description={error ? undefined : 'Press Enter to apply it.'}
    />
  )
}
