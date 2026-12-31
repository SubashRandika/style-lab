import { z } from 'zod'
import { holdHover } from '@/engines/css/hover'
import { keyframesOf } from '@/engines/css/keyframes'
import { rulesOf, type Rule } from '@/engines/css/source'
import type { Trigger } from '@/engines/preview/messages'
import { baseOf } from '../components'
import { checkExamples } from '../examples'
import { exampleSchema } from '../examples/schema'
import type { ExperimentData } from '../experiments/data'
import type { PropertyInfo } from '../experiments/schema'
import { answers } from './answers'
import { arrivals } from './arrivals'
import { motionKey } from './path'

export const motion = {
  title: 'Motion Studio',
  summary:
    'Stop a movement at any moment, change its steps and its curve, and see what the browser draws.',
}

export const motionGroups = [
  { id: 'answers', title: 'Answers to a person' },
  { id: 'arrivals', title: 'Things that come and go' },
  { id: 'alone', title: 'Movement on its own' },
] as const

/** Like an example of the X-Ray: a question, what to try, and the answer. */
export const motionSchema = exampleSchema.omit({ view: true }).extend({
  group: z.enum(motionGroups.map(({ id }) => id)),
  /** What sets it off: the page itself, a box that is ticked, or the pointer on an element. */
  starts: z.strictObject({
    by: z.enum(['load', 'check', 'hover']),
    on: z
      .string()
      .regex(/^\.[a-z-]+$/)
      .optional(),
  }),
  /** The moment that its picture in the gallery shows, in milliseconds. */
  still: z.number(),
})
export type MotionExample = z.infer<typeof motionSchema>

export const motionExamples: MotionExample[] = [...answers, ...arrivals]

export const triggerOf = ({ starts: { by, on = '' } }: Pick<MotionExample, 'starts'>): Trigger => ({
  by,
  on,
})

export function motionData(example: MotionExample, properties: PropertyInfo[]): ExperimentData {
  const { id, title, summary, start, property, html, css } = example
  return {
    experiment: { id: motionKey(id), property, summary, scene: id, css, also: [] },
    scene: { id, title, html, base: baseOf(example), target: start },
    properties,
  }
}

/** Its page for the gallery. No script runs there, so CSS alone has to stop it at one moment. */
export function stillOf(example: MotionExample) {
  const { html, css, starts, still } = example
  const { by, on } = starts
  const name = on?.slice(1)
  const mark = by === 'hover' ? 'data-stylelab-hover' : 'checked'
  const set = name
    ? html.replace(new RegExp(`class="([^"]* )?${name}[" ]`), (found) => `${mark} ${found}`)
    : html
  const stop = `*, ::before, ::after { transition: none !important; animation-play-state: paused !important; }
    ${holdHover(css)}
    :root { --still: -${still}ms; }`
  // Its own delay counts as well, so each rule with an animation gets one that is so much earlier.
  const earlier = (rules: Rule[]): string =>
    rules
      .flatMap(({ selector, declarations }) => {
        if (
          selector.startsWith('@') ||
          !declarations.some((one) => /^animation-(name|delay)$/.test(one.property))
        )
          return []
        const delay = declarations.find((one) => one.property === 'animation-delay')?.value ?? '0ms'
        return `${selector} { animation-delay: calc(${delay} + var(--still)) !important; }`
      })
      .join('\n')
  return `<!doctype html><style>${baseOf(example)}${stop}\n${earlier(rulesOf(css))}</style>${set}`
}

export function checkMotion(all: MotionExample[], knows: Parameters<typeof checkExamples>[1]) {
  checkExamples(all, knows, 'Motion example')
  for (const { id, starts, css, html } of all) {
    const fail = (message: string) => {
      throw new Error(`Motion example ${id}: ${message}`)
    }
    if (starts.by !== 'load' && !starts.on) fail('does not say what sets it off')
    if (starts.on && !new RegExp(`class="([^"]* )?${starts.on.slice(1)}[" ]`).test(html))
      fail(`has no element ${starts.on}`)
    if (!/@media \(prefers-reduced-motion: reduce\)/.test(css))
      fail('has no answer for people who ask for less movement')
    const names = new Set(keyframesOf(css).map(({ name }) => name))
    for (const [, name] of css.matchAll(/animation-name: ([\w-]+)/g))
      if (name !== 'none' && !names.has(name!)) fail(`has no @keyframes ${name}`)
  }
}
