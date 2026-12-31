import { greenJacket, rustJacket } from '../pictures'
import type { MotionExample } from '.'
import { opener, toggle } from './answers'

export const arrivals: MotionExample[] = [
  {
    id: 'dialog',
    group: 'arrivals',
    title: 'Why does this dialog close faster than it opens?',
    summary: 'A dialog that rises while the page behind it gets dark.',
    keywords: 'modal dialog open close backdrop overlay enter exit duration delay',
    starts: { by: 'check', on: '.toggle' },
    still: 0,
    wide: true,
    start: '.dialog',
    property: 'translate',
    html: `<main class="page">
  <input class="toggle" type="checkbox" id="ask" aria-label="Show the question">
  <label class="button" for="ask">Cancel the repair</label>
  <div class="shade"></div>
  <section class="dialog">
    <h2 class="title">Cancel this repair?</h2>
    <p class="text">We send the jacket back as it is.</p>
    <label class="button" for="ask">Keep it</label>
  </section>
</main>`,
    css: `.page {
  padding: 24px;
}

${toggle}

${opener}

.shade,
.dialog {
  position: fixed;
  visibility: hidden;
  opacity: 0;
}

.shade {
  inset: 0;
  background-color: rgb(16 32 26 / 0.6);
  transition-property: opacity, visibility;
  transition-duration: 120ms;
}

.dialog {
  top: 64px;
  left: 0;
  right: 0;
  width: 280px;
  margin: 0 auto;
  padding: 24px;
  border-radius: 12px;
  background-color: #ffffff;
  translate: 0 24px;
  transition-property: opacity, translate, visibility;
  transition-duration: 120ms;
  transition-timing-function: ease-in;
}

.toggle:checked ~ .shade {
  opacity: 1;
  visibility: visible;
  transition-duration: 200ms;
}

.toggle:checked ~ .dialog {
  opacity: 1;
  visibility: visible;
  translate: 0 0;
  transition-duration: 280ms;
  transition-delay: 60ms;
  transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
}

.title,
.text {
  margin: 0 0 16px;
}

@media (prefers-reduced-motion: reduce) {
  .dialog {
    translate: 0 0;
  }
}`,
    answer:
      'Each state has its own times, and a browser uses those of the state it moves to. The open dialog asks for 280ms after a wait of 60ms, so the page is already getting dark when it comes. The closed one asks for 120ms: whoever closes it has decided, and wants to go on.',
    tries: [
      { text: 'Put the moment at 60ms. The dialog has not moved yet, but the page is darker.' },
      { text: 'Give the dialog a delay of 300ms. The two parts no longer belong together.' },
      { text: 'Choose “Click to use” with a tenth of the speed, and compare both ways.' },
    ],
    related: ['property:transition-delay', 'property:transition-duration', 'property:visibility'],
  },
  {
    id: 'toast',
    group: 'arrivals',
    title: 'How can a message leave on its own?',
    summary: 'A short message that comes, stays for a while and goes.',
    keywords: 'toast notification snackbar message keyframes fill mode auto dismiss',
    starts: { by: 'load' },
    still: 1000,
    start: '.toast',
    property: 'opacity',
    html: `<p class="toast">Your repair is booked.</p>`,
    css: `.toast {
  width: 240px;
  padding: 12px 16px;
  border-radius: 8px;
  color: #ffffff;
  background-color: #1c2430;
  animation-name: visit;
  animation-duration: 4000ms;
  animation-timing-function: ease-out;
  animation-fill-mode: both;
}

@keyframes visit {
  0% {
    opacity: 0;
    translate: 0 24px;
  }
  8% {
    opacity: 1;
    translate: 0 0;
  }
  92% {
    opacity: 1;
    translate: 0 0;
  }
  100% {
    opacity: 0;
    translate: 0 24px;
  }
}

@keyframes fade {
  0%,
  100% {
    opacity: 0;
  }
  8%,
  92% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .toast {
    animation-name: fade;
  }
}`,
    answer:
      'One animation holds the whole visit. It arrives during the first 8% of the 4 seconds, stays until 92%, and then leaves. The fill mode keeps the last step after the end, so the message stays away. A real page needs more than CSS here: whoever reads slowly or uses a screen reader must be able to keep the message.',
    tries: [
      { text: 'Move the step at 8% to 30%. The arrival now takes 1200ms.' },
      { text: 'Set the fill mode to none and go to the end. The message is back.' },
      { text: 'Add a step in the middle and give it another place.' },
    ],
    related: ['at-rule:keyframes', 'property:animation-fill-mode', 'property:animation-duration'],
  },
  {
    id: 'sidebar',
    group: 'arrivals',
    title: 'Why does the page move with the sidebar?',
    summary: 'A menu that slides in from the side and pushes the page a little.',
    keywords: 'sidebar drawer slide navigation menu off canvas translate percent',
    starts: { by: 'check', on: '.toggle' },
    still: 0,
    wide: true,
    start: '.side',
    property: 'translate',
    html: `<input class="toggle" type="checkbox" id="side" aria-label="Show the menu">
<main class="page">
  <label class="button" for="side">Menu</label>
  <h1 class="title">Your repairs</h1>
  <p class="text">Two jackets are in the workshop.</p>
</main>
<nav class="side">
  <label class="close" for="side">Close</label>
  <p class="entry">Orders</p>
  <p class="entry">Repairs</p>
  <p class="entry">Account</p>
</nav>`,
    css: `.toggle {
  position: absolute;
  opacity: 0;
}

.toggle:focus-visible ~ .page .button {
  outline: 3px solid #1c2430;
  outline-offset: 2px;
}

${opener}

.page {
  padding: 24px;
  transition-property: translate;
  transition-duration: 280ms;
  transition-timing-function: ease-in-out;
}

.side {
  position: fixed;
  inset: 0 auto 0 0;
  width: 200px;
  padding: 24px;
  color: #ffffff;
  background-color: #1c2430;
  translate: -100% 0;
  visibility: hidden;
  transition-property: translate, visibility;
  transition-duration: 280ms;
  transition-timing-function: ease-in-out;
}

.toggle:checked ~ .side {
  translate: 0 0;
  visibility: visible;
}

.toggle:checked ~ .page {
  translate: 48px 0;
}

.close {
  cursor: pointer;
  text-decoration: underline;
}

.title,
.text {
  margin: 16px 0;
}

@media (prefers-reduced-motion: reduce) {
  .side,
  .page {
    transition-duration: 0s;
  }
}`,
    answer:
      'It shows that the menu belongs to this page and takes its room. Both start and end together and have the same curve, so they look like one movement. The menu goes 100% of its own width, whatever that is. The page only goes 48px, because a whole page that moves far is hard to look at.',
    tries: [
      { text: 'Give .page another duration than .side. The two come apart.', on: '.page' },
      { text: 'Choose another curve for only one of them, and stop in the middle.' },
      {
        text: 'Make .side wider. It still starts exactly out of sight.',
        on: '.side',
        property: 'width',
      },
    ],
    related: ['property:translate', 'property:transition-timing-function'],
  },
  {
    id: 'page-change',
    group: 'arrivals',
    title: 'How can one view take the place of another?',
    summary: 'A list that leaves first, and the details that arrive after it.',
    keywords: 'page transition view transition route change crossfade navigation enter leave',
    starts: { by: 'check', on: '.toggle' },
    still: 0,
    start: '.detail',
    property: 'opacity',
    html: `<div class="app">
  <input class="toggle" type="checkbox" id="view" aria-label="Show the details">
  <label class="button" for="view">Change the view</label>
  <section class="list">
    <img class="small" src="${greenJacket}" alt="A green jacket">
    <img class="small" src="${rustJacket}" alt="A rust jacket">
  </section>
  <section class="detail">
    <img class="large" src="${greenJacket}" alt="">
    <p class="text">Field jacket, waxed and with a new zip.</p>
  </section>
</div>`,
    css: `.app {
  position: relative;
}

${toggle}

${opener}

.list,
.detail {
  position: absolute;
  top: 64px;
  left: 0;
  width: 300px;
  transition-property: opacity, translate, visibility;
}

.list {
  display: flex;
  gap: 12px;
  transition-duration: 120ms;
  transition-timing-function: ease-in;
}

.detail {
  opacity: 0;
  translate: 32px 0;
  visibility: hidden;
  transition-duration: 240ms;
  transition-delay: 100ms;
  transition-timing-function: ease-out;
}

.toggle:checked ~ .list {
  opacity: 0;
  translate: -32px 0;
  visibility: hidden;
}

.toggle:checked ~ .detail {
  opacity: 1;
  translate: 0 0;
  visibility: visible;
}

.small {
  width: 144px;
  border-radius: 8px;
}

.large {
  width: 100%;
  border-radius: 8px;
}

@media (prefers-reduced-motion: reduce) {
  .detail,
  .toggle:checked ~ .list {
    translate: 0 0;
  }
}`,
    answer:
      'The list needs 120ms to leave. The details wait for 100ms, so the two are hardly ever visible together. Both go to the left, which tells you that you went forward. This is one page with two views, because nothing can navigate inside the preview. Between two real pages a browser does the same with view transitions.',
    tries: [
      { text: 'Put the moment at 110ms. One is almost gone and the other has just begun.' },
      { text: 'Set the delay of the details to 0ms. Now both are readable at once.' },
      { text: 'Start the details at -32px. It feels like going back.', on: '.detail' },
    ],
    related: [
      'property:transition-delay',
      'property:view-transition-name',
      'at-rule:view-transition',
    ],
  },
  {
    id: 'loading',
    group: 'alone',
    title: 'How do three dots take turns?',
    summary: 'A row of dots and a ring, both without an end.',
    keywords: 'loading spinner dots indicator infinite iteration delay stagger rotate',
    starts: { by: 'load' },
    still: 300,
    start: '.dot',
    property: 'translate',
    html: `<div class="dots" role="img" aria-label="Loading">
  <i class="dot"></i>
  <i class="dot"></i>
  <i class="dot"></i>
</div>
<div class="ring" role="img" aria-label="Loading"></div>`,
    css: `.dots {
  display: flex;
  gap: 8px;
  margin: 24px;
}

.dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background-color: #1f5f4a;
  animation-name: hop;
  animation-duration: 900ms;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.dot:nth-child(2) {
  animation-delay: 120ms;
}

.dot:nth-child(3) {
  animation-delay: 240ms;
}

.ring {
  width: 32px;
  height: 32px;
  margin: 24px;
  border: 4px solid #b9cbe0;
  border-top-color: #1f5f4a;
  border-radius: 50%;
  animation-name: turn;
  animation-duration: 900ms;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes hop {
  0%,
  60%,
  100% {
    translate: 0 0;
  }
  30% {
    translate: 0 -12px;
  }
}

@keyframes turn {
  to {
    rotate: 1turn;
  }
}

@keyframes breathe {
  50% {
    opacity: 0.3;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dot,
  .ring {
    animation-name: breathe;
  }
}`,
    answer:
      'All three run the same animation. The second starts 120ms after the first, and the third another 120ms later. From 60% on nothing happens, and in this pause the others have their turn. The ring needs a linear curve: with any other it would slow down once in every round.',
    tries: [
      { text: 'Give all three dots the same delay. They hop as one.', on: '.dot' },
      { text: 'Choose ease for the ring and play it with the loop on.', on: '.ring' },
      { text: 'Set the direction of the ring to reverse.' },
    ],
    related: [
      'property:animation-iteration-count',
      'property:animation-delay',
      'at-rule:keyframes',
    ],
  },
  {
    id: 'skeleton',
    group: 'alone',
    title: 'Where does the shimmer come from?',
    summary: 'Grey lines in place of text that is still on its way.',
    keywords: 'skeleton loader placeholder shimmer loading gradient overflow pseudo-element',
    starts: { by: 'load' },
    still: 700,
    start: '.line',
    property: 'overflow',
    html: `<div class="card" role="img" aria-label="Loading">
  <div class="line"></div>
  <div class="line"></div>
  <div class="line short"></div>
</div>`,
    css: `.card {
  display: grid;
  gap: 12px;
  width: 280px;
  margin: 24px auto;
  padding: 16px;
  border-radius: 12px;
  background-color: #ffffff;
}

.line {
  position: relative;
  overflow: hidden;
  height: 16px;
  border-radius: 4px;
  background-color: #dde3ea;
}

.line::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: linear-gradient(90deg, transparent, #ffffff, transparent);
  translate: -100% 0;
  animation-name: pass;
  animation-duration: 1400ms;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.short {
  width: 60%;
}

@keyframes pass {
  to {
    translate: 100% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .line::after {
    animation-name: none;
  }
}`,
    answer:
      'A bright strip passes over every line. It is a pseudo-element as wide as the line. It starts one width to the left and ends one width to the right. The line cuts off what sticks out, so you only see the strip while it passes.',
    tries: [
      { text: 'Put the moment at 700ms, then let the lines show what sticks out.', on: '.line' },
      { text: 'Set the duration to 400ms. It looks nervous and does not load anything faster.' },
      { text: 'Turn on less motion. The lines stay, and only the strip is gone.' },
    ],
    related: ['at-rule:keyframes', 'property:overflow', 'selector:after'],
  },
  {
    id: 'scroll',
    group: 'alone',
    title: 'How can a bar follow your reading?',
    summary: 'A bar and pictures that move with scrolling and not with time.',
    keywords: 'scroll driven animation timeline view progress indicator reveal parallax',
    starts: { by: 'load' },
    still: 0,
    wide: true,
    start: '.bar',
    property: 'scale',
    html: `<div class="bar"></div>
<article class="story">
  <h1 class="title">From torn to worn again</h1>
  <p class="text">A jacket comes to us with a story. This one had been up three mountains and through one fence.</p>
  <img class="photo" src="${rustJacket}" alt="A rust jacket">
  <p class="text">First we take out the lining. Then we can see from the inside what the outside hides.</p>
  <img class="photo" src="${greenJacket}" alt="A green jacket">
  <p class="text">The last thing is the wax. It takes a day to dry, and then the jacket is ready for the next fence.</p>
</article>`,
    css: `.bar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 1;
  height: 8px;
  background-color: #1f5f4a;
  transform-origin: left;
  animation-name: grow;
  animation-timing-function: linear;
  animation-fill-mode: both;
  animation-timeline: scroll();
}

.photo {
  display: block;
  width: 100%;
  margin: 48px 0;
  border-radius: 12px;
  animation-name: appear;
  animation-timing-function: linear;
  animation-fill-mode: both;
  animation-timeline: view();
  animation-range: entry;
}

.story {
  max-width: 420px;
  margin: 0 auto;
  padding: 32px 24px;
}

.text {
  font-size: 18px;
}

@keyframes grow {
  from {
    scale: 0 1;
  }
  to {
    scale: 1 1;
  }
}

@keyframes appear {
  from {
    opacity: 0;
    translate: 0 48px;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .photo {
    animation-name: none;
  }
}`,
    answer:
      'Its timeline is the scrolling of the page. At the top the animation is at 0%, at the end at 100%, and it goes back when you do. No time passes in it, so there is no duration. The pictures use view(): each has its own timeline, which runs while it comes into view.',
    tries: [
      { text: 'Move the scroll position, or scroll in the preview.' },
      { text: 'Set the transform-origin of the bar to the middle.', on: '.bar' },
      { text: 'Change the timeline of the bar to auto. It now follows time, and has none.' },
    ],
    related: ['property:animation-timeline', 'property:animation-range', 'property:scale'],
  },
]
