import type { Scene } from '../lessons/schema'

/** Example components that lessons are shown on. */
export const scenes: Scene[] = [
  {
    id: 'site-nav',
    title: 'Site navigation',
    target: '.site-nav',
    html: '<nav class="site-nav">\n  <a href="/">Northwind</a>\n  <a href="/jackets">Jackets</a>\n  <a href="/repairs">Repairs</a>\n  <a href="/bag">Bag</a>\n</nav>',
    css: '.site-nav {\n  display: flex;\n  gap: 8px;\n  justify-content: space-between;\n}',
  },
]
