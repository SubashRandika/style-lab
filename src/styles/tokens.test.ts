import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const css = readFileSync('src/styles/tokens.css', 'utf8')
const tokens = Object.fromEntries(
  [...css.matchAll(/--([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(
    ([, name, light, dark]) => [name!, { light: light!, dark: dark! }],
  ),
)

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

const surfaces = ['bg', 'surface-1', 'surface-2', 'bench']
const text = ['fg', 'fg-2', 'accent', 'measure', 'success', 'warning', 'error']
const code = ['code-name', 'code-property', 'code-value', 'code-string']
const layers = [
  'box-margin',
  'box-border',
  'box-padding',
  'box-content',
  'flex-line',
  'flex-free',
  'flex-gap',
]

const pairs = surfaces.flatMap((on) => [
  ...[...text, ...code, ...layers].map((name) => ({ name, on, min: 4.5 })),
  { name: 'control', on, min: 3 },
])
for (const on of ['accent', 'accent-hover', 'accent-pressed']) {
  pairs.push({ name: 'on-accent', on, min: 4.5 })
}

test.each(pairs)('$name on $on is at least $min:1 in both themes', ({ name, on, min }) => {
  for (const theme of ['light', 'dark'] as const) {
    expect(contrast(tokens[name]![theme], tokens[on]![theme]), theme).toBeGreaterThanOrEqual(min)
  }
})

test('the X-Ray in the preview uses the light layer colours, because example pages are light', () => {
  const bridge = readFileSync('src/engines/preview/bridge.js', 'utf8')
  for (const name of [...layers, 'accent', 'fg'])
    expect(bridge).toContain(`'${tokens[name]!.light}'`)
})
