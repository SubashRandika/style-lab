// Splits code into pieces that can be coloured. It only decides colours: what the code means is for
// the browser to say. The pieces joined together are always exactly the text that came in.

export type TokenKind = 'name' | 'property' | 'value' | 'string' | 'comment' | 'mark' | 'plain'
export type Token = { kind: TokenKind; text: string }

// Comments and strings may be unfinished, because learners see their own code here.
const CSS =
  /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?|url\([^)"']*\)|\s+|#[\w-]+|[+-]?(?:\d+\.?\d*|\.\d+)(?:%|[a-z]+)?|(?:\\[\s\S]|[@\w-]|[^\0-\x7f])+|[\s\S]/gi

function css(source: string): Token[] {
  const pieces = source.match(CSS) ?? []
  let depth = 0
  let part: 'start' | 'selector' | 'property' | 'value' = 'start'
  return pieces.map((text, at) => {
    if (/^\s/.test(text)) return { kind: 'plain', text }
    if (text.startsWith('/*')) return { kind: 'comment', text }
    if (/^[{};]$/.test(text)) {
      depth = Math.max(0, depth + (text === '{' ? 1 : text === '}' ? -1 : 0))
      part = 'start'
      return { kind: 'mark', text }
    }
    if (part === 'start') {
      let end = at
      while (end < pieces.length && !/^[{};]$/.test(pieces[end]!)) end++
      if (pieces[end] === '{') part = 'selector'
      else if (text.startsWith('@')) part = 'value'
      else part = depth ? 'property' : 'selector'
    }
    if (/^["']/.test(text)) return { kind: 'string', text }
    if (text.startsWith('@')) return { kind: 'name', text }
    if (part === 'property' && text === ':') part = 'value'
    else if (part === 'selector' && /^[.:#&*]/.test(text)) return { kind: 'name', text }
    if (text.length === 1 && !/\w/.test(text)) return { kind: 'mark', text }
    if (part === 'selector') return { kind: 'name', text }
    return { kind: part === 'property' || text.startsWith('--') ? 'property' : 'value', text }
  })
}

const TEXT = /<!--[\s\S]*?(?:-->|$)|<[/!]?(?=[a-z])|[^<]+|</giy
const TAG = /\/?>|"[^"]*"?|'[^']*'?|\s+|=|[^\s"'<>=/]+|[\s\S]/gy

function html(source: string): Token[] {
  const tokens: Token[] = []
  let inTag = false
  let before = ''
  for (let at = 0; at < source.length;) {
    const pattern = inTag ? TAG : TEXT
    pattern.lastIndex = at
    const text = pattern.exec(source)![0]
    at += text.length
    let kind: TokenKind = 'plain'
    if (!inTag) {
      if (text.startsWith('<!--')) kind = 'comment'
      else if (/^<./.test(text) || (text === '<' && /[a-z]/i.test(source[at] ?? ''))) {
        kind = 'mark'
        inTag = true
      }
    } else if (/^\s/.test(text)) {
      tokens.push({ kind, text })
      continue
    } else if (/^["']/.test(text) || before === '=') kind = 'string'
    else if (/^(\/?>|[=/<])$/.test(text)) {
      kind = 'mark'
      if (text.endsWith('>')) inTag = false
    } else kind = before.startsWith('<') ? 'name' : 'property'
    before = text
    tokens.push({ kind, text })
  }
  return tokens
}

export const highlight = (source: string, language: 'css' | 'html') =>
  language === 'css' ? css(source) : html(source)
