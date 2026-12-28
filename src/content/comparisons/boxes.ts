import { greenJacket } from '../pictures'
import type { Comparison } from './schema'

const rows = ['Coats', 'Jackets', 'Shirts', 'Trousers', 'Shoes', 'Hats', 'Gloves', 'Scarves']
const tags = ['Wool', 'Linen', 'Cotton', 'Waterproof', 'Repaired', 'New', 'Children', 'Outlet']

export const boxes: Comparison[] = [
  {
    id: 'auto-fit-or-auto-fill',
    title: 'auto-fit or auto-fill',
    kind: 'values',
    summary: 'Two items in a row with room for more. What happens to the empty columns?',
    keywords: 'auto-fit vs auto-fill repeat minmax grid empty columns difference',
    html: `<ul class="shelf">
  <li class="book">Mending</li>
  <li class="book">Knitting</li>
</ul>`,
    look: `.shelf {
  margin: 0;
  padding: 0;
  list-style: none;
}

.book {
  padding: 24px 8px;
  border-radius: 8px;
  color: #ffffff;
  background: #1f5f4a;
  text-align: center;
}`,
    start: '.shelf',
    a: {
      name: 'auto-fit',
      css: `.shelf {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 12px;
}`,
      suits:
        'A few items should fill the row together, for example the three offers on a start page.',
    },
    b: {
      name: 'auto-fill',
      css: `.shelf {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 12px;
}`,
      suits:
        'Items should keep the width of a column however many there are, for example search results that can also be a single one.',
    },
    why: 'Both count how many columns of at least 80px fit. When more fit than there are items, some columns are empty. auto-fit gives those no width, so the two items share the whole row. auto-fill keeps them, so the items stay narrow and the rest of the row is free. When no column is empty, both look the same.',
    tries: [
      { on: '.shelf', property: 'grid-template-columns' },
      { on: '.shelf', property: 'gap' },
    ],
    related: ['lesson:grid/auto-fit-and-auto-fill', 'lesson:grid/repeat-and-minmax'],
  },
  {
    id: 'contain-or-cover',
    title: 'object-fit: contain or cover',
    kind: 'values',
    summary: 'A wide picture in a square box: shown whole, or filling the box.',
    keywords: 'contain vs cover object-fit image crop picture square empty space cut off',
    html: `<article class="card">
  <img class="photo" src="${greenJacket}" alt="A green jacket">
  <p class="name">Field jacket</p>
</article>`,
    look: `.card {
  max-width: 220px;
}

.photo {
  border-radius: 8px;
  background: #1c2430;
}

.name {
  margin: 8px 0 0;
  font-weight: 600;
}`,
    start: '.photo',
    a: {
      name: 'contain',
      css: `.photo {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: contain;
}`,
      suits: 'Every part of the picture matters: a logo, a drawing, a product.',
    },
    b: {
      name: 'cover',
      css: `.photo {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}`,
      suits:
        'The box has to be full and the edges of the picture may go: a portrait, a photo behind a heading.',
    },
    why: 'The box of the picture is the same square on both sides. The picture is wider than it is tall. contain makes it as large as it can be without losing anything, so a band above and below stays empty and shows the background. cover makes it large enough to fill the square, so its left and right edges are cut off. Neither of them stretches it.',
    tries: [
      { on: '.photo', property: 'aspect-ratio' },
      { on: '.photo', property: 'object-fit' },
    ],
    related: ['lesson:box-model/aspect-ratio', 'property:object-fit'],
  },
  {
    id: 'content-box-or-border-box',
    title: 'content-box or border-box',
    kind: 'values',
    summary: 'A field with a width of 100% and some padding. What does the width include?',
    keywords: 'border-box vs content-box box-sizing width padding overflow input too wide',
    html: `<div class="form">
  <label class="label" for="name">Your name</label>
  <input class="field" id="name" value="Ada">
</div>`,
    look: `.form {
  max-width: 300px;
  padding: 16px 0;
  background: #ffffff;
}

.label {
  display: block;
  margin-bottom: 4px;
  font-weight: 600;
}

.field {
  margin: 0;
  background: #eef2f7;
}`,
    start: '.field',
    a: {
      name: 'content-box',
      css: `.field {
  box-sizing: content-box;
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #1f5f4a;
}`,
      suits:
        'The content itself needs an exact size, whatever is around it: a drawing area, or a column with a certain number of characters.',
    },
    b: {
      name: 'border-box',
      css: `.field {
  box-sizing: border-box;
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #1f5f4a;
}`,
      suits:
        'The whole box has to fit a certain space, with its padding and border: a field, a button, a card in a row.',
    },
    why: 'Both fields have the same width in the code: 100% of the form. With content-box that is only the content. Padding and border are added to it, 36px in all, so the field sticks out of the form by that much. With border-box they are part of the width, so the field is exactly as wide as the form.',
    tries: [
      { on: '.field', property: 'padding' },
      { on: '.field', property: 'width' },
      { on: '.field', property: 'border-width' },
    ],
    related: ['lesson:box-model/box-sizing', 'lesson:box-model/the-box'],
  },
  {
    id: 'relative-or-absolute',
    title: 'position: relative or absolute',
    kind: 'values',
    summary: 'The same badge with the same offsets. One keeps its place, one gives it up.',
    keywords: 'relative vs absolute position top right badge corner flow containing block',
    html: `<article class="card">
  <span class="badge">New</span>
  <h2 class="name">Field jacket</h2>
  <p class="note">Waterproof, with a hood that folds away.</p>
</article>`,
    look: `.card {
  position: relative;
  max-width: 280px;
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
}

.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 99px;
  color: #ffffff;
  background: #a3431a;
}

.name {
  margin: 0;
  font-size: 18px;
}

.note {
  margin: 4px 0 0;
}`,
    start: '.badge',
    a: {
      name: 'relative',
      css: `.badge {
  position: relative;
  top: 12px;
  right: 12px;
}`,
      suits:
        'Something should move a little without anything around it moving, or be the frame for absolute elements inside it, as this card is.',
    },
    b: {
      name: 'absolute',
      css: `.badge {
  position: absolute;
  top: 12px;
  right: 12px;
}`,
      suits:
        'Something lies on top of its surroundings, at an edge of the element it belongs to: a badge, a close button, a menu.',
    },
    why: 'With relative the badge keeps its line at the top of the card, so the name starts below that line. top and right only move what is drawn: 12px down and 12px to the left of its place. With absolute the badge gives up its line, so the name moves up. top and right now count from the edges of the card, because the card is the nearest element around it with a position.',
    tries: [
      { on: '.badge', property: 'top' },
      { on: '.badge', property: 'right' },
      { on: '.badge', property: 'position' },
    ],
    related: ['property:position', 'property:top'],
  },
  {
    id: 'fixed-or-sticky',
    title: 'position: fixed or sticky',
    kind: 'values',
    summary: 'A bar that stays in view while the page scrolls. Scroll one page, and both move.',
    keywords: 'fixed vs sticky position header scroll stay on top bar covers content',
    html: `<header class="intro">
  <h1 class="title">Autumn sale</h1>
  <p class="text">Everything that was repaired this summer.</p>
</header>
<nav class="bar">Sort by price</nav>
<ul class="list">
${[...rows, ...rows].map((name) => `  <li class="row">${name}</li>`).join('\n')}
</ul>`,
    look: `.intro {
  padding: 24px;
}

.title {
  margin: 0;
  font-size: 22px;
}

.text {
  margin: 4px 0 0;
}

.bar {
  padding: 12px 24px;
  color: #ffffff;
  background: #1c2430;
}

.list {
  margin: 0;
  padding: 0 24px;
  list-style: none;
}

.row {
  padding: 12px 0;
  border-bottom: 1px solid #c8d1de;
}`,
    start: '.bar',
    a: {
      name: 'fixed',
      css: `.bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}`,
      suits:
        'Something belongs to the window and not to a place on the page: a chat button, a message, a bar that is always there.',
    },
    b: {
      name: 'sticky',
      css: `.bar {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
}`,
      suits:
        'Something belongs to a part of the page and should stay in view while that part is read: the heading of a table, a bar with filters.',
    },
    why: 'With fixed the bar is out of the flow. It covers the start of the page, and the list moves up into the space it left. With sticky the bar keeps its place below the introduction. Only when scrolling would take it past the top does it stay there. After the introduction has scrolled away, the bar is in the same place on both sides.',
    tries: [
      { on: '.bar', property: 'top' },
      { on: '.bar', property: 'position' },
    ],
    related: ['property:position'],
    wide: true,
  },
  {
    id: 'margin-or-gap',
    title: 'margin or gap',
    kind: 'properties',
    summary: 'The same distance between tags, set on each tag or on the list.',
    keywords: 'margin vs gap space between items flex wrap last item extra space',
    html: `<ul class="tags">
${tags.map((name) => `  <li class="tag">${name}</li>`).join('\n')}
</ul>`,
    look: `.tags {
  margin: 0;
  padding: 0;
  list-style: none;
  background: #d5e4de;
}

.tag {
  padding: 4px 12px;
  color: #ffffff;
  background: #1f5f4a;
}`,
    start: '.tags',
    a: {
      name: 'margin',
      css: `.tags {
  display: flex;
  flex-wrap: wrap;
}

.tag {
  margin: 0 8px 8px 0;
}`,
      suits:
        'One element needs a distance of its own, like more room above a heading, or the parent is not a flex or grid container.',
    },
    b: {
      name: 'gap',
      css: `.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}`,
      suits:
        'All items of a flex or grid container should have the same distance between them, and none at the edges.',
    },
    why: 'A margin belongs to every tag, also to those at the end of a row and in the last row. So the list has 8px of empty space below its last row, and a tag needs 8px of room after it to fit in a row. gap is only between tags. The list ends exactly where the last row ends.',
    tries: [
      { on: '.tags', property: 'gap' },
      { on: '.tag', property: 'margin' },
      { on: '.tags', property: 'justify-content' },
    ],
    related: ['lesson:flexbox/gap', 'lesson:box-model/margin'],
  },
]
