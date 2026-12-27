import { scenes } from '../scenes'
import { experiments } from '.'
import { properties } from './properties'
import type { Experiment, PropertyInfo, Scene } from './schema'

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
  return {
    experiment,
    scene: scenes.find(({ id }) => id === experiment.scene)!,
    properties: [experiment.property, ...experiment.also].map((name) =>
      properties.find((one) => one.property === name)!,
    ),
  }
}
