// Builds src/registry/data from the pinned data packages.
//   npm run registry           writes the files
//   npm run registry:check     fails if they are out of date
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { moduleFor } from './modules.mjs'

const require = createRequire(import.meta.url)
const packageRoot = (name) => new URL(`../../node_modules/${name}/`, import.meta.url)
const readJson = (url) => JSON.parse(readFileSync(url, 'utf8'))

const webref = readJson(new URL('css.json', packageRoot('@webref/css')))
const compat = require('@mdn/browser-compat-data').css
const { features } = await import('web-features')

const browsers = [
  'chrome',
  'edge',
  'firefox',
  'safari',
  'chrome_android',
  'firefox_android',
  'safari_ios',
]

const baseline = {}
for (const feature of Object.values(features))
  Object.assign(baseline, feature.status?.by_compat_key)

const text = (html = '') =>
  html
    .replace(/<\/?[a-z]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
const code = (html = '') => {
  const found = html.match(/<code>(.*?)<\/code>/)
  return found && text(found[0])
}

/** The most useful statement: plain support first, then prefixed, renamed or behind a flag. */
function supportIn(statements) {
  if (!statements) return { since: null, note: 'unknown' }
  const usable = [statements].flat().filter((one) => one.version_added && !one.version_removed)
  const plain = usable.find((one) => !one.prefix && !one.alternative_name && !one.flags)
  const best = plain ?? usable.find((one) => !one.flags) ?? usable[0]
  if (!best) return { since: null }
  const note =
    best.version_added === 'preview'
      ? 'preview'
      : best.flags
        ? 'flag'
        : best.prefix
          ? 'prefix'
          : best.alternative_name
            ? 'renamed'
            : best.partial_implementation
              ? 'partial'
              : undefined
  return { since: best.version_added, note }
}

const functionNames = new Set(
  Object.values(compat.types).map((entry) => code(entry.__compat.description)),
)

const byName = (list) => new Map(list.map((item) => [item.name, item]))
const spec = {
  properties: byName(webref.properties),
  selectors: byName(webref.selectors),
  atRules: byName(webref.atrules),
  functions: byName(webref.functions),
  types: byName(webref.types),
}

/** What a feature is called, and its record in the specifications. */
const describe = {
  properties: (key) =>
    key === 'custom-property'
      ? { kind: 'property', name: '--*' }
      : { kind: 'property', name: key, record: spec.properties.get(key) },
  'at-rules': (key) => ({
    kind: 'at-rule',
    name: `@${key}`,
    record: spec.atRules.get(`@${key}`),
  }),
  selectors(key, description) {
    const pseudo = code(description)?.match(/^::?[\w-]+(\(\))?$/)?.[0]
    // Without its own description, a selector is named after its key.
    const options = [pseudo, `:${key}`, `::${key}`, `:${key}()`, `::${key}()`].filter(Boolean)
    const found = options.find((name) => spec.selectors.has(name))
    if (pseudo) return { kind: 'selector', name: pseudo, record: spec.selectors.get(found) }
    if (description) return { kind: 'selector', name: text(description) }
    if (!found) throw new Error(`No name for selector "${key}"`)
    return { kind: 'selector', name: found, record: spec.selectors.get(found) }
  },
  types(key, description) {
    const name = code(description) ?? (text(description) || `<${key}>`)
    return name.endsWith('()')
      ? { kind: 'function', name, record: spec.functions.get(name) }
      : { kind: 'type', name, record: spec.types.get(name) }
  },
}

const facts = Object.entries(describe).flatMap(([group, identify]) =>
  Object.entries(compat[group]).map(([key, entry]) => {
    const { support, status, description, mdn_url, spec_url } = entry.__compat
    const { kind, name, record = {} } = identify(key, description)
    const base = baseline[`css.${group}.${key}`]
    const owner = moduleFor(kind, key)
    if (!owner) throw new Error(`No module for ${kind} "${key}". Add a rule in modules.mjs.`)
    // Functions that only exist inside this feature, such as linear-gradient() in <gradient>.
    const includes = [
      ...new Set(
        Object.values(entry)
          .map((child) => code(child.__compat?.description))
          .filter((child) => /^[\w-]+\(\)$/.test(child ?? '') && !functionNames.has(child)),
      ),
    ]
    return {
      id: `${kind}:${key}`,
      kind,
      key,
      name,
      module: owner,
      syntax: record.syntax,
      initial: record.initial,
      inherited: record.inherited,
      appliesTo: record.appliesTo,
      percentages: record.percentages,
      computedValue: record.computedValue,
      animationType: record.animationType,
      longhands: record.longhands?.filter((longhand) => compat.properties[longhand]),
      aliasOf: record.legacyAliasOf,
      includes: kind !== 'selector' && includes.length ? includes : undefined,
      baseline: !base ? 'unknown' : { high: 'widely', low: 'newly' }[base.baseline] || 'limited',
      baselineSince: base?.baseline_low_date,
      support: Object.fromEntries(browsers.map((name) => [name, supportIn(support[name])])),
      experimental: status?.experimental || undefined,
      deprecated: status?.deprecated || undefined,
      vendor: key.startsWith('-') || undefined,
      spec: record.href ?? [spec_url].flat()[0],
      mdn: mdn_url,
    }
  }),
)

const sources = Object.fromEntries(
  ['@webref/css', '@mdn/browser-compat-data', 'web-features'].map((name) => [
    name,
    readJson(new URL('package.json', packageRoot(name))).version,
  ]),
)

// One fact per line, so that a package update is a readable difference.
const lines = facts.map((fact) => JSON.stringify(fact)).join(',\n')
const files = {
  'facts.json': `[\n${lines}\n]\n`,
  'sources.json': `${JSON.stringify(sources, null, 2)}\n`,
}

const check = process.argv.includes('--check')
for (const [name, content] of Object.entries(files)) {
  const url = new URL(`../../src/registry/data/${name}`, import.meta.url)
  // Git may check files out with Windows line endings.
  const current = existsSync(url) ? readFileSync(url, 'utf8').replaceAll('\r\n', '\n') : ''
  if (current === content) continue
  if (check) {
    console.error(`src/registry/data/${name} is out of date. Run "npm run registry".`)
    process.exitCode = 1
  } else writeFileSync(url, content)
}
console.log(`${facts.length} features, ${check ? 'checked' : 'written'}`)
