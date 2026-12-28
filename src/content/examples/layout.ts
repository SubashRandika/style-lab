import { hill } from '../pictures'
import type { Example } from './schema'

export const layout: Example[] = [
  {
    id: 'wider-than-its-width',
    title: 'Why is this box wider than its width?',
    view: 'box',
    summary: 'The code asks for 300px, and the browser makes it 354px wide.',
    keywords: 'box-sizing content-box padding border width too wide',
    start: '.note',
    property: 'box-sizing',
    html: `<div class="note">Free repairs in the first year.</div>`,
    css: `.note {
  box-sizing: content-box;
  width: 300px;
  padding: 16px 24px;
  border: 3px solid #1f5f4a;
  background-color: #ffffff;
}`,
    answer:
      'With content-box, width is only the innermost layer. Padding and border are added around it: 300 and 24 and 24 and 3 and 3 make 354.',
    tries: [
      { text: 'Choose border-box. The box is now 300px wide, and the content gets what is left.' },
      {
        text: 'Make the padding larger, and watch which layer pays for it.',
        property: 'padding',
      },
    ],
    related: ['property:box-sizing', 'property:padding'],
  },
  {
    id: 'where-the-space-goes',
    title: 'Where does the space in this row go?',
    view: 'flex',
    summary: 'Three buttons that do not fill their row, and the empty space between them.',
    keywords: 'justify-content space-between free space gap flex row',
    start: '.actions',
    property: 'justify-content',
    html: `<div class="actions">
  <button class="button">Back</button>
  <button class="save button">Save</button>
  <button class="button">Send</button>
</div>`,
    css: `.actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  background-color: #ffffff;
}

/* This one has a rule of its own, so it can be changed alone. */
.save {
  font-weight: 600;
}

.button {
  padding: 8px 20px;
  border: 1px solid #1f5f4a;
  border-radius: 6px;
  color: #1f5f4a;
  background-color: #ffffff;
}`,
    answer:
      'The buttons take only the width they need. The dotted areas are what is left over, and space-between puts all of it between the buttons. The gap is reserved first, so they never get closer than that.',
    tries: [
      { text: 'Change justify-content to center. The space moves to both ends.' },
      {
        text: 'Select “Save” and give it flex-grow: 1. It takes the space that was left over.',
        on: '.save',
        property: 'flex-grow',
      },
    ],
    related: ['property:justify-content', 'property:flex-grow', 'property:gap'],
  },
  {
    id: 'which-lines',
    title: 'Which grid lines does this picture use?',
    view: 'grid',
    summary: 'A photo wall in which one picture is twice as large as the others.',
    keywords: 'grid lines numbers span tracks gallery implicit',
    start: '.wall',
    property: 'grid-template-columns',
    html: `<div class="wall">
  <img class="large" src="${hill}" alt="A hill in the evening">
  <img class="photo" src="${hill}" alt="A hill in spring">
  <img class="photo" src="${hill}" alt="A hill in summer">
  <img class="photo" src="${hill}" alt="A hill in autumn">
</div>`,
    css: `.wall {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.large {
  grid-column: 1 / 3;
  grid-row: 1 / 3;
}

.large,
.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}`,
    answer:
      'Three columns have four lines. The large picture goes from column line 1 to 3 and from row line 1 to 3. The others say nothing about their place, so the browser puts them into the next free cells, which is what “auto” means in the drawing. No template asks for rows, so all of them are implicit.',
    tries: [
      {
        text: 'Select the large picture and choose another value for grid-column.',
        on: '.large',
        property: 'grid-column',
      },
      { text: 'Go back to the wall and add a column.', on: '.wall' },
    ],
    related: ['property:grid-column', 'property:grid-template-columns'],
  },
  {
    id: 'sideways-scroll',
    title: 'Why does this page scroll sideways?',
    view: 'overflow',
    summary: 'One element is wider than the window, and the whole page moves because of it.',
    keywords: 'overflow horizontal scrollbar too wide table sticks out mobile',
    start: '.article',
    property: 'overflow',
    html: `<article class="article">
  <h1 class="heading">Opening hours</h1>
  <p class="text">The workshop is closed in the first week of August.</p>
  <div class="hours">
    <span class="day">Mon 9 to 18</span>
    <span class="day">Tue 9 to 18</span>
    <span class="day">Wed 9 to 20</span>
    <span class="day">Thu 9 to 18</span>
    <span class="day">Fri 9 to 16</span>
  </div>
</article>`,
    css: `.article {
  padding: 16px;
  background-color: #ffffff;
}

.heading {
  margin: 0;
  font-size: 22px;
}

.hours {
  display: flex;
  width: 1500px;
  gap: 8px;
}

.day {
  flex: 1;
  padding: 12px;
  background-color: #e3f1ea;
}`,
    answer:
      'The row of days has a fixed width of 1500px. It sticks out of the article, the article cuts nothing off, and so the page has to scroll.',
    tries: [
      {
        text: 'Choose overflow: auto. Now only the article scrolls, and the page keeps its width.',
      },
      {
        text: 'Or remove the cause: select the row of days and set its width to auto.',
        on: '.hours',
        property: 'width',
      },
    ],
    related: ['property:overflow', 'property:max-width'],
  },
  {
    id: 'which-condition',
    title: 'Which of these conditions applies now?',
    view: 'responsive',
    summary: 'A card that asks for the width of the page, and for the width of the box it is in.',
    keywords: 'media query container query breakpoint responsive width',
    start: '.card',
    property: 'padding',
    html: `<main class="page">
  <div class="column">
    <article class="card">
      <h2 class="name">Rain jacket</h2>
      <p class="price">€120</p>
    </article>
  </div>
</main>`,
    css: `.column {
  container: column / inline-size;
  width: 60%;
}

.card {
  padding: 12px;
  background-color: #ffffff;
}

.name {
  margin: 0;
  font-size: 18px;
}

.price {
  margin: 0;
}

@media (min-width: 480px) {
  .card {
    padding: 24px;
  }
}

@media (min-width: 1600px) {
  .card {
    padding: 48px;
  }
}

@container column (min-width: 240px) {
  .card {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}`,
    answer:
      'The media queries ask how wide the page is. The container query asks how wide .column is, which is a different number. The list says for each of them whether it is true at this moment.',
    tries: [
      { text: 'Turn on “Set width” below the preview and make the page narrower than 480px.' },
      {
        text: 'Go on until the column is narrower than 240px. The name and the price no longer share a line.',
      },
    ],
    related: ['at-rule:media', 'at-rule:container', 'property:container-type'],
  },
]
