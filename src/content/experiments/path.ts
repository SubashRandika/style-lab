import { comparisonOf, comparisonPath } from '../comparisons/path'
import { componentOf, componentPath } from '../components/path'
import { exampleOf, examplePath } from '../examples/path'

/**
 * Where an experiment, or saved work with a component, a comparison or an example, is opened. Apart
 * from the experiments, so that a link to one does not load them all.
 */
export const experimentPath = (id: string) => {
  const [component, comparison, example] = [componentOf(id), comparisonOf(id), exampleOf(id)]
  if (example) return examplePath(example)
  if (comparison) return comparisonPath(comparison)
  return component ? componentPath(component) : `/lab/${id}`
}
