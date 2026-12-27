import type { Scene } from '../experiments/schema'

const page = `body {
  margin: 0;
  padding: 24px;
  font: 16px/1.5 system-ui, sans-serif;
  color: #1c2430;
  background: #ffffff;
  color-scheme: light;
}`

/** Pictures cannot come from anywhere else, so they are part of the page. Both are 300 by 200. */
const picture = (shapes: string) =>
  `data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200' preserveAspectRatio='none'>${shapes}</svg>`.replace(/[<>#]/g, encodeURIComponent)}`
const hill = picture(
  "<path fill='#b9cbe0' d='M0 0h300v200H0z'/><circle cx='200' cy='80' r='40' fill='#fff'/><path fill='#1c2430' d='M0 200 110 90l110 110z'/>",
)
const face = picture(
  "<path fill='#b9cbe0' d='M0 0h300v200H0z'/><circle cx='150' cy='85' r='45' fill='#1c2430'/><path fill='#1c2430' d='M70 200a80 60 0 0 1 160 0z'/>",
)

const article = {
  html: `<article class="story">
  <h1>Thirty years in one jacket</h1>
  <p class="intro">It has new cuffs, a second zip and most of its first lining.</p>
  <p>We asked its owner what a repair costs, and what it saves.</p>
</article>`,
  base: `${page}

h1 {
  margin: 0 0 8px;
  font-size: 22px;
  line-height: 1.2;
}

p {
  margin: 16px 0;
}

p:last-child {
  margin-bottom: 0;
}`,
}

/** Example components that experiments change. */
export const scenes: Scene[] = [
  { id: 'article', title: 'Article', target: '.story', ...article },
  { id: 'paragraphs', title: 'Article introduction', target: '.intro', ...article },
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
  {
    id: 'nav-bag',
    title: 'Navigation with a bag',
    target: '.bag',
    html: `<nav class="links">
  <a href="/jackets">Jackets</a>
  <a href="/repairs">Repairs</a>
  <a class="bag" href="/bag">Bag</a>
</nav>`,
    base: `${page}

.links {
  display: flex;
  gap: 8px;
  background: #e6e9ee;
}

a {
  padding: 8px 12px;
  color: inherit;
  background: #ffffff;
  text-decoration: none;
}`,
  },
  {
    id: 'search-bar',
    title: 'Search bar',
    target: '.search',
    html: `<form class="bar">
  <span class="shop">Northwind</span>
  <input class="search" type="search" aria-label="Search the shop" placeholder="Jackets">
  <button class="go">Go</button>
</form>`,
    base: `${page}

.bar {
  display: flex;
  gap: 8px;
  padding: 8px;
  background: #e6e9ee;
}

.shop {
  padding: 6px 8px;
  color: #ffffff;
  background: #1c2430;
}

.search {
  box-sizing: border-box;
  width: 90px;
  margin: 0;
  padding: 6px 8px;
  border: 1px solid #55606f;
  border-radius: 0;
  font: inherit;
  color: inherit;
  background: #ffffff;
  appearance: none;
}

.go {
  margin: 0;
  padding: 6px 12px;
  border: 0;
  border-radius: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}

@media (width < 480px) {
  body {
    padding: 16px;
  }
}`,
  },
  {
    id: 'newsletter',
    title: 'Newsletter form',
    target: '.email',
    html: `<form class="news">
  <label for="email">News about repairs</label>
  <div class="row">
    <input class="email" id="email" type="email" placeholder="you@example.com">
    <button>Send</button>
  </div>
</form>`,
    base: `${page}

.news {
  max-width: 440px;
}

label {
  display: block;
  margin-bottom: 4px;
}

.row {
  display: flex;
  gap: 8px;
}

.email {
  box-sizing: border-box;
  width: 160px;
  margin: 0;
  padding: 8px;
  border: 1px solid #55606f;
  font: inherit;
  color: inherit;
  background: #ffffff;
}

button {
  margin: 0;
  padding: 8px 14px;
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'jacket-cards',
    title: 'Row of cards',
    target: '.about',
    html: `<div class="cards">
  <article class="card">
    <h2>Field</h2>
    <p class="about">Waxed cotton.</p>
    <button>Choose</button>
  </article>
  <article class="card">
    <h2>Harbour</h2>
    <p class="about">Heavy wool with a high collar. Made for wind, rain and early mornings.</p>
    <button>Choose</button>
  </article>
</div>`,
    base: `${page}

.cards {
  display: flex;
  gap: 12px;
  max-width: 440px;
}

.card {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  padding: 12px;
  background: #e6e9ee;
}

h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.about {
  margin: 0 0 12px;
}

button {
  padding: 8px;
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'notice',
    title: 'Notice',
    target: '.notice',
    html: `<p class="notice">Your jacket is back from repair. It needed a new zip and two buttons, and we cleaned the lining while it was open. You can wear it the day you pick it up.</p>
<p class="next">Collect it before Friday, or we will post it.</p>`,
    base: `${page}

p {
  margin: 0 0 16px;
}`,
  },
  {
    id: 'tip',
    title: 'Tip in an article',
    target: '.tip',
    html: `<p>Repairs start with a parcel.</p>
<aside class="tip">
  <h2>Before you post it</h2>
  <p>Empty the pockets and close the zip.</p>
</aside>
<p>We write to you when it arrives.</p>`,
    base: `${page}

p {
  margin: 0;
}

.tip h2 {
  margin: 16px 0 8px;
  font-size: 18px;
}

.tip p {
  margin: 0 0 16px;
}`,
  },
  {
    id: 'repair',
    title: 'Progress of a repair',
    target: '.bar',
    html: `<section class="order">
  <h2>Your repair</h2>
  <div class="track">
    <div class="bar">Zip</div>
  </div>
  <p>The new zip is in. The lining comes next.</p>
</section>`,
    base: `${page}

.order {
  max-width: 400px;
  padding: 16px;
  background: #e6e9ee;
}

h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.track {
  background: #ffffff;
}

p {
  margin: 8px 0 0;
}`,
  },
  {
    id: 'image-card',
    title: 'Image card',
    target: '.photo',
    html: `<article class="post">
  <img class="photo" src="${hill}" alt="A white sun beside a dark hill">
  <h2>Where the jacket has been</h2>
  <p>Three repairs, two owners, one hill.</p>
</article>`,
    base: `${page}

.post {
  max-width: 320px;
}

.photo {
  display: block;
  background: #e6e9ee;
}

h2 {
  margin: 12px 0 4px;
  font-size: 18px;
}

p {
  margin: 0;
}`,
  },
  {
    id: 'review',
    title: 'Customer review',
    target: '.face',
    html: `<figure class="review">
  <img class="face" src="${face}" alt="Portrait of Mara">
  <figcaption>They kept my old lining. Mara, after her second repair</figcaption>
</figure>`,
    base: `${page}

.review {
  max-width: 320px;
  margin: 0;
}

.face {
  display: block;
  margin-bottom: 8px;
}`,
  },
  {
    id: 'quote',
    title: 'Quote',
    target: '.quote',
    html: `<blockquote class="quote">I bought it once and had it mended four times.</blockquote>
<p>Mara, customer since 1996</p>`,
    base: `${page}

.quote {
  margin: 0 0 12px;
  padding-block: 8px;
  border-inline-start: 4px solid #1c2430;
}

p {
  margin: 0;
}`,
  },
  {
    id: 'two-languages',
    title: 'Notice in Arabic and English',
    target: '.note',
    html: `<p class="note" lang="ar" dir="rtl">معطفك جاهز. يمكنك استلامه اليوم.</p>
<p class="note">Your coat is ready. You can collect it today.</p>`,
    base: `${page}

.note {
  margin: 0 0 12px;
  padding-block: 8px;
  border-inline-start: 4px solid #1c2430;
}`,
  },
  {
    id: 'buy-button',
    title: 'Button in a shop',
    target: '.buy',
    html: `<h2>Field jacket</h2>
<button class="buy">Add to bag</button>
<p>Repairs are free for ten years.</p>`,
    base: `${page}

h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.buy {
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}

p {
  margin: 8px 0 0;
}`,
  },
  {
    id: 'status',
    title: 'Status label',
    target: '.tag',
    html: `<h2>Field jacket</h2>
<p class="tag">Repaired</p>
<p>New zip, new cuffs.</p>`,
    base: `${page}

h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

p {
  margin: 0 0 8px;
}`,
  },
  {
    id: 'answer',
    title: 'Question and answer',
    target: '.answer',
    html: `<h2>How long does a repair take?</h2>
<p class="answer">Most repairs take two weeks. A new lining takes four, because we cut it by hand. We write to you before we start, and again when your jacket is on its way home.</p>
<h2>Do you repair other brands?</h2>`,
    base: `${page}

h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.answer {
  max-width: 420px;
  margin: 0 0 24px;
}

@media (prefers-reduced-motion: reduce) {
  .answer {
    transition: none !important;
  }
}`,
  },
]
