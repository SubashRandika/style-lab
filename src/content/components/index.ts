import { isComplete, rulesOf } from '@/engines/css/source'
import type { ExperimentData } from '../experiments/data'
import type { PropertyInfo } from '../experiments/schema'
import { application } from './application'
import { forms } from './forms'
import { marketing } from './marketing'
import { navigation } from './navigation'
import { componentPath, workKey } from './path'
import { saas } from './saas'
import type { Component } from './schema'
import { shop } from './shop'

export const studio = {
  title: 'Real-World Studio',
  summary:
    'Parts of real pages. Open one, select anything in it, and change the CSS that makes it look that way.',
}

/** Real parts of real pages. They work without scripts, because a preview runs none. */
export const components: Component[] = [
  ...navigation,
  ...shop,
  ...saas,
  ...forms,
  ...marketing,
  ...application,
]

/** The page around a component. Learners can read it but not change it. */
export const baseOf = ({ wide }: Pick<Component, 'wide'>) => `*,
::before,
::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: ${wide ? '0' : '24px'};
  font: 16px/1.5 system-ui, sans-serif;
  color: #1c2430;
  background: #f6f8fb;
  color-scheme: light;
}

img {
  display: block;
  max-width: 100%;
}

button,
input,
select {
  color: inherit;
  font: inherit;
}

:focus-visible {
  outline: 2px solid #1f5f4a;
  outline-offset: 2px;
}`

/** A component as something the workspace can show. `property` is the one it is opened for. */
export function componentData(
  component: Component,
  properties: PropertyInfo[],
  property?: string,
): ExperimentData {
  const { id, title, summary, start, html, css } = component
  const own = property ? usersOf(property, [component])[0] : undefined
  return {
    experiment: {
      id: workKey(id),
      property: property ?? properties[0]!.property,
      summary,
      scene: id,
      css,
      also: [],
    },
    scene: { id, title, html, base: baseOf(component), target: own?.selector ?? start },
    properties,
  }
}

/** Components with a rule that sets this property, and the first such rule. */
export const usersOf = (property: string, from = components) =>
  from.flatMap(({ id, title, css }) => {
    const rule = rulesOf(css).find(
      ({ selector, declarations }) =>
        /^\.[\w-]+$/.test(selector) && declarations.some((one) => one.property === property),
    )
    return rule ? [{ id, title, selector: rule.selector }] : []
  })

/** Links to them, each opening with that property. */
export const componentsWith = (property: string) =>
  usersOf(property).map(({ id, title }) => ({
    title,
    path: `${componentPath(id)}?property=${property}`,
  }))

export function checkComponents(all: Component[]) {
  const ids = new Set<string>()
  for (const { id, start, html, css } of all) {
    const fail = (message: string) => {
      throw new Error(`Component ${id}: ${message}`)
    }
    if (ids.has(id)) fail('has the same name as another one')
    ids.add(id)
    if (!isComplete(css)) fail('has CSS with an open bracket')
    if (!rulesOf(css).some(({ selector }) => selector === start)) fail(`has no rule for ${start}`)
    if (!new RegExp(`class="${start.slice(1)}[" ]`).test(html)) fail(`has no element ${start}`)
  }
  return all
}
