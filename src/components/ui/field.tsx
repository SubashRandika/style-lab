'use client'

import { Minus, Plus } from 'lucide-react'
import {
  Button,
  FieldError,
  Group,
  Input,
  Label,
  NumberField as AriaNumberField,
  Text,
  TextField as AriaTextField,
  type NumberFieldProps,
  type TextFieldProps,
} from 'react-aria-components'

export const inputClass =
  'min-h-8 w-full rounded-control border border-control bg-bg px-2.5 text-fg placeholder:text-fg-2 data-hovered:border-fg-2 data-invalid:border-error data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:min-h-11'

type FieldText = {
  label: string
  description?: string
  /** Say what is wrong and what to do. Setting it marks the field invalid. */
  error?: string
}

function Messages({ description, error }: Omit<FieldText, 'label'>) {
  return (
    <>
      {description && (
        <Text slot="description" className="text-fg-2">
          {description}
        </Text>
      )}
      <FieldError className="text-error">{error}</FieldError>
    </>
  )
}

type TextProps = Omit<TextFieldProps, 'className' | 'style' | 'children' | 'isInvalid'> &
  FieldText & {
    /** Use for anything that is code, such as a CSS value. */
    code?: boolean
    placeholder?: string
  }

export function TextField({ label, description, error, code, placeholder, ...props }: TextProps) {
  return (
    <AriaTextField {...props} isInvalid={Boolean(error)} className="flex flex-col gap-1">
      <Label>{label}</Label>
      <Input
        placeholder={placeholder}
        spellCheck={code ? false : undefined}
        className={`${inputClass} ${code ? 'font-mono' : ''}`}
      />
      <Messages description={description} error={error} />
    </AriaTextField>
  )
}

type NumberProps = Omit<NumberFieldProps, 'className' | 'style' | 'children' | 'isInvalid'> &
  FieldText & {
    unit?: string
    /** Hide the visible label only when a visible label nearby already says the same thing. */
    hideLabel?: boolean
  }

export function NumberField({ label, description, error, unit, hideLabel, ...props }: NumberProps) {
  const step =
    'grid w-7 shrink-0 cursor-pointer place-items-center self-stretch text-fg-2 data-hovered:bg-surface-2 data-hovered:text-fg data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:w-11'
  return (
    <AriaNumberField
      // As in CSS, where 1,000 is not a number.
      formatOptions={{ useGrouping: false }}
      {...props}
      isInvalid={Boolean(error)}
      aria-label={hideLabel ? label : undefined}
      className="flex flex-col gap-1"
    >
      {!hideLabel && <Label>{label}</Label>}
      <Group className="flex min-h-8 w-full items-center overflow-hidden rounded-control border border-control bg-bg data-hovered:border-fg-2 data-invalid:border-error data-disabled:opacity-50 pointer-coarse:min-h-11.5">
        <Button slot="decrement" className={step}>
          <Minus size={14} aria-hidden />
        </Button>
        <Input className="w-full min-w-0 bg-transparent text-center font-mono outline-none" />
        {unit && (
          <span aria-hidden className="pr-1.5 font-mono text-fg-2">
            {unit}
          </span>
        )}
        <Button slot="increment" className={step}>
          <Plus size={14} aria-hidden />
        </Button>
      </Group>
      <Messages description={description} error={error} />
    </AriaNumberField>
  )
}
