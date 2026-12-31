// Reads and writes the functions of a transform as text. Where they put a box is for the browser.

import { splitList } from './lists'
import { splitValue } from './source'

export type TransformFunction = { name: string; values: string[] }

/** Undefined for anything that is not a list of functions, such as a variable. */
export function readTransform(value: string): TransformFunction[] | undefined {
  if (value.trim() === 'none') return []
  const all = splitValue(value).map((part) => {
    const [, name, inside] = /^([a-z][a-z0-9]*)\((.*)\)$/is.exec(part) ?? []
    return name && name !== 'var' ? { name, values: splitList(inside!) } : undefined
  })
  return all.length > 0 && all.every((one) => one !== undefined) ? all : undefined
}

export const writeTransform = (all: TransformFunction[]) =>
  all.map(({ name, values }) => `${name}(${values.join(', ')})`).join(' ') || 'none'
