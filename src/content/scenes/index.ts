import type { Scene } from '../experiments/schema'
import { face, hill } from '../pictures'

const page = `body {
  margin: 0;
  padding: 24px;
  font: 16px/1.5 system-ui, sans-serif;
  color: #1c2430;
  background: #ffffff;
  color-scheme: light;
}`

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

/** How far a repair is. The bar gets its length from the rule, or from the HTML. */
const repair = (bar: string) => ({
  target: '.bar',
  html: `<section class="order">
  <h2>Your repair</h2>
  <div class="track">
    ${bar}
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
})

const inBag = {
  html: `<div class="line">
  <img class="thumb" src="${hill}" alt="">
  <span class="name">Field jacket</span>
  <span class="price">€240</span>
  <button class="edit">Edit</button>
</div>`,
  base: `${page}

.line {
  display: flex;
  gap: 12px;
  max-width: 440px;
  padding: 8px;
  background: #e6e9ee;
}

.thumb {
  width: 72px;
  height: 72px;
  object-fit: cover;
}

.name {
  flex-grow: 1;
}

.price {
  font-size: 20px;
}

button {
  margin: 0;
  padding: 6px 12px;
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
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
  { id: 'bag-line', title: 'Line in a bag', target: '.line', ...inBag },
  { id: 'bag-price', title: 'Price in a bag', target: '.price', ...inBag },
  {
    id: 'categories',
    title: 'List of categories',
    target: '.tags',
    html: `<ul class="tags">
  <li>Jackets</li>
  <li>Trousers</li>
  <li>Hats</li>
  <li>Bags</li>
  <li>Boots and shoes</li>
  <li>Sale</li>
  <li>New</li>
  <li>Repairs</li>
</ul>`,
    base: `${page}

.tags {
  box-sizing: border-box;
  max-width: 440px;
  margin: 0;
  padding: 12px;
  background: #e6e9ee;
  list-style: none;
}

li {
  padding: 4px 10px;
  background: #ffffff;
}`,
  },
  {
    id: 'customer',
    title: 'Customer beside a review',
    target: '.face',
    html: `<article class="review">
  <span class="face">MK</span>
  <p class="said">They kept my old lining and sent me a photo of every seam they had to open.</p>
</article>`,
    base: `${page}

.review {
  display: flex;
  gap: 12px;
  max-width: 440px;
}

.face {
  border-radius: 50%;
  color: #ffffff;
  background: #1c2430;
  line-height: 64px;
  text-align: center;
}

.said {
  margin: 0;
}`,
  },
  {
    id: 'shop-filters',
    title: 'Filters beside a list',
    target: '.side',
    html: `<div class="shop">
  <aside class="side">
    <h2>Filters</h2>
    <p>Wool, cotton, repaired</p>
  </aside>
  <div class="list">
    <h2>Jackets</h2>
    <p>Field, Harbour, Moor and nine more.</p>
  </div>
</div>`,
    base: `${page}

.shop {
  display: flex;
  gap: 12px;
  max-width: 560px;
}

.side,
.list {
  box-sizing: border-box;
  padding: 12px;
  background: #e6e9ee;
}

.list {
  flex: 1 1 0;
  min-width: 0;
}

h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

p {
  margin: 0;
}`,
  },
  {
    id: 'promises',
    title: 'Three promises',
    target: '.fact',
    html: `<div class="facts">
  <p class="fact">Mended by hand, for ten years</p>
  <p class="fact">Paid once</p>
  <p class="fact">Made to last</p>
</div>`,
    base: `${page}

.facts {
  display: flex;
  gap: 12px;
  max-width: 560px;
}

.fact {
  margin: 0;
  padding: 12px;
  background: #dfe6f0;
}`,
  },
  {
    id: 'download',
    title: 'File to download',
    target: '.about',
    html: `<div class="file">
  <div class="about">
    <p class="name">field-jacket-care-and-repair-instructions.pdf</p>
    <p>2 MB</p>
  </div>
  <button>Open</button>
</div>`,
    base: `${page}

.file {
  box-sizing: border-box;
  display: flex;
  gap: 12px;
  max-width: 300px;
  padding: 12px;
  background: #e6e9ee;
}

.about {
  background: #ffffff;
}

p {
  margin: 0;
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

button {
  margin: 0;
  padding: 8px 12px;
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'story-card',
    title: 'Card with its photo last',
    target: '.photo',
    html: `<article class="post">
  <h2>Where the jacket has been</h2>
  <p>Three repairs, two owners, one hill.</p>
  <img class="photo" src="${hill}" alt="A white sun beside a dark hill">
</article>`,
    base: `${page}

.post {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 260px;
}

h2 {
  margin: 0;
  font-size: 18px;
}

p {
  margin: 0;
}

.photo {
  aspect-ratio: 3 / 2;
}`,
  },
  {
    id: 'empty-bag',
    title: 'Empty bag',
    target: '.empty',
    html: `<section class="empty">
  <div class="message">
    <h2>Your bag is empty</h2>
    <a href="/jackets">See the jackets</a>
  </div>
</section>`,
    base: `${page}

.empty {
  background: #e6e9ee;
}

.message {
  padding: 12px;
  background: #ffffff;
}

h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

a {
  color: inherit;
}`,
  },
  {
    id: 'question',
    title: 'Question with two buttons',
    target: '.actions',
    html: `<section class="dialog">
  <h2>Cancel this repair?</h2>
  <p>We send the jacket back as it is.</p>
  <div class="actions">
    <button>Keep it</button>
    <button class="main">Cancel repair</button>
  </div>
</section>`,
    base: `${page}

.dialog {
  max-width: 400px;
  padding: 16px;
  background: #e6e9ee;
}

h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

p {
  margin: 0 0 16px;
}

button {
  margin: 0;
  padding: 8px 14px;
  border: 0;
  font: inherit;
  color: inherit;
  background: #ffffff;
}

.main {
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'toolbar',
    title: 'Toolbar',
    target: '.done',
    html: `<div class="tools">
  <button>Bold</button>
  <button>Italic</button>
  <button>Link</button>
  <button class="done">Done</button>
</div>`,
    base: `${page}

.tools {
  display: flex;
  gap: 4px;
  max-width: 440px;
  padding: 4px;
  background: #e6e9ee;
}

button {
  margin: 0;
  padding: 6px 10px;
  border: 0;
  font: inherit;
  color: inherit;
  background: #ffffff;
}

.done {
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'colours',
    title: 'Colours to choose from',
    target: '.colour',
    html: `<ul class="colours">
  <li class="colour">Sand</li>
  <li class="colour">Moss</li>
  <li class="colour">Slate</li>
  <li class="colour">Rust</li>
  <li class="colour">Navy</li>
</ul>`,
    base: `${page}

.colours {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-width: 440px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.colour {
  box-sizing: border-box;
  padding: 12px;
  background: #dfe6f0;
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
    ...repair('<div class="bar">Zip</div>'),
  },
  {
    id: 'repair-from-data',
    title: 'Progress with its length in the HTML',
    ...repair('<div class="bar" style="width: 60%">Zip</div>'),
  },
  {
    id: 'notice-with-a-style',
    title: 'Notice with a style attribute',
    target: '.notice',
    html: `<p class="notice" style="padding: 24px">Your jacket is back from repair.</p>
<p>Collect it before Friday, or we will post it.</p>`,
    base: `${page}

p {
  margin: 0 0 16px;
}`,
  },
  {
    // Without styles for its parts, because these examples are about those of the browser.
    id: 'checklist',
    title: 'Checklist without styles',
    target: '.checks',
    html: `<article class="story">
  <h2>Before you post your jacket</h2>
  <ul class="checks">
    <li>Empty the pockets.</li>
    <li>Close the zip.</li>
    <li>Brush off dry mud.</li>
  </ul>
  <p>We write to you when it arrives.</p>
</article>`,
    base: page,
  },
  {
    id: 'plain-button',
    title: 'Button without styles',
    target: '.send',
    html: `<p>News about repairs, once a month.</p>
<button class="send">Send me the news</button>`,
    base: page.replace('16px/1.5', '20px/1.5'),
  },
  {
    id: 'card-with-a-note',
    title: 'Card with a note in it',
    target: '.card',
    html: `<article class="card">
  <h2>Field jacket</h2>
  <p>Waxed cotton with a warm lining.</p>
  <div class="note">
    <p>New cuffs take a week.</p>
    <p>We post it back to you.</p>
  </div>
  <p>Made to be repaired.</p>
</article>
<p>Next in the shop: the Harbour sweater.</p>`,
    base: `${page}

.card {
  margin-bottom: 16px;
  border: 1px solid #aab4c2;
}

h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

p {
  margin: 0 0 8px;
}

.note {
  margin: 0 0 8px;
  padding: 8px 16px;
  border-left: 4px solid #aab4c2;
}`,
  },
  {
    id: 'menu-in-a-menu',
    title: 'Menu with a small menu in it',
    target: '.menu',
    html: `<ul class="menu">
  <li>Jackets
    <ul>
      <li>Waxed</li>
      <li>Down</li>
    </ul>
  </li>
  <li>Repairs</li>
  <li>Contact</li>
</ul>`,
    base: `${page}

ul {
  margin: 0;
  padding: 0 0 0 16px;
  list-style: none;
}

.menu {
  max-width: 280px;
  background: #e6e9ee;
}

li {
  padding: 8px 0;
}`,
  },
  {
    id: 'article-with-an-offer',
    title: 'Article with an offer in it',
    target: '.story',
    html: `<article class="story">
  <h2>Thirty years in one jacket</h2>
  <p>It has new cuffs and a second zip.</p>
  <aside class="offer">
    <p>Repairs cost half in January.</p>
  </aside>
  <p>Most of the lining is still the first one.</p>
</article>`,
    base: `${page}

h2 {
  margin: 0 0 8px;
}

p {
  margin: 0 0 12px;
}

.offer {
  margin: 0 0 12px;
  padding: 12px 12px 0;
  border: 1px solid #aab4c2;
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
  {
    id: 'products',
    title: 'List of products',
    target: '.products',
    html: `<ul class="products">
  <li>Field</li>
  <li>Ridge</li>
  <li>Moor</li>
  <li>Coast</li>
  <li>Dale</li>
  <li>Wren</li>
</ul>`,
    base: `${page}

.products {
  margin: 0;
  padding: 0;
  list-style: none;
  background: #e6e9ee;
}

li {
  padding: 12px 8px;
  background: #b9cbe0;
}`,
  },
  {
    id: 'delivery-form',
    title: 'Delivery form',
    target: '.delivery',
    html: `<form class="delivery">
  <label for="name">Name</label>
  <input id="name" autocomplete="name">
  <label for="postcode">Postcode</label>
  <input id="postcode" autocomplete="postal-code">
  <label for="town">Town</label>
  <input id="town" autocomplete="address-level2">
</form>`,
    base: `${page}

.delivery {
  align-items: center;
  max-width: 440px;
  padding: 16px;
  background: #e6e9ee;
}

input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 8px;
  border: 1px solid #55606f;
  font: inherit;
  color: inherit;
  background: #ffffff;
}`,
  },
  {
    id: 'product-pictures',
    title: 'Products with pictures',
    target: '.shelf',
    html: `<ul class="shelf">
  <li><img src="${hill}" alt=""><h2>Field</h2><p>€240</p></li>
  <li><img src="${hill}" alt=""><h2>Ridge</h2><p>€310</p></li>
  <li><img src="${hill}" alt=""><h2>Moor</h2><p>€280</p></li>
  <li><img src="${hill}" alt=""><h2>Coast</h2><p>€195</p></li>
</ul>`,
    base: `${page}

.shelf {
  max-width: 440px;
  margin: 0;
  padding: 0;
  list-style: none;
}

img {
  display: block;
  width: 100%;
}

h2,
p {
  margin: 0;
  font-size: 16px;
}

h2 {
  margin-top: 8px;
}`,
  },
  {
    id: 'services',
    title: 'List of services',
    target: '.services',
    html: `<div class="services">
  <article class="service">
    <h2>Zip</h2>
    <p>€24</p>
  </article>
  <article class="service">
    <h2>Cuffs</h2>
    <p>€30</p>
  </article>
  <article class="service">
    <h2>Lining</h2>
    <p>€60</p>
  </article>
</div>`,
    base: `${page}

.services {
  background: #e6e9ee;
}

.service {
  padding: 8px;
  background: #b9cbe0;
}

h2,
p {
  margin: 0;
  font-size: 16px;
}`,
  },
  {
    id: 'new-product',
    title: 'A product among others',
    target: '.new',
    html: `<ul class="products">
  <li class="new">Field</li>
  <li>Ridge</li>
  <li>Moor</li>
  <li>Coast</li>
  <li>Dale</li>
  <li>Wren</li>
</ul>`,
    base: `${page}

.products {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  background: #e6e9ee;
}

li {
  padding: 12px 8px;
  background: #b9cbe0;
}

.new {
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'order-details',
    title: 'Details of an order',
    target: '.details',
    html: `<dl class="details">
  <dt>Jacket</dt>
  <dd>Field</dd>
  <dt>Ready on</dt>
  <dd>Monday</dd>
  <dt>Send questions to</dt>
  <dd>help@north.example</dd>
</dl>`,
    base: `${page}

.details {
  margin: 0;
  background: #e6e9ee;
}

dt,
dd {
  margin: 0;
  padding: 8px;
  background: #b9cbe0;
}`,
  },
  {
    id: 'story-page',
    title: 'Story with a wide picture',
    target: '.photo',
    html: `<article class="story">
  <h1>Thirty years in one jacket</h1>
  <p>It has new cuffs, a second zip and most of its first lining.</p>
  <img class="photo" src="${hill}" alt="">
  <p>We asked its owner what a repair costs.</p>
</article>`,
    base: `${page}

.story {
  display: grid;
  grid-template-columns: [full-start] 40px [text-start] 1fr [text-end] 40px [full-end];
  row-gap: 12px;
  max-width: 440px;
  background: #e6e9ee;
}

.story > * {
  grid-column: text;
  margin: 0;
}

h1 {
  font-size: 22px;
  line-height: 1.2;
}

img {
  width: 100%;
  height: 100px;
  object-fit: cover;
}`,
  },
  {
    id: 'timetable',
    title: 'Timetable for one day',
    target: '.talk',
    html: `<section class="day">
  <h2 class="nine">9:00</h2>
  <h2 class="ten">10:00</h2>
  <h2 class="eleven">11:00</h2>
  <p class="talk">How to sew in a zip</p>
</section>`,
    base: `${page}

.day {
  display: grid;
  grid-template-rows: [nine] 40px [ten] 40px [eleven] 40px [twelve];
  grid-template-columns: max-content 1fr;
  gap: 4px 12px;
  max-width: 440px;
  background: #e6e9ee;
}

h2 {
  grid-column: 1;
  margin: 0;
  padding: 8px;
  font-size: 16px;
}

.nine {
  grid-row: nine;
}

.ten {
  grid-row: ten;
}

.eleven {
  grid-row: eleven;
}

.talk {
  grid-column: 2;
  margin: 0;
  padding: 8px;
  background: #b9cbe0;
}`,
  },
  {
    id: 'page-areas',
    title: 'Page with a menu',
    target: '.page',
    html: `<div class="page">
  <header>Northwind</header>
  <nav>Jackets</nav>
  <main>Thirty years in one jacket</main>
  <footer>Repairs are free</footer>
</div>`,
    base: `${page}

.page {
  background: #e6e9ee;
}

.page > * {
  padding: 12px 8px;
  background: #b9cbe0;
}

header {
  grid-area: header;
}

nav {
  grid-area: menu;
}

main {
  grid-area: content;
}

footer {
  grid-area: footer;
}`,
  },
  {
    id: 'page-columns',
    title: 'Page with a menu beside the text',
    target: '.page',
    html: `<div class="page">
  <nav>
    <a href="/jackets">Jackets</a>
    <a href="/repairs">Repairs</a>
  </nav>
  <main>
    <h1>Thirty years in one jacket</h1>
    <p>It has new cuffs, a second zip and most of its first lining.</p>
  </main>
</div>`,
    base: `${page}

.page {
  background: #e6e9ee;
}

nav,
main {
  padding: 12px;
  background: #ffffff;
  border: 1px solid #55606f;
}

a {
  display: block;
  color: inherit;
}

h1,
p {
  margin: 0;
  font-size: 18px;
}

p {
  font-size: 16px;
}`,
  },
  {
    id: 'dashboard',
    title: 'Dashboard of a shop',
    target: '.chart',
    html: `<section class="board">
  <article class="sales"><h2>Sales</h2><p>€4,210</p></article>
  <article class="orders"><h2>Orders</h2><p>38</p></article>
  <article class="returns"><h2>Returns</h2><p>2</p></article>
  <article class="chart"><h2>This week</h2><img src="${hill}" alt=""></article>
  <article class="open"><h2>Open</h2><p>6 repairs</p></article>
</section>`,
    base: `${page}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-width: 560px;
}

article {
  padding: 8px;
  background: #e6e9ee;
}

h2,
p {
  margin: 0;
  font-size: 16px;
}

img {
  display: block;
  width: 100%;
  height: 72px;
}`,
  },
  {
    id: 'dashboard-areas',
    title: 'Dashboard with named areas',
    target: '.chart',
    html: `<section class="board">
  <article class="sales"><h2>Sales</h2><p>€4,210</p></article>
  <article class="orders"><h2>Orders</h2><p>38</p></article>
  <article class="returns"><h2>Returns</h2><p>2</p></article>
  <article class="chart"><h2>This week</h2><img src="${hill}" alt=""></article>
  <article class="open"><h2>Open</h2><p>6 repairs</p></article>
</section>`,
    base: `${page}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-areas:
    "sales orders returns"
    "wide wide side";
  gap: 8px;
  max-width: 560px;
}

article {
  padding: 8px;
  background: #e6e9ee;
}

h2,
p {
  margin: 0;
  font-size: 16px;
}

img {
  display: block;
  width: 100%;
  height: 72px;
}

.sales {
  grid-area: sales;
}

.orders {
  grid-area: orders;
}

.returns {
  grid-area: returns;
}

.open {
  grid-area: side;
}`,
  },
  {
    id: 'calendar',
    title: 'Month of a calendar',
    target: '.month',
    html: `<ol class="month">
  <li>1</li>
  <li>2</li>
  <li>3</li>
  <li>4</li>
  <li>5</li>
  <li>6</li>
  <li>7</li>
  <li>8</li>
  <li>9</li>
  <li>10</li>
  <li>11</li>
  <li>12</li>
  <li>13</li>
  <li>14</li>
  <li>15</li>
  <li>16</li>
  <li>17</li>
  <li>18</li>
  <li>19</li>
  <li>20</li>
  <li>21</li>
  <li>22</li>
  <li>23</li>
  <li>24</li>
  <li>25</li>
  <li>26</li>
  <li>27</li>
  <li>28</li>
</ol>`,
    base: `${page}

.month {
  max-width: 440px;
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 4px;
  background: #e6e9ee;
}`,
  },
  {
    id: 'gallery',
    title: 'Gallery of pictures',
    target: '.gallery',
    html: `<div class="gallery">
  <img src="${hill}" alt="">
  <img src="${face}" alt="">
  <img src="${hill}" alt="">
  <img src="${face}" alt="">
  <img src="${hill}" alt="">
  <img src="${face}" alt="">
  <img src="${hill}" alt="">
  <img src="${face}" alt="">
</div>`,
    base: `${page}

img {
  display: block;
  width: 100%;
  height: 80px;
  object-fit: cover;
}`,
  },
  {
    id: 'wall',
    title: 'Products of two sizes',
    target: '.wall',
    html: `<ul class="wall">
  <li>Field</li>
  <li>Ridge</li>
  <li class="wide">Moor</li>
  <li>Coast</li>
  <li>Dale</li>
</ul>`,
    base: `${page}

.wall {
  margin: 0;
  padding: 0;
  list-style: none;
  background: #e6e9ee;
}

li {
  padding: 12px 8px;
  background: #b9cbe0;
}

.wide {
  grid-column: span 2;
}`,
  },
  {
    id: 'mixed-gallery',
    title: 'Gallery with wide pictures',
    target: '.gallery',
    html: `<div class="gallery">
  <img src="${hill}" alt="">
  <img src="${face}" alt="">
  <img class="wide" src="${hill}" alt="">
  <img src="${face}" alt="">
  <img class="wide" src="${hill}" alt="">
  <img src="${face}" alt="">
  <img src="${hill}" alt="">
</div>`,
    base: `${page}

.gallery {
  max-width: 440px;
}

img {
  display: block;
  width: 100%;
  height: 72px;
  object-fit: cover;
}

.wide {
  grid-column: span 2;
}`,
  },
  {
    id: 'picture-label',
    title: 'Label on a picture',
    target: '.label',
    html: `<figure class="card">
  <img src="${hill}" alt="">
  <figcaption class="label">Repaired</figcaption>
</figure>`,
    base: `${page}

.card {
  display: grid;
  max-width: 300px;
  margin: 0;
}

img,
.label {
  grid-area: 1 / 1;
}

img {
  display: block;
  width: 100%;
  height: 160px;
}

.label {
  margin: 8px;
  padding: 4px 8px;
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'keypad',
    title: 'Keypad of a door',
    target: '.keys',
    html: `<div class="keys">
  <button>1</button>
  <button>2</button>
  <button>3</button>
  <button>4</button>
  <button>5</button>
  <button>6</button>
  <button>7</button>
  <button>8</button>
  <button>9</button>
</div>`,
    base: `${page}

.keys {
  max-width: 440px;
  padding: 12px 0;
  background: #e6e9ee;
}

button {
  height: 48px;
  margin: 0;
  padding: 0;
  border: 0;
  font: inherit;
  color: #ffffff;
  background: #1c2430;
}`,
  },
  {
    id: 'repair-cards',
    title: 'Cards that share their rows',
    target: '.card',
    html: `<div class="cards">
  <article class="card">
    <h2>Zip</h2>
    <p>We replace the slider, the teeth or all of it. Bring your own if you like.</p>
    <b>€24</b>
  </article>
  <article class="card">
    <h2>Cuffs, collar and hem</h2>
    <p>Cut to match.</p>
    <b>€30</b>
  </article>
</div>`,
    base: `${page}

.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  max-width: 296px;
}

.card {
  padding: 8px;
  background: #b9cbe0;
}

h2,
p {
  margin: 0;
  font-size: 16px;
}`,
  },
  {
    id: 'form-rows',
    title: 'Form with a box around each row',
    target: '.row',
    html: `<form class="form">
  <div class="row">
    <label for="name">Name</label>
    <input id="name" autocomplete="name">
  </div>
  <div class="row">
    <label for="postcode">Postcode</label>
    <input id="postcode" autocomplete="postal-code">
  </div>
</form>`,
    base: `${page}

.form {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px;
  max-width: 440px;
}

.row {
  align-items: center;
  padding: 8px;
  background: #e6e9ee;
}

input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 8px;
  border: 1px solid #55606f;
  font: inherit;
  color: inherit;
  background: #ffffff;
}`,
  },
]
