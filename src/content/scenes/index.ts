import type { Scene } from '../experiments/schema'

const page = `body {
  margin: 0;
  padding: 24px;
  font: 16px/1.5 system-ui, sans-serif;
  color: #1c2430;
  background: #ffffff;
  color-scheme: light;
}`

/** Example components that experiments change. */
export const scenes: Scene[] = [
  {
    id: 'site-nav',
    title: 'Site navigation',
    target: '.site-nav',
    html: `<nav class="site-nav">
  <a href="/">Northwind</a>
  <a href="/jackets">Jackets</a>
  <a href="/repairs">Repairs</a>
  <a href="/bag">Bag</a>
</nav>
<h1>Field jackets, made to be repaired</h1>
<p>Send yours back whenever a seam goes. We will fix it and post it home.</p>`,
    base: `${page}

.site-nav a {
  padding: 8px 12px;
  border-radius: 4px;
  color: inherit;
  background: #e6e9ee;
  text-decoration: none;
}

.site-nav a:first-child {
  color: #ffffff;
  background: #1c2430;
}

h1 {
  margin: 32px 0 8px;
  font-size: 22px;
  line-height: 1.2;
}

p {
  margin: 0;
  color: #55606f;
}

@media (width < 480px) {
  body {
    padding: 16px;
  }

  .site-nav a {
    padding: 8px 6px;
    font-size: 14px;
  }
}`,
  },
  {
    id: 'product-card',
    title: 'Product card',
    target: '.card',
    html: `<article class="card">
  <h2>Field jacket</h2>
  <p>Waxed cotton with a warm lining. Made to be repaired.</p>
  <a href="/jackets/field">See the jacket</a>
</article>
<p class="next">Next in the shop: the Harbour sweater, knitted in one piece.</p>`,
    base: `${page}

.card h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.card p {
  margin: 0 0 12px;
}

.card a {
  color: inherit;
}

.next {
  margin: 0;
  padding-top: 8px;
  border-top: 1px solid #aab4c2;
}`,
  },
]
