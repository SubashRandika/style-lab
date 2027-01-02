// The CSS text is the only record of a learner's styles. This file finds declarations in it and
// changes one at a time, leaving everything else exactly as it was written. It only locates text:
// what a value means, and whether it is valid, is for the browser to say.

export type Declaration = {
  property: string
  /** Without !important and without comments. */
  value: string
  important: boolean
  /** The whole declaration, without its semicolon. */
  start: number
  end: number
  /** The value as written, without !important. */
  valueStart: number
  valueEnd: number
  /** Whether a semicolon follows. */
  closed: boolean
}
export type Rule = {
  selector: string
  /** The whole rule, from its selector to its closing bracket. */
  start: number
  end: number
  /** Just after the opening bracket. */
  bodyStart: number
  declarations: Declaration[]
  /** What is inside a block such as @media or @keyframes. */
  rules: Rule[]
  /** Text in the place of a declaration that is none, such as a note after two slashes. */
  unread: { text: string; start: number }[]
}

export type Accepts = (property: string, value: string) => boolean
/** The browser decides. Tests without a browser pass their own answer. */
export const browserAccepts: Accepts = (property, value) =>
  property.startsWith('--') || CSS.supports(property, value)

const COMMENT = /\/\*[\s\S]*?\*\//g
const plain = (text: string) => text.replace(COMMENT, ' ').replace(/\s+/g, ' ').trim()

/** Moves past one thing that can hide brackets and semicolons. -1 means it never ends. */
function skip(css: string, at: number): number {
  const char = css[at]
  if (char === '\\') return at + 2
  if (char === '/' && css[at + 1] === '*') {
    const end = css.indexOf('*/', at + 2)
    return end < 0 ? -1 : end + 2
  }
  if (char === '"' || char === "'") {
    for (let i = at + 1; i < css.length; i++) {
      if (css[i] === '\\') i++
      else if (css[i] === char) return i + 1
      else if (css[i] === '\n') return -1
    }
    return -1
  }
  const close = { '(': ')', '[': ']', '{': '}' }[char!]
  if (!close) return at + 1
  for (let i = at + 1; i < css.length;) {
    if (css[i] === close) return i + 1
    if (/[)\]}]/.test(css[i]!)) return -1
    i = skip(css, i)
    if (i < 0) return -1
  }
  return -1
}

function declarationAt(css: string, start: number, end: number): Declaration | undefined {
  while (end > start && /\s/.test(css[end - 1]!)) end--
  const colon = css.indexOf(':', start)
  if (colon < 0 || colon >= end) return
  const property = plain(css.slice(start, colon))
  if (!/^-{0,2}[a-z_][\w-]*$/i.test(property)) return
  let valueStart = colon + 1
  while (valueStart < end && /\s/.test(css[valueStart]!)) valueStart++
  const important = /\s*!\s*important\s*$/i.exec(css.slice(valueStart, end))
  const valueEnd = important ? valueStart + important.index : end
  return {
    property: property.startsWith('--') ? property : property.toLowerCase(),
    value: plain(css.slice(valueStart, valueEnd)),
    important: Boolean(important),
    start,
    end,
    valueStart,
    valueEnd,
    closed: css[end] === ';' || /^\s*;/.test(css.slice(end)),
  }
}

type Block = Pick<Rule, 'rules' | 'declarations' | 'unread' | 'end'> & { complete: boolean }

function readBlock(css: string, from: number, inside: boolean): Block {
  const block: Block = {
    rules: [],
    declarations: [],
    unread: [],
    end: css.length,
    complete: !inside,
  }
  let at = from
  while (at < css.length) {
    if (/[\s;]/.test(css[at]!) || css.startsWith('/*', at)) {
      const next = skip(css, at)
      if (next < 0) return { ...block, complete: false }
      at = next
      continue
    }
    if (css[at] === '}') {
      if (inside) return { ...block, end: at, complete: true }
      return { ...block, complete: false }
    }
    const start = at
    const custom = /^--[\w-]+\s*:/.test(css.slice(at, at + 200))
    while (
      at < css.length &&
      !(css[at] === ';' || css[at] === '}' || (css[at] === '{' && !custom))
    ) {
      const next = skip(css, at)
      if (next < 0) return { ...block, complete: false }
      at = next
    }
    if (css[at] === '{') {
      const body = readBlock(css, at + 1, true)
      const selector = plain(css.slice(start, at))
      const end = Math.min(css.length, body.end + 1)
      block.rules.push({
        selector,
        start,
        end,
        bodyStart: at + 1,
        declarations: body.declarations,
        rules: body.rules,
        unread: body.unread,
      })
      if (!body.complete) return { ...block, complete: false }
      at = body.end + 1
    } else {
      const declaration = inside && declarationAt(css, start, at)
      if (declaration) block.declarations.push(declaration)
      else if (inside) block.unread.push({ text: plain(css.slice(start, at)), start })
    }
  }
  return block
}

export const tidy = (selector: string) => plain(selector).replace(/\s*([>+~,])\s*/g, '$1')

let last: { css: string; block: Block } | undefined
/** Every control asks about the same text after each change, so the last answer is kept. */
function read(css: string) {
  if (last?.css !== css) last = { css, block: readBlock(css, 0, false) }
  return last.block
}

/** Whether every bracket, quote and comment is closed. The browser guesses when one is not. */
export const isComplete = (css: string) => read(css).complete

/** Every rule outside @media and similar blocks, and those blocks themselves. */
export const rulesOf = (css: string) => read(css).rules

const KEYFRAMES = /^@(?:-\w+-)?keyframes\s+(.+)$/i
export type NamedRule = { name: string; rule: Rule }
/** Every @keyframes block, also inside @media and similar blocks. */
export const keyframeRules = (rules: Rule[]): NamedRule[] =>
  rules.flatMap((rule) => {
    const name = KEYFRAMES.exec(rule.selector)?.[1]
    return name ? { name: name.replace(/^(["'])(.*)\1$/, '$2'), rule } : keyframeRules(rule.rules)
  })

const STEP = ' { '
/** Names a step of @keyframes, so that its values are read and written like those of any rule. */
export const stepRule = (name: string, selector: string) => `@keyframes ${name}${STEP}${selector}`

/** Rules for exactly this selector, outside @media and similar blocks, or a step of @keyframes. */
export function rulesFor(css: string, selector: string) {
  const [outer, step] = selector.split(STEP)
  const own = (rules: Rule[], wanted: string) =>
    rules.filter((rule) => tidy(rule.selector) === tidy(wanted))
  if (step === undefined) return own(rulesOf(css), selector)
  const name = KEYFRAMES.exec(outer!)?.[1]
  // Of two blocks with one name the browser uses the last.
  const block = keyframeRules(rulesOf(css)).findLast((one) => one.name === name)
  return block ? own(block.rule.rules, step) : []
}

export const declarationsFor = (css: string, selector: string) =>
  rulesFor(css, selector).flatMap((rule) => rule.declarations)

/** The declaration the browser would use: the last valid one, with !important first. */
export function winner(all: Declaration[], property: string, accepts: Accepts) {
  const own = all.filter((one) => one.property === property)
  const valid = own.filter((one) => accepts(property, one.value))
  return valid.findLast((one) => one.important) ?? valid.at(-1) ?? own.at(-1)
}

export const readValue = (
  css: string,
  selector: string,
  property: string,
  accepts = browserAccepts,
) => winner(declarationsFor(css, selector), property, accepts)?.value

/** One value that can stand in a declaration without changing the text around it. */
export function isSingleValue(value: string) {
  if (!value.trim()) return false
  for (let at = 0; at < value.length;) {
    if (/[;{}!)\]]/.test(value[at]!)) return false
    at = skip(value, at)
    if (at < 0 || at > value.length) return false
  }
  return true
}

/** Undefined when the text has an unclosed bracket, because then there is no safe place to write. */
export function writeValue(
  css: string,
  selector: string,
  property: string,
  value: string,
  accepts = browserAccepts,
): string | undefined {
  if (!isComplete(css) || !isSingleValue(value)) return
  const rules = rulesFor(css, selector)
  const current = winner(
    rules.flatMap((rule) => rule.declarations),
    property,
    accepts,
  )
  if (current) return css.slice(0, current.valueStart) + value + css.slice(current.valueEnd)

  const rule = rules.at(-1)
  if (!rule && selector.includes(STEP)) return
  if (!rule) return `${css.trimEnd()}\n\n${selector} {\n  ${property}: ${value};\n}\n`.trimStart()
  const last = rule.declarations.at(-1)
  if (!last) {
    const rest = css.slice(rule.bodyStart)
    const deep = /(?:^|\n)([ \t]*)$/.exec(css.slice(0, rule.start))?.[1] ?? ''
    return `${css.slice(0, rule.bodyStart)}\n${deep}  ${property}: ${value};${/^\s*\n/.test(rest) ? '' : `\n${deep}`}${rest}`
  }
  const indent = /(?:^|\n)([ \t]*)$/.exec(css.slice(0, last.start))?.[1]
  const gap = indent === undefined ? ' ' : `\n${indent}`
  const end = last.closed ? css.indexOf(';', last.end) + 1 : last.end
  return `${css.slice(0, end)}${last.closed ? '' : ';'}${gap}${property}: ${value};${css.slice(end)}`
}

/** Takes every declaration of a property out of the rules for a selector. */
export function removeValue(css: string, selector: string, property: string): string | undefined {
  if (!isComplete(css)) return
  return declarationsFor(css, selector)
    .filter((one) => one.property === property)
    .reverse()
    .reduce((text, { start, end, closed }) => {
      const before = text.slice(0, start).replace(/\n?[ \t]*$/, '')
      return before + text.slice(closed ? text.indexOf(';', end) + 1 : end)
    }, css)
}

/** Gives the rules for one selector the text they have in `original`, and leaves the others alone. */
export function restoreRules(css: string, original: string, selector: string): string | undefined {
  if (!isComplete(css)) return
  const before = rulesFor(original, selector).map(({ start, end }) => original.slice(start, end))
  const now = rulesFor(css, selector)
  const missing = before.slice(now.length)
  const kept = now.reduceRight((text, { start, end }, index) => {
    const rule = before[index]
    if (rule !== undefined) return text.slice(0, start) + rule + text.slice(end)
    return text.slice(0, start).trimEnd() + text.slice(end)
  }, css)
  return [kept, ...missing].join('\n\n')
}

/** Splits "1px calc(2px + 3px)" into its parts. */
export function splitValue(value: string, between = /\s/) {
  const parts: string[] = []
  let part = ''
  for (let at = 0; at < value.length;) {
    const next = skip(value, at)
    const end = next < 0 ? value.length : next
    if (between.test(value[at]!)) {
      if (part) parts.push(part)
      part = ''
    } else part += value.slice(at, end)
    at = end
  }
  return part ? [...parts, part] : parts
}
