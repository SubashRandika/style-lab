import { componentOf, componentPath } from '../components/path'

/**
 * Where an experiment, or saved work with a component, is opened. Apart from the experiments, so
 * that a link to one does not load them all.
 */
export const experimentPath = (id: string) => {
  const component = componentOf(id)
  return component ? componentPath(component) : `/lab/${id}`
}
