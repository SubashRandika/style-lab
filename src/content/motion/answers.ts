import { greenJacket } from '../pictures'
import type { MotionExample } from '.'

const button = `  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 600;
  color: #ffffff;
  background-color: #1f5f4a;`
/** A box that is ticked, in place of the script that a real page has. */
export const toggle = `.toggle {
  position: absolute;
  opacity: 0;
}

.toggle:focus-visible + .button {
  outline: 3px solid #1c2430;
  outline-offset: 2px;
}`
export const opener = `.button {
  display: inline-block;
${button}
  cursor: pointer;
}`

export const answers: MotionExample[] = [
  {
    id: 'button',
    group: 'answers',
    title: 'Why does this button feel quick?',
    summary: 'A button that lifts under the pointer and goes down when it is pressed.',
    keywords: 'button hover active press interaction micro transition feedback',
    starts: { by: 'hover', on: '.button' },
    still: 160,
    start: '.button',
    property: 'translate',
    html: `<button class="button" type="button">Book a repair</button>`,
    css: `.button {
  margin: 24px;
${button}
  border: 0;
  font-size: 16px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
  transition-property: translate, box-shadow;
  transition-duration: 160ms;
  transition-timing-function: ease-out;
}

.button:hover {
  translate: 0 -3px;
  box-shadow: 0 8px 16px rgb(0 0 0 / 0.3);
}

.button:active {
  translate: 0 1px;
  box-shadow: none;
  transition-duration: 60ms;
}

@media (prefers-reduced-motion: reduce) {
  .button {
    transition-property: box-shadow;
  }

  .button:hover,
  .button:active {
    translate: none;
  }
}`,
    answer:
      'With ease-out most of the way is done early, so the button answers at once and then settles. Going down takes only 60ms, because a browser uses the times of the state it moves to, and the rule for :active has its own.',
    tries: [
      { text: 'Set the speed to a tenth and press Play. Most of the way is done early.' },
      { text: 'Set the duration to 600ms and play it at full speed. Now it feels slow.' },
      { text: 'Choose “Click to use” and press the button in the preview.' },
    ],
    related: [
      'property:transition-duration',
      'property:transition-timing-function',
      'property:translate',
    ],
  },
  {
    id: 'card',
    group: 'answers',
    title: 'How can a card have a back?',
    summary: 'A card that turns around when the pointer is on it.',
    keywords: 'card hover flip 3d perspective rotate preserve-3d backface-visibility transform',
    starts: { by: 'hover', on: '.space' },
    still: 500,
    start: '.card',
    property: 'rotate',
    html: `<div class="space">
  <article class="card" tabindex="0">
    <div class="front">
      <img class="photo" src="${greenJacket}" alt="">
      <h2 class="name">Field jacket</h2>
    </div>
    <div class="back">
      <h2 class="name">What we repair</h2>
      <p class="text">The zip, the lining and both cuffs.</p>
    </div>
  </article>
</div>`,
    css: `.space {
  width: 240px;
  margin: 24px;
  perspective: 800px;
}

.card {
  position: relative;
  height: 240px;
  transform-style: preserve-3d;
  transition-property: rotate;
  transition-duration: 500ms;
  transition-timing-function: cubic-bezier(0.3, 0.7, 0.3, 1);
}

.space:hover .card,
.card:focus-visible {
  rotate: y 180deg;
}

.front,
.back {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 12px;
  background-color: #ffffff;
  backface-visibility: hidden;
}

.front {
  rotate: y 0deg;
}

.back {
  rotate: y 180deg;
  color: #ffffff;
  background-color: #1f5f4a;
}

.photo {
  display: block;
  width: 100%;
}

.name,
.text {
  margin: 16px;
  font-size: 18px;
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition-duration: 0s;
  }
}`,
    answer:
      'The back is there from the start, turned by 180 degrees. Both sides are hidden from behind, so you only ever see the one that faces you. The front has a turn of 0 degrees, because Firefox only hides the back of something that has a turn of its own. The card turns both together, because preserve-3d keeps them in one space. The pointer counts on .space, which stays still. On the turning card it could lose the pointer halfway.',
    tries: [
      { text: 'Move through the first 200ms by hand and see one side replace the other.' },
      {
        text: 'Set perspective to 300px. You are closer now, so the turn looks stronger.',
        on: '.space',
        property: 'perspective',
      },
      {
        text: 'Set the angle of the back to 0deg and go to the end. Both sides now look away from you, so nothing is left.',
        on: '.back',
        property: 'rotate',
      },
    ],
    related: [
      'property:perspective',
      'property:transform-style',
      'property:backface-visibility',
      'property:rotate',
    ],
  },
  {
    id: 'dropdown',
    group: 'answers',
    title: 'Why does this menu seem to come out of its button?',
    summary: 'A small menu that grows from one of its corners.',
    keywords: 'dropdown menu popover open close scale transform-origin visibility',
    starts: { by: 'check', on: '.toggle' },
    still: 0,
    start: '.menu',
    property: 'transform-origin',
    html: `<div class="place">
  <input class="toggle" type="checkbox" id="menu" aria-label="Show the menu">
  <label class="button" for="menu">Sort by</label>
  <ul class="menu">
    <li class="entry">Newest first</li>
    <li class="entry">Lowest price</li>
    <li class="entry">Ready today</li>
  </ul>
</div>`,
    css: `.place {
  position: relative;
}

${toggle}

${opener}

.menu {
  position: absolute;
  top: 100%;
  left: 0;
  width: 180px;
  margin: 8px 0;
  padding: 8px;
  list-style: none;
  border-radius: 8px;
  background-color: #ffffff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.2);
  opacity: 0;
  scale: 0.85;
  visibility: hidden;
  transform-origin: top left;
  transition-property: opacity, scale, visibility;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
}

.toggle:checked ~ .menu {
  opacity: 1;
  scale: 1;
  visibility: visible;
}

.entry {
  padding: 6px 8px;
}

@media (prefers-reduced-motion: reduce) {
  .menu {
    scale: 1;
  }
}`,
    answer:
      'It grows from 85% to its full size, and the point that stays where it is while it grows is its upper left corner, right below the button. A browser would use the middle. visibility is in the list as well. Without it the menu would be gone at once when it closes, before it has faded.',
    tries: [
      { text: 'Put the moment at 60ms, then choose another origin for .menu.', on: '.menu' },
      { text: 'Set the scale of the closed menu to 0. Such a big change looks like a trick.' },
      { text: 'Choose “Click to use” with a tenth of the speed, and open and close it.' },
    ],
    related: ['property:transform-origin', 'property:scale', 'property:visibility'],
  },
]
