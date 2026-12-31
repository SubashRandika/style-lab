// Changes the copy of a page that the preview gets, never what the learner wrote.

export type Stress = {
  text: 'usual' | 'long' | 'short'
  language: 'usual' | 'de' | 'ar' | 'ja'
  items: 'usual' | 'none' | 'one' | 'many'
  images: 'usual' | 'missing' | 'large'
  direction: 'usual' | 'rtl'
  writing: 'usual' | 'vertical-rl'
  size: 'usual' | '150' | '200'
}
export const usual: Stress = {
  text: 'usual',
  language: 'usual',
  items: 'usual',
  images: 'usual',
  direction: 'usual',
  writing: 'usual',
  size: 'usual',
}

export const MANY = 12
const LONGER = 4
const large = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600"><rect width="2400" height="1600" fill="silver"/><path d="M0 1600 900 500l600 700 300-300 600 700z" fill="gray"/></svg>',
)}`

/** Sample words, not a translation. */
const words = {
  de: 'Versandkostenfreie Lieferung innerhalb der Geschäftszeiten einschließlich Rücksendung sämtlicher Kleidungsstücke',
  ar: 'نصلح السترات القديمة بعناية ونرسلها إليك في الوقت المناسب دون أي رسوم إضافية',
  ja: '古い上着を丁寧に修理してお客様のご自宅まで無料でお届けいたします',
}

/** About as long as the text it replaces. */
function sample(language: keyof typeof words, length: number) {
  const source = words[language]
  if (language === 'ja') return source.repeat(Math.ceil(length / source.length)).slice(0, length)
  const all = source.split(' ')
  let result = all[0]!
  for (let at = 1; result.length < length; at++) result += ` ${all[at % all.length]}`
  return result
}

/** The largest group of neighbours that are alike: what a list is made of. */
function entries(body: HTMLElement) {
  let most: Element[] = []
  for (const parent of [body, ...body.querySelectorAll('*')]) {
    const groups = Map.groupBy(
      parent.children,
      (one) => `${one.localName}.${one.classList[0] ?? ''}`,
    )
    for (const group of groups.values())
      if (group.length > 1 && group.length > most.length) most = group
  }
  return most
}

export function stressHtml(html: string, { text, language, items, images }: Stress) {
  if ([text, language, items, images].every((one) => one === 'usual')) return html
  // Such a document runs no scripts and loads nothing. The frame cleans what it gets as always.
  const { head, body } = new DOMParser().parseFromString(html, 'text/html')

  if (items !== 'usual') {
    const list = entries(body)
    if (items === 'many')
      for (let at = list.length; at < MANY && list.length; at++)
        list.at(-1)!.parentElement!.append(list[at % list.length]!.cloneNode(true))
    else list.slice(items === 'one' ? 1 : 0).forEach((one) => one.remove())
  }

  if (text !== 'usual' || language !== 'usual') {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      const parent = node.parentElement!
      const [, before, words, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(node.data)!
      if (!words || parent.closest('style, script, svg, textarea')) continue
      let next = words
      if (language !== 'usual') {
        next = sample(language, words.length)
        parent.setAttribute('lang', language)
      }
      if (text === 'short') next = next.split(/\s+/)[0]!.slice(0, 12)
      if (text === 'long') next = Array(LONGER).fill(next).join(' ')
      node.data = before + next + after
    }
  }

  if (images !== 'usual')
    for (const image of body.querySelectorAll('img')) {
      image
        .closest('picture')
        ?.querySelectorAll('source')
        .forEach((one) => one.remove())
      image.removeAttribute('srcset')
      image.setAttribute('src', images === 'large' ? large : 'data:,')
    }
  // The parser moves some elements, such as a leading <style>, into the head.
  return head.innerHTML + body.innerHTML
}

/** Goes into the page around it, so that the CSS of the learner can still say otherwise. */
export function stressCss({ direction, writing, size }: Stress) {
  const body = [
    direction !== 'usual' && `direction: ${direction};`,
    writing !== 'usual' && `writing-mode: ${writing};`,
  ].filter(Boolean)
  return [
    size !== 'usual' && `:root { font-size: ${size}%; }`,
    body.length > 0 && `body { ${body.join(' ')} }`,
  ]
    .filter(Boolean)
    .join('\n')
}
