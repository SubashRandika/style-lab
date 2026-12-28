import { scenes } from '../scenes'
import { experiments } from '.'
import { properties } from './properties'
import type { Control, Experiment, PropertyInfo, Scene } from './schema'

export type ExperimentData = {
  experiment: Experiment
  scene: Scene
  /** The property it is about, then the ones worth changing with it. */
  properties: PropertyInfo[]
}

/** Everything the workspace needs. curriculum.ts has checked that every part exists. */
export function experimentData(id: string): ExperimentData | undefined {
  const experiment = experiments.find((one) => one.id === id)
  if (!experiment) return
  const [main, ...also] = [experiment.property, ...experiment.also].map((name) =>
    properties.find((one) => one.property === name)!,
  )
  return {
    experiment,
    scene: scenes.find(({ id }) => id === experiment.scene)!,
    properties: [{ ...main!, control: withValues(main!.control, experiment.values) }, ...also],
  }
}

/** An experiment can offer values that fit its page better than the usual ones. */
export function withValues(control: Control, values: Experiment['values']): Control {
  if (!values) return control
  if (control.type === 'choice') return { ...control, options: values }
  if (control.type === 'tracks' || control.type === 'areas') return { ...control, layouts: values }
  throw new Error(`A ${control.type} control has no list of values to replace`)
}
