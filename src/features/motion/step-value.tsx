'use client'

import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { TextField } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { Slider } from '@/components/ui/slider'
import { browserAccepts, isSingleValue } from '@/engines/css/source'
import { TransformEditor, type Editing } from '@/features/workspace/transform-editor'

/** One declaration of a step: a slider where there is a scale, and otherwise any value. */
export function StepValue(props: Editing & { value: string }) {
  const { property, value, onChange, onDrag, onDragEnd } = props
  return (
    <div className="flex items-start gap-1 border-t border-line pt-3">
      <div className="min-w-0 flex-1">
        {/^(translate|rotate|scale|transform)$/.test(property) ? (
          <TransformEditor {...props} />
        ) : property === 'opacity' && /^\d*\.?\d+$/.test(value) ? (
          <Slider
            label={property}
            code
            value={Number(value)}
            min={0}
            max={1}
            step={0.05}
            onChange={(next) => onDrag(String(next))}
            onChangeEnd={onDragEnd}
          />
        ) : (
          <Typed key={value} property={property} value={value} onChange={onChange} />
        )}
      </div>
      <IconButton
        icon={Trash2}
        label={`Remove ${property} from this step`}
        onPress={() => onChange(null)}
      />
    </div>
  )
}

function Typed({
  property,
  value,
  onChange,
}: Pick<Editing, 'property' | 'onChange'> & { value: string }) {
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string>()
  function apply() {
    const next = draft.trim()
    setError(undefined)
    if (next === value) return
    if (!isSingleValue(next))
      return setError('Type one value. Brackets and quotes must be closed, with no semicolon.')
    if (!browserAccepts(property, next))
      return setError(`This browser does not accept “${next}” for ${property}.`)
    onChange(next)
  }
  return (
    <TextField
      label={property}
      code
      value={draft}
      onChange={setDraft}
      onKeyDown={(event) => event.key === 'Enter' && apply()}
      onBlur={apply}
      error={error}
      description={error ? undefined : 'Press Enter to apply it.'}
    />
  )
}
