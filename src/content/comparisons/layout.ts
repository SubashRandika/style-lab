import { greenJacket, rustJacket } from '../pictures'
import type { Comparison } from './schema'

const services = ['Repairs', 'Washing', 'Alterations', 'Collection', 'Advice']

export const layout: Comparison[] = [
  {
    id: 'flexbox-or-grid',
    title: 'Flexbox or Grid',
    kind: 'techniques',
    summary: 'A row of cards that wraps, made with Flexbox and made with Grid.',
    keywords: 'flexbox vs grid flex versus difference which one last row wrap cards layout',
    html: `<ul class="list">
${services.map((name) => `  <li class="card">${name}</li>`).join('\n')}
</ul>`,
    look: `.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  padding: 16px 12px;
  border-radius: 8px;
  background: #ffffff;
  font-weight: 600;
}`,
    start: '.list',
    a: {
      name: 'Flexbox',
      css: `.list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.card {
  flex: 1 1 120px;
}`,
      suits:
        'The items decide how the row is divided, or the last row should be filled as well. For example a row of buttons, a toolbar or a list of tags.',
    },
    b: {
      name: 'Grid',
      css: `.list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}`,
      suits:
        'Rows and columns have to line up with each other. For example a gallery, a form with labels or the layout of a whole page.',
    },
    why: 'Both put as many cards of at least 120px into a row as fit. Flexbox then divides each row on its own, so the cards in a last row that is not full share all of it and become wider than the others. Grid makes the columns first, and every row uses the same ones. The last cards keep the width of a column, and the rest of that row stays empty. When the last row is full, both look the same.',
    tries: [
      { on: '.list', property: 'gap' },
      { on: '.list', property: 'grid-template-columns' },
      { on: '.card', property: 'flex-grow' },
    ],
    related: ['lesson:flexbox/flex-wrap', 'lesson:grid/auto-fit-and-auto-fill'],
  },
  {
    id: 'card-with-flexbox-or-grid',
    title: 'A product card with Flexbox or with Grid',
    kind: 'component',
    summary: 'The same card built twice. A long product name shows where the two differ.',
    keywords: 'flexbox vs grid component product card same design two ways long text',
    html: `<div class="shelf">
  <article class="card">
    <img class="photo" src="${rustJacket}" alt="">
    <h2 class="name">Rain coat</h2>
    <p class="price">€180</p>
    <p class="note">With a hood and two pockets.</p>
    <button class="buy">Add to bag</button>
  </article>
  <article class="card">
    <img class="photo" src="${greenJacket}" alt="">
    <h2 class="name">Waterproof field jacket with a hood</h2>
    <p class="price">€240</p>
    <p class="note">Folds into its own pocket.</p>
    <button class="buy">Add to bag</button>
  </article>
</div>`,
    look: `.shelf {
  display: grid;
  gap: 16px;
  max-width: 280px;
}

.card {
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
}

.photo {
  width: 100%;
  height: 72px;
  border-radius: 6px;
  object-fit: cover;
}

.name,
.price,
.note {
  margin: 0;
  font-size: 16px;
}

.price {
  font-weight: 600;
}

.note {
  color: #4a5669;
}

.buy {
  padding: 8px;
  border: 0;
  border-radius: 6px;
  color: #ffffff;
  background: #1f5f4a;
}`,
    start: '.card',
    a: {
      name: 'Flexbox',
      css: `.card {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.name {
  flex-grow: 1;
}

.photo,
.note,
.buy {
  flex-basis: 100%;
}`,
      suits:
        'Parts may move to another line when there is no room for them, so that each one can be as wide as its content.',
    },
    b: {
      name: 'Grid',
      css: `.card {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 12px;
}

.photo,
.note,
.buy {
  grid-column: 1 / -1;
}`,
      suits:
        'Every card should have the same structure, whatever is written in it, so that people find the price in the same place.',
    },
    why: 'With the short name both cards are the same. The long name does not fit beside the price. Flexbox asks how wide the name would like to be on one line. That is too wide, so the price moves to the next line. Grid has a column for the price. The price stays there, and the name wraps inside its own column.',
    tries: [
      { on: '.card', property: 'gap' },
      { on: '.name', property: 'font-size' },
      { on: '.shelf', property: 'max-width' },
    ],
    related: ['lesson:flexbox/flex-basis', 'lesson:grid/placing-items'],
  },
  {
    id: 'media-or-container-query',
    title: 'Media query or container query',
    kind: 'responsive',
    summary: 'The same card in a wide and in a narrow place, and what each query looks at.',
    keywords: 'media query vs container query @media @container responsive component width',
    html: `<div class="page">
  <main class="wide">
    <article class="card">
      <img class="photo" src="${greenJacket}" alt="">
      <p class="name">Field jacket</p>
    </article>
  </main>
  <aside class="side">
    <article class="card">
      <img class="photo" src="${rustJacket}" alt="">
      <p class="name">Rain coat</p>
    </article>
  </aside>
</div>`,
    look: `.page {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  align-items: start;
  gap: 16px;
}

.card {
  padding: 12px;
  border-radius: 10px;
  background: #ffffff;
}

.photo {
  flex-shrink: 0;
  border-radius: 6px;
}

.name {
  margin: 8px 0 0;
  font-weight: 600;
}`,
    start: '.card',
    a: {
      name: 'Media query',
      css: `.photo {
  width: 100%;
}

@media (min-width: 380px) {
  .card {
    display: flex;
    gap: 12px;
  }

  .photo {
    width: 72px;
  }
}`,
      suits:
        'Something depends on the screen or the device as a whole: the layout of the page, print, dark colours or less motion.',
    },
    b: {
      name: 'Container query',
      css: `.wide,
.side {
  container-type: inline-size;
}

.photo {
  width: 100%;
}

@container (min-width: 200px) {
  .card {
    display: flex;
    gap: 12px;
  }

  .photo {
    width: 72px;
  }
}`,
      suits:
        'A component is used in places of different widths, and each one should fit the place it is in.',
    },
    why: 'The card changes from standing to lying when there is enough room. A media query looks at the whole page. Once that is 380px wide, both cards lie, also the one in the narrow place, where there is hardly any room for the name. A container query looks at the element around each card, so the narrow one keeps standing until its own place is 200px wide.',
    tries: [
      { on: '.page', property: 'grid-template-columns' },
      { on: '.card', property: 'padding' },
    ],
    related: ['at-rule:media', 'at-rule:container', 'property:container-type'],
  },
  {
    id: 'breakpoints-or-clamp',
    title: 'Breakpoints or clamp()',
    kind: 'responsive',
    summary: 'A heading that grows with the page, in steps or evenly.',
    keywords: 'breakpoints vs clamp fluid typography font size responsive vw media query',
    html: `<h1 class="title">Repairs that last</h1>
<p class="text">Bring it in on Monday, wear it again on Friday.</p>`,
    look: `.title {
  margin: 0 0 8px;
  line-height: 1.2;
}

.text {
  margin: 0;
}`,
    start: '.title',
    a: {
      name: 'Breakpoints',
      css: `.title {
  font-size: 1.5rem;
}

@media (min-width: 480px) {
  .title {
    font-size: 2rem;
  }
}

@media (min-width: 800px) {
  .title {
    font-size: 3rem;
  }
}`,
      suits:
        'Something changes altogether at a certain width, like the number of columns, or a design has a few sizes and nothing in between.',
    },
    b: {
      name: 'clamp()',
      css: `.title {
  font-size: clamp(1.5rem, 0.5rem + 5vw, 3rem);
}`,
      suits:
        'One size should follow the width of the page without jumps, like a large heading or the space around a section.',
    },
    why: 'With breakpoints the heading keeps its size until the page reaches the next width. Then it jumps: 24px, 32px and 48px. clamp() has a smallest size, a size that follows the page and a largest size. It is never below 24px or above 48px, and grows evenly in between. At 480px and at 800px both give the same size. Between those widths they do not.',
    tries: [
      { on: '.title', property: 'line-height' },
      { on: '.title', property: 'font-weight' },
    ],
    related: ['at-rule:media', 'function:clamp', 'property:font-size'],
  },
]
