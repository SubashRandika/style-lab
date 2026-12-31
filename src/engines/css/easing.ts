// Reads and writes easing functions as text. What a curve does is for the browser to say.

import { splitList } from './lists'

export const positions = ['jump-end', 'jump-start', 'jump-both', 'jump-none'] as const
export type Position = (typeof positions)[number]
export type Stop = { value: number; at: number }
export type Easing =
  | { kind: 'cubic'; points: [x1: number, y1: number, x2: number, y2: number] }
  | { kind: 'steps'; count: number; position: Position }
  | { kind: 'linear'; stops: Stop[] }

/** The names that the browser has for a curve. */
export const NAMED: Record<string, [number, number, number, number]> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
}

const NUMBER = /^[+-]?\d*\.?\d+$/
const PERCENT = /^[+-]?\d*\.?\d+%$/

function readStops(parts: string[]): Easing | undefined {
  const stops: { value: number; at?: number }[] = []
  for (const part of parts) {
    const words = part.split(/\s+/)
    const values = words.filter((one) => NUMBER.test(one))
    const places = words.filter((one) => PERCENT.test(one))
    if (values.length !== 1 || places.length > 2 || places.length + 1 !== words.length) return
    const value = Number(values[0])
    if (places.length === 0) stops.push({ value })
    for (const place of places) stops.push({ value, at: parseFloat(place) })
  }
  if (stops.length < 2) return
  stops[0]!.at ??= 0
  stops.at(-1)!.at ??= 100
  // As in the specification: never before the one in front, and an even share where none is given.
  let most = -Infinity
  for (const stop of stops) if (stop.at !== undefined) stop.at = most = Math.max(most, stop.at)
  for (let index = 1; index < stops.length; index++) {
    if (stops[index]!.at !== undefined) continue
    const from = stops[index - 1]!.at!
    const next = stops.findIndex((stop, at) => at > index && stop.at !== undefined)
    stops[index]!.at = from + (stops[next]!.at! - from) / (next - index + 1)
  }
  return { kind: 'linear', stops: stops as Stop[] }
}

/** Undefined for anything that only the browser can work out, such as a variable. */
export function readEasing(value: string): Easing | undefined {
  const text = value.trim().toLowerCase()
  if (NAMED[text]) return { kind: 'cubic', points: [...NAMED[text]] }
  if (text === 'step-start') return { kind: 'steps', count: 1, position: 'jump-start' }
  if (text === 'step-end') return { kind: 'steps', count: 1, position: 'jump-end' }
  const [, name, inside] = /^([a-z-]+)\((.*)\)$/.exec(text) ?? []
  if (!name) return
  const parts = splitList(inside!)
  if (name === 'cubic-bezier' && parts.length === 4 && parts.every((one) => NUMBER.test(one)))
    return { kind: 'cubic', points: parts.map(Number) as [number, number, number, number] }
  if (name === 'steps' && /^\d+$/.test(parts[0]!) && Number(parts[0]) > 0 && parts.length < 3) {
    const word = parts[1] ?? 'jump-end'
    const position = positions.find((one) => one === word || one === `jump-${word}`)
    return position && { kind: 'steps', count: Number(parts[0]), position }
  }
  if (name === 'linear') return readStops(parts)
}

const round = (number: number) => Math.round(number * 1000) / 1000

export function writeEasing(easing: Easing) {
  if (easing.kind === 'cubic') {
    const [x1, y1, x2, y2] = easing.points
    const inside = (time: number) => Math.min(1, Math.max(0, time))
    const text = [inside(x1), y1, inside(x2), y2].map(round).join(', ')
    const name = Object.keys(NAMED).find((one) => NAMED[one]!.join(', ') === text)
    return name ?? `cubic-bezier(${text})`
  }
  if (easing.kind === 'steps') {
    const { count, position } = easing
    const least = position === 'jump-none' ? 2 : 1
    return `steps(${Math.max(least, Math.round(count))}${position === 'jump-end' ? '' : `, ${position}`})`
  }
  return `linear(${easing.stops.map(({ value, at }) => `${round(value)} ${round(at)}%`).join(', ')})`
}
