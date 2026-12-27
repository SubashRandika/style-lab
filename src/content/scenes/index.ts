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
  {
    id: 'sign-up-form',
    title: 'Sign-up form',
    target: '.field',
    html: `<form class="form">
  <label for="email">Email</label>
  <input class="field" id="email" type="email" placeholder="you@example.com">
  <button>Send me the news</button>
</form>`,
    base: `${page}

.form {
  max-width: 280px;
  padding: 16px;
  background: #e6e9ee;
}

label {
  display: block;
  margin-bottom: 4px;
}

.field {
  margin: 0 0 12px;
  border-color: #55606f;
  font: inherit;
  color: inherit;
  background: #ffffff;
}

button {
  padding: 10px 14px;
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'plan-picker',
    title: 'Plan picker',
    target: '.plan',
    html: `<div class="plans">
  <button class="plan">Once</button>
  <button class="plan">Monthly</button>
  <button class="plan">Yearly</button>
</div>
<p>Change or stop whenever you like.</p>`,
    base: `${page}

.plans {
  display: flex;
  flex-wrap: wrap;
  max-width: 420px;
  background: #e6e9ee;
}

.plan {
  border-color: #1c2430;
  font: inherit;
  color: inherit;
  background: #ffffff;
}

p {
  margin: 12px 0 0;
}`,
  },
]
