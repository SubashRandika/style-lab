import type { Example } from './schema'

export const layers: Example[] = [
  {
    id: 'badge-in-the-wrong-corner',
    title: 'Why is this badge in the corner of the page?',
    view: 'position',
    summary: 'It should be in the corner of the card, but it ignores the card.',
    keywords: 'position absolute relative containing block corner badge wrong place',
    start: '.badge',
    property: 'position',
    html: `<div class="shop">
  <article class="card">
    <h2 class="name">Rain jacket</h2>
    <p class="price">€120</p>
    <span class="badge">New</span>
  </article>
</div>`,
    css: `.shop {
  padding: 48px 24px;
}

.card {
  max-width: 260px;
  padding: 20px;
  border: 1px solid #d5dbe4;
  background-color: #ffffff;
}

.name {
  margin: 0;
  font-size: 18px;
}

.price {
  margin: 0;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 10px;
  border-radius: 999px;
  color: #ffffff;
  background-color: #a3431a;
}`,
    answer:
      'An absolute element looks for the closest element around it that is positioned. Here there is none, so its top and right count from the first screen of the page.',
    tries: [
      {
        text: 'Select the card and give it position: relative. The badge moves into its corner.',
        on: '.card',
      },
      {
        text: 'Select the badge again. The box it is positioned against is now the card.',
        on: '.badge',
      },
    ],
    related: ['property:position', 'property:top'],
  },
  {
    id: 'sticky-does-not-stick',
    title: 'Why does this sticky heading not stick?',
    view: 'position',
    summary: 'It has position: sticky and top: 0, and still scrolls away with the list.',
    keywords: 'position sticky not working overflow hidden parent heading',
    start: '.letter',
    property: 'top',
    html: `<div class="list">
  <section class="group">
    <h2 class="letter">A</h2>
    <p class="person">Ada</p>
    <p class="person">Alan</p>
    <p class="person">Amir</p>
    <p class="person">Anna</p>
    <p class="person">Aylin</p>
    <p class="person">Azra</p>
  </section>
</div>`,
    css: `.list {
  height: 200px;
  overflow: auto;
  background-color: #ffffff;
}

.group {
  overflow: hidden;
}

.letter {
  position: sticky;
  top: 0;
  margin: 0;
  padding: 4px 16px;
  font-size: 18px;
  background-color: #e3f1ea;
}

.person {
  margin: 0;
  padding: 8px 16px;
}`,
    answer:
      'A sticky element sticks to the closest element around it whose overflow is not visible. That is .group, because of its overflow: hidden, and .group never scrolls. The list that does scroll is one step too far away.',
    tries: [
      { text: 'Scroll the list. The heading leaves with the names.' },
      {
        text: 'Select the group and choose overflow: visible, then scroll again.',
        on: '.group',
        property: 'overflow',
      },
    ],
    related: ['property:position', 'property:overflow'],
  },
  {
    id: 'z-index-still-behind',
    title: 'Why is my z-index: 999 still behind?',
    view: 'stacking',
    summary: 'A menu with a z-index of 999 disappears behind a banner with 2.',
    keywords: 'z-index not working stacking context behind menu dropdown 999 9999',
    start: '.menu',
    property: 'z-index',
    wide: true,
    html: `<header class="top">
  <span class="shop">Northwind</span>
  <div class="menu">
    <span>Jackets</span>
    <span>Shirts</span>
    <span>Shoes</span>
  </div>
</header>
<div class="banner">Free repairs in the first year</div>`,
    css: `.top {
  position: relative;
  z-index: 1;
  padding: 16px 24px;
  background-color: #ffffff;
}

.menu {
  position: absolute;
  z-index: 999;
  top: 44px;
  left: 24px;
  display: grid;
  gap: 8px;
  width: 180px;
  padding: 16px;
  color: #ffffff;
  background-color: #1f5f4a;
}

.banner {
  position: relative;
  z-index: 2;
  padding: 56px 24px;
  text-align: center;
  background-color: #f0c4ab;
}`,
    answer:
      'The menu is inside .top, and .top is a stacking context with z-index 1. The banner has 2, so all of .top is painted first, with everything in it. The 999 only counts among the things inside .top.',
    tries: [
      { text: 'Give the menu an even higher z-index. It stays behind.' },
      {
        text: 'Select .top and set its z-index to 3. The menu comes to the front, together with .top.',
        on: '.top',
      },
      {
        text: 'Or press Undo and set position to static on .top. Then it is no stacking context, and the 999 counts against the 2.',
        on: '.top',
        property: 'position',
      },
    ],
    related: ['property:z-index', 'property:isolation'],
  },
  {
    id: 'opacity-changes-the-order',
    title: 'Why does opacity change what is in front?',
    view: 'stacking',
    summary: 'A card without any z-index covers the note that should lie on it.',
    keywords: 'opacity stacking context order in front transparent',
    start: '.card',
    property: 'opacity',
    html: `<div class="board">
  <p class="note">Sold out</p>
  <div class="card">Rain jacket, €120</div>
</div>`,
    css: `.board {
  padding: 16px;
}

.note {
  position: relative;
  width: 140px;
  margin: 0;
  padding: 12px 16px;
  color: #ffffff;
  background-color: #a3431a;
}

.card {
  width: 260px;
  margin-top: -24px;
  margin-left: 60px;
  padding: 24px;
  background-color: #ffffff;
  opacity: 0.95;
}`,
    answer:
      'The note is positioned, so it would be painted over plain content. An opacity below 1 makes the card a stacking context, and that is painted on the same level as the note. On one level the later one in the page wins, and that is the card.',
    tries: [
      { text: 'Set opacity to 1. The card is plain content again, and the note is in front.' },
      {
        text: 'Go back to 0.95, select the note and set its z-index to 1.',
        on: '.note',
        property: 'z-index',
      },
    ],
    related: ['property:opacity', 'property:z-index'],
  },
  {
    id: 'colour-does-not-change',
    title: 'Why does my new colour not show?',
    view: 'cascade',
    summary: 'The rule for .primary asks for white text, and the text stays dark.',
    keywords: 'cascade specificity rule overridden layer important color not working wins',
    start: '.button',
    property: 'color',
    html: `<form class="form">
  <button class="button primary">Send</button>
</form>`,
    css: `@layer base, theme;

@layer base {
  button {
    color: #4a5669;
  }
}

.form .button {
  color: #1c2430;
}

.button {
  padding: 10px 24px;
  border: 0;
  border-radius: 6px;
  color: #1f5f4a;
  background-color: #1f5f4a;
}

.primary {
  color: #ffffff;
}

@layer theme {
  .form .button.primary {
    color: #f0c4ab;
  }
}`,
    answer:
      'Three things decide here, in this order. Code in a layer loses to code in none, however specific it is. Among the others .form .button wins with two classes against one. Only between .primary and .button does the place in the code count.',
    tries: [
      {
        text: 'Choose .primary as the rule to change, and look for color in the list. Your value is written, but another rule wins.',
      },
      {
        text: 'Choose .form .button and change the color there.',
      },
    ],
    related: ['at-rule:layer', 'property:color'],
  },
]
