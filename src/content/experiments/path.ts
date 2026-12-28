import { comparisonOf, comparisonPath } from '../comparisons/path'
import { componentOf, componentPath } from '../components/path'

/**
 * Where an experiment, or saved work with a component or a comparison, is opened. Apart from the experiments, so
 * that a link to one does not load them all.
 */
export const experimentPath = (id: string) => {
  const [component, comparison] = [componentOf(id), comparisonOf(id)]
  if (comparison) return comparisonPath(comparison)
  return component ? componentPath(component) : `/lab/${id}`
}
