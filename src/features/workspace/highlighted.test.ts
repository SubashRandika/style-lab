import { expect, test } from 'vitest'
import { experiments } from '@/content/experiments'
import { scenes } from '@/content/scenes'
import { highlight } from '@/engines/code/highlight'

const joined = (source: string, language: 'css' | 'html') =>
  highlight(source, language)
    .map(({ text }) => text)
    .join('')

test('the code of every example keeps exactly the same text', () => {
  for (const { html, base } of scenes) {
    expect(joined(html, 'html')).toBe(html)
    expect(joined(base, 'css')).toBe(base)
  }
  for (const { css } of experiments) expect(joined(css, 'css')).toBe(css)
})

test('code that stops anywhere keeps its text too', () => {
  const { html, base } = scenes[0]!
  for (let end = 0; end < html.length; end++) {
    expect(joined(html.slice(0, end), 'html')).toBe(html.slice(0, end))
  }
  for (let end = 0; end < Math.min(base.length, 1500); end++) {
    expect(joined(base.slice(0, end), 'css')).toBe(base.slice(0, end))
  }
})
