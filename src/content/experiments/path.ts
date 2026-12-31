import { comparisonOf, comparisonPath } from '../comparisons/path'
import { componentOf, componentPath } from '../components/path'
import { exampleOf, examplePath } from '../examples/path'
import { motionOf, motionPath } from '../motion/path'
import { responsiveOf, responsivePath } from '../responsive/path'

/**
 * Where an experiment, or saved work with a component, a comparison, an example, a responsive page or
 * a movement, is opened. Apart from the experiments, so that a link to one does not load them all.
 */
export const experimentPath = (id: string) => {
  const [component, comparison, example] = [componentOf(id), comparisonOf(id), exampleOf(id)]
  const page = responsiveOf(id)
  if (page) return responsivePath(page)
  const movement = motionOf(id)
  if (movement) return motionPath(movement)
  if (example) return examplePath(example)
  if (comparison) return comparisonPath(comparison)
  return component ? componentPath(component) : `/lab/${id}`
}
