import { greenJacket, rustJacket } from '../pictures'
import type { ResponsivePage } from '.'

const repairs = ['Zips', 'Seams', 'Linings', 'Buttons', 'Pockets', 'Cuffs']

export const pages: ResponsivePage[] = [
  {
    id: 'media-queries',
    group: 'queries',
    title: 'When do the cards get a second column?',
    summary: 'A grid of cards with two media queries.',
    keywords: 'media query breakpoint min-width columns grid responsive cards mobile first',
    size: [390, 844],
    start: '.cards',
    property: 'grid-template-columns',
    html: `<div class="cards">
${repairs.map((name) => `  <article class="card">\n    <h2 class="name">${name}</h2>\n    <p class="text">Ready in three days.</p>\n  </article>`).join('\n')}
</div>`,
    css: `.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.card {
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
}

.name,
.text {
  margin: 0;
  font-size: 16px;
}

@media (min-width: 600px) {
  .cards {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 960px) {
  .cards {
    grid-template-columns: 1fr 1fr 1fr;
  }
}`,
    answer:
      'At a page width of 600px, because that is what the first media query asks for. The rules outside the queries are for the smallest page. Each query adds one change for pages that are at least as wide as it says. At 960px both queries apply, and the later one wins.',
    tries: [
      { text: 'Turn the page, or make it 600px wide. The second column appears.' },
      { text: 'Move the first breakpoint to 380px. A phone now has two columns.' },
      { text: 'Choose “Long text”. Check whether two columns are still a good idea.' },
    ],
    related: ['at-rule:media', 'property:grid-template-columns'],
  },
  {
    id: 'container-queries',
    group: 'queries',
    title: 'Why does the same card look different on one page?',
    summary: 'One card in a wide column and in a narrow one, with a container query.',
    keywords: 'container query container-type inline-size component reusable card sidebar',
    size: [1024, 768],
    start: '.photo',
    property: 'width',
    html: `<div class="page">
  <div class="place">
    <article class="card">
      <img class="photo" src="${greenJacket}" alt="">
      <p class="text">Field jacket with a hood, repaired and waxed.</p>
    </article>
  </div>
  <div class="place">
    <article class="card">
      <img class="photo" src="${rustJacket}" alt="">
      <p class="text">Rain coat with new seams and a new zip.</p>
    </article>
  </div>
</div>`,
    css: `.page {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.place {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: 16px;
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
}

.photo {
  width: 100%;
  border-radius: 6px;
}

.text {
  margin: 0;
}

@container (min-width: 420px) {
  .card {
    grid-template-columns: 160px 1fr;
    align-items: center;
  }
}`,
    answer:
      'The query asks for the width of the closest container, not of the page. Each card is in a .place of its own, and only the first one is at least 420px wide. So one card has its picture beside the text and the other one above it.',
    tries: [
      { text: 'Make the page 1500px wide. Then both places are wide enough.' },
      { text: 'Move the breakpoint to 200px. Both cards change at once.' },
      { text: 'Make the page 390px wide with 420px as the breakpoint. Now neither fits.' },
    ],
    related: ['at-rule:container', 'property:container-type'],
  },
  {
    id: 'without-queries',
    group: 'queries',
    title: 'Can a layout adapt before its breakpoint?',
    summary: 'A row that wraps by itself, and one query for what wrapping cannot do.',
    keywords: 'flex wrap intrinsic responsive without media query sidebar flexbox',
    size: [768, 1024],
    start: '.side',
    property: 'flex-basis',
    html: `<div class="layout">
  <nav class="side">Orders<br>Repairs<br>Account</nav>
  <main class="main">
    <h1 class="title">Your repairs</h1>
    <p class="text">Two jackets are in the workshop. We write to you when they are ready.</p>
  </main>
</div>`,
    css: `.layout {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.side {
  flex-grow: 1;
  flex-basis: 180px;
  padding: 16px;
  border-radius: 10px;
  color: #ffffff;
  background: #1f5f4a;
}

.main {
  flex-grow: 999;
  flex-basis: 360px;
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
}

.title,
.text {
  margin: 0;
}

@media (min-width: 1100px) {
  .side {
    flex-basis: 260px;
  }
}`,
    answer:
      'Yes. The two boxes ask for 180px and 360px, and the gap takes 16px. When a line has less room than that, the second box moves to a line of its own. No query is needed for it. The query only gives the menu more room on a wide page.',
    tries: [
      {
        text: 'Make the page 603px wide, and then 604px. The padding of the page takes 48px of it.',
      },
      {
        text: 'Give .side a larger flex-basis. The boxes wrap sooner.',
        on: '.side',
        property: 'flex-basis',
      },
      { text: 'Simulate right-to-left. The menu changes sides without another rule.' },
    ],
    related: ['property:flex-wrap', 'property:flex-basis'],
  },
  {
    id: 'fluid-type',
    group: 'fluid',
    title: 'How can a heading grow with the page?',
    summary: 'A font size between two limits.',
    keywords: 'fluid typography clamp vw font-size responsive text scale',
    size: [390, 844],
    start: '.title',
    property: 'font-size',
    html: `<h1 class="title">Jackets that last</h1>
<p class="text">We repair what others throw away. Send us your jacket, and we send it back ready for the next ten years.</p>`,
    css: `.title {
  margin: 0 0 16px;
  font-size: clamp(28px, 16px + 3vw, 56px);
  line-height: 1.1;
}

.text {
  margin: 0;
  max-width: 60ch;
}`,
    answer:
      'clamp() has a smallest value, a wish and a largest value. The wish here is 16px and 3% of the page width. Up to 400px that is less than 28px, so the heading keeps 28px. From 1334px on it would be more than 56px, so it stops there. A wish made only of vw would not grow when somebody zooms in.',
    tries: [
      { text: 'Compare the size at 390px, 768px and 1920px.' },
      { text: 'Choose “Long text” on the smallest phone.' },
      {
        text: 'Give the heading a fixed font-size and compare the same three sizes.',
        on: '.title',
        property: 'font-size',
      },
    ],
    related: ['function:clamp', 'property:font-size'],
  },
  {
    id: 'fluid-space',
    group: 'fluid',
    title: 'Should space shrink on a phone as well?',
    summary: 'Padding and gaps that follow the width of the page.',
    keywords: 'responsive spacing padding gap clamp vw fluid space',
    size: [390, 844],
    start: '.panel',
    property: 'padding',
    html: `<section class="panel">
  <div class="step">Send it in</div>
  <div class="step">We repair it</div>
  <div class="step">Wear it again</div>
</section>`,
    css: `.panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: clamp(8px, 2vw, 32px);
  padding: clamp(12px, 5vw, 80px);
  border-radius: 10px;
  background: #ffffff;
}

.step {
  padding: 16px;
  border-radius: 6px;
  background: #e3e9e4;
}`,
    answer:
      'Often, because the same padding takes a much larger share of a narrow page. Here it is 5% of the page width, but never less than 12px or more than 80px. On a page of 390px that is 19.5px. With a fixed 80px, little would be left for the content.',
    tries: [
      { text: 'Compare the panel at 390px and at 1280px.' },
      {
        text: 'Set the padding to 80px and go back to the phone.',
        on: '.panel',
        property: 'padding',
      },
      { text: 'Choose text that is twice as large.' },
    ],
    related: ['function:clamp', 'property:padding', 'property:gap'],
  },
  {
    id: 'viewport-units',
    group: 'fluid',
    title: 'What is 100vh a hundred of?',
    summary: 'A first screen that is as high as the page.',
    keywords: 'viewport units vh dvh svh lvh vw full height hero mobile',
    size: [390, 844],
    start: '.first',
    property: 'min-height',
    wide: true,
    html: `<section class="first">
  <h1 class="title">Repaired by hand</h1>
</section>
<p class="next">The next part starts here.</p>`,
    css: `.first {
  display: grid;
  align-items: center;
  box-sizing: border-box;
  min-height: 80vh;
  padding: 24px;
  color: #ffffff;
  background: #1f5f4a;
}

.title {
  margin: 0;
}

.next {
  margin: 24px;
}`,
    answer:
      '1vh is 1% of the height of the viewport, which here is the page in the preview. So 80vh is 675.2px on a page 844px high. Turn the page, and it is less than half of that. On a real phone the bars of the browser come and go. svh, lvh and dvh say which height is meant, and this preview has no such bars, so all of them are the same here.',
    tries: [
      { text: 'Turn the page. The part becomes lower.' },
      {
        text: 'Set min-height to 100vh. The next part is out of sight.',
        on: '.first',
        property: 'min-height',
      },
      { text: 'Choose “Long text” in landscape. min-height lets the part grow, height would not.' },
    ],
    related: ['property:min-height'],
  },
  {
    id: 'container-units',
    group: 'fluid',
    title: 'Can text follow its box instead of the page?',
    summary: 'The same number in a large box and in a small one.',
    keywords: 'container units cqi cqw container query length font-size component',
    size: [1024, 768],
    start: '.number',
    property: 'font-size',
    html: `<div class="board">
  <section class="tile"><p class="number">128</p><p class="label">repairs this month</p></section>
  <section class="tile"><p class="number">36</p><p class="label">waiting</p></section>
</div>`,
    css: `.board {
  display: grid;
  grid-template-columns: 3fr 1fr;
  gap: 16px;
}

.tile {
  container-type: inline-size;
  border-radius: 10px;
  background: #ffffff;
}

.number,
.label {
  margin: 16px;
}

.number {
  font-size: 20cqi;
  line-height: 1;
}`,
    answer:
      'Yes. 1cqi is 1% of the inline size of the closest container, so 20cqi is a fifth of the width of the tile. Both numbers have the same rule, and the one in the wide tile is three times as large. With vw both would have the same size.',
    tries: [
      { text: 'Make the page narrower. Both numbers follow their tiles.' },
      {
        text: 'Set the font-size to 10vw. Now both are the same.',
        on: '.number',
        property: 'font-size',
      },
      { text: 'Simulate a vertical writing mode. The inline size is then the height.' },
    ],
    related: ['property:container-type', 'property:font-size'],
  },
  {
    id: 'images',
    group: 'people',
    title: 'What happens when an image has the wrong size?',
    summary: 'A gallery that expects pictures of any size, or none.',
    keywords: 'responsive images object-fit aspect-ratio missing image alt large broken',
    size: [768, 1024],
    start: '.photo',
    property: 'object-fit',
    html: `<div class="gallery">
  <figure class="item"><img class="photo" src="${greenJacket}" alt="A green jacket"><figcaption class="name">Field jacket</figcaption></figure>
  <figure class="item"><img class="photo" src="${rustJacket}" alt="A rust red coat"><figcaption class="name">Rain coat</figcaption></figure>
</div>`,
    css: `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.item {
  margin: 0;
}

.photo {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 8px;
  object-fit: cover;
  background: #e3e9e4;
}

.name {
  margin-top: 8px;
}`,
    answer:
      'Here, nothing breaks. The width comes from the column and the height from aspect-ratio, so the box does not depend on the file. object-fit: cover fills it and cuts off what does not fit. A missing image leaves its text and the background colour in a box of the same size.',
    tries: [
      { text: 'Choose “Far too large”, and then “Missing”.' },
      {
        text: 'Set object-fit to contain with the large images.',
        on: '.photo',
        property: 'object-fit',
      },
      { text: 'Choose twelve entries on a phone.' },
    ],
    related: ['property:object-fit', 'property:aspect-ratio'],
  },
  {
    id: 'preferences',
    group: 'people',
    title: 'How does a page follow what somebody prefers?',
    summary: 'A notice with dark colours, and movement only for those who want it.',
    keywords: 'prefers-color-scheme prefers-reduced-motion dark mode light animation accessibility',
    size: [390, 844],
    start: '.notice',
    property: 'background-color',
    html: `<div class="notice">
  <span class="dot"></span>
  <p class="text">Your jacket is on its way.</p>
</div>`,
    css: `.notice {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 10px;
  color: #1c2430;
  background-color: #ffffff;
}

.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #a3431a;
}

.text {
  margin: 0;
}

@media (prefers-color-scheme: dark) {
  .notice {
    color: #ffffff;
    background-color: #1c2430;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .dot {
    animation: beat 1s ease-in-out infinite alternate;
  }
}

@keyframes beat {
  to {
    transform: scale(0.6);
  }
}`,
    answer:
      'With media queries about the person instead of the page. The colours outside the query are the light ones, and the query replaces them. For movement it is the other way round: the page is still, and moves only when nobody asked for less.',
    tries: [
      {
        text: 'Simulate dark colours. Only the notice changes, because only it has a rule for that.',
      },
      { text: 'Simulate reduced motion. The dot stops.' },
      {
        text: 'Change the setting of your device, with both simulations off. The page follows it.',
      },
    ],
    related: ['at-rule:media', 'property:color-scheme'],
  },
]
