import { highlight, type Token } from '@/engines/code/highlight'

const colours = {
  name: 'text-code-name',
  property: 'text-code-property',
  value: 'text-code-value',
  string: 'text-code-string',
  comment: 'text-fg-2',
  mark: 'text-fg-2',
}

const colour = ({ kind, text }: Token, key: number) =>
  kind === 'plain' ? (
    text
  ) : (
    <span key={key} className={colours[kind]}>
      {text}
    </span>
  )

/** The same colours, with the code cut into its lines. */
export function highlightedLines(code: string, language: 'css' | 'html') {
  const lines: Token[][] = [[]]
  for (const { kind, text } of highlight(code, language))
    text.split('\n').forEach((part, index) => {
      if (index > 0) lines.push([])
      if (part) lines.at(-1)!.push({ kind, text: part })
    })
  return lines.map((tokens) => tokens.map(colour))
}

/** Code in the same colours as in the editor. `marked` is a part to point out. */
export function Highlighted({
  code,
  language,
  marked,
}: {
  code: string
  language: 'css' | 'html'
  marked?: { start: number; end: number }
}) {
  const tokens = highlight(code, language)
  if (!marked) return <>{tokens.map(colour)}</>
  let at = 0
  let first = 0
  let last = 0
  for (const { text } of tokens) {
    if (at < marked.start) first++
    if (at < marked.end) last++
    at += text.length
  }
  return (
    <>
      {tokens.slice(0, first).map(colour)}
      <mark className="bg-transparent font-semibold text-inherit">
        {tokens.slice(first, last).map((token, key) => (
          // Not on spaces that start a line, so that the marking follows the text.
          <span key={key} className={token.text.includes('\n') ? undefined : 'bg-surface-2 py-0.5'}>
            {colour(token, key)}
          </span>
        ))}
      </mark>
      {tokens.slice(last).map(colour)}
    </>
  )
}
