import { specificity, split } from './cascade'

// Apart from picking.ts, which every preview loads.

/** How specific each selector of a list is. A nested one counts the rules around it as well. */
export function strengths(chain: string[]) {
  const whole = chain.reduce((outer, inner) =>
    split(inner)
      .map((one) =>
        one.includes('&') ? one.replaceAll('&', `:is(${outer})`) : `:is(${outer}) ${one}`,
      )
      .join(),
  )
  const names = split(chain.at(-1)!)
  return split(whole).map((one, index) => ({
    selector: names[index]!.trim(),
    specificity: specificity(one),
  }))
}
