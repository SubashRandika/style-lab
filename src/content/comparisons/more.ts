import type { Comparison } from './schema'

export const more: Comparison[] = [
  {
    id: 'transition-or-animation',
    title: 'transition or animation',
    kind: 'properties',
    summary: 'A message that slides in. Play it, then take it back, and watch how each one ends.',
    keywords: 'transition vs animation keyframes motion hover difference slide in fade',
    html: `<input class="switch" id="show" type="checkbox">
<label class="label" for="show">Show the message</label>
<p class="toast">Your changes are saved.</p>`,
    look: `.toast {
  max-width: 260px;
  padding: 12px 16px;
  border-radius: 8px;
  color: #ffffff;
  background: #1f5f4a;
}

@media (prefers-reduced-motion: reduce) {
  .toast {
    transition: none !important;
    animation: none !important;
  }
}`,
    start: '.toast',
    a: {
      name: 'transition',
      css: `.toast {
  opacity: 0;
  translate: 0 32px;
  transition: opacity 600ms, translate 600ms;
}

.switch:checked ~ .toast {
  opacity: 1;
  translate: 0 0;
}`,
      suits:
        'Something changes from one state to another and may change back: a button under the pointer, a menu, a switch.',
    },
    b: {
      name: 'animation',
      css: `.toast {
  opacity: 0;
  translate: 0 32px;
}

.switch:checked ~ .toast {
  opacity: 1;
  translate: 0 0;
  animation: arrive 600ms;
}

@keyframes arrive {
  from {
    opacity: 0;
    translate: 0 32px;
  }

  60% {
    opacity: 1;
    translate: 0 -12px;
  }
}`,
      suits:
        'Something has steps of its own, repeats, or moves without a change that starts it: a loading sign, an entrance with a bounce.',
    },
    why: 'Before and after the movement both sides are the same. A transition fills in the change between two states, whichever way it goes. So the message slides in with the tick, and slides back without it. An animation follows its own steps. This one has a step in between, where the message goes 12px too far. It starts when its rule begins to apply. Without the tick the rule is gone and there is nothing to play, so the message disappears at once.',
    tries: [],
    related: ['property:transition', 'property:animation', 'at-rule:keyframes'],
    play: '.switch',
  },
  {
    id: 'physical-or-logical',
    title: 'Physical or logical properties',
    kind: 'properties',
    summary: 'A line beside a note, in a language read from the left and in one read from the right.',
    keywords:
      'physical vs logical properties margin-left margin-inline-start padding-inline rtl direction language',
    html: `<p class="note">We open at nine.</p>
<p class="note" lang="he" dir="rtl">אנחנו פותחים בתשע.</p>`,
    look: `.note {
  margin-block: 0 16px;
  padding-block: 12px;
  background: #ffffff;
}`,
    start: '.note',
    a: {
      name: 'Physical',
      css: `.note {
  margin-right: 48px;
  padding-left: 16px;
  border-left: 6px solid #1f5f4a;
}`,
      suits:
        'The side itself is meant, in every language: a shadow that falls to the right, or something beside a picture that does not turn.',
    },
    b: {
      name: 'Logical',
      css: `.note {
  margin-inline-end: 48px;
  padding-inline-start: 16px;
  border-inline-start: 6px solid #1f5f4a;
}`,
      suits:
        'Space and lines belong to the text, on a page that is translated or may be: quotes, lists, icons beside words.',
    },
    why: 'The first note is English. Reading starts at the left, so left and inline-start are the same side, and the notes are equal. The second is Hebrew, where reading starts at the right. The physical properties keep the line at the left, where the text ends. The logical ones follow the text, so the line is at the right and the empty space at the left.',
    tries: [
      { on: '.note', property: 'direction' },
      { on: '.note', property: 'padding-inline-start' },
    ],
    related: ['lesson:box-model/logical-sizes', 'property:margin-inline-end'],
  },
  {
    id: 'em-or-rem',
    title: 'em or rem',
    kind: 'units',
    summary: 'The same button in normal and in large text.',
    keywords: 'em vs rem units font size padding relative root button scale difference',
    html: `<div class="panel">
  <p class="text">Normal text</p>
  <button class="button">Order</button>
</div>
<div class="panel large">
  <p class="text">Large text</p>
  <button class="button">Order</button>
</div>`,
    look: `.panel {
  margin-bottom: 16px;
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
}

.text {
  margin: 0 0 8px;
}

.button {
  border: 0;
  border-radius: 6px;
  color: #ffffff;
  background: #1f5f4a;
}`,
    start: '.large',
    a: {
      name: 'em',
      css: `.large {
  font-size: 24px;
}

.button {
  padding: 0.5em 1em;
  font-size: 1em;
}`,
      suits:
        'A part should grow with the text it stands in: the padding of a button, an icon beside a word, the space below a heading.',
    },
    b: {
      name: 'rem',
      css: `.large {
  font-size: 24px;
}

.button {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}`,
      suits:
        'A size should be the same everywhere on the page and still follow the text size a reader has set: headings, columns, the space between sections.',
    },
    why: '1em is the size of the text around it. 1rem is the text size of the whole page, 16px here. In the first panel the text is 16px as well, so the buttons are equal. In the second it is 24px. There the em button is one and a half times as tall, and the rem button is the same as in the first panel.',
    tries: [
      { on: '.large', property: 'font-size' },
      { on: '.button', property: 'padding' },
    ],
    related: ['type:length', 'property:font-size'],
  },
  {
    id: 'fr-or-percent',
    title: 'fr or %',
    kind: 'units',
    summary: 'A quarter for the menu, the rest for the page, and a gap between them.',
    keywords: 'fr vs percent % grid columns gap overflow units too wide',
    html: `<div class="page">
  <nav class="menu">Menu</nav>
  <main class="content">The page itself, three times as wide.</main>
</div>`,
    look: `.page {
  background: #c8d6e8;
}

.menu,
.content {
  padding: 16px 8px;
  color: #ffffff;
  background: #1f5f4a;
}`,
    start: '.page',
    a: {
      name: 'fr',
      css: `.page {
  display: grid;
  grid-template-columns: 1fr 3fr;
  gap: 16px;
}`,
      suits:
        'The columns of a grid should share the space that is left after gaps and columns with a fixed size.',
    },
    b: {
      name: '%',
      css: `.page {
  display: grid;
  grid-template-columns: 25% 75%;
  gap: 16px;
}`,
      suits:
        'Something should be an exact part of the element around it, whatever stands beside it. It also works outside a grid, for example for the bar that shows progress.',
    },
    why: 'A percentage is a part of the whole grid, and does not know about the gap. 25% and 75% already use all of it. The gap comes on top, so the second column sticks out by 16px. fr shares what is left after the gap, so the columns and the gap together fit exactly.',
    tries: [
      { on: '.page', property: 'gap' },
      { on: '.page', property: 'grid-template-columns' },
    ],
    related: ['lesson:grid/fr-unit', 'lesson:box-model/percentages'],
  },
]
