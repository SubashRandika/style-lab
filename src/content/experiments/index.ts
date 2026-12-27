import type { Experiment } from './schema'

const card = `.card {
  width: 280px;
  padding: 20px;
  background-color: #dfe6f0;
}`
const nav = `.site-nav {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}`

/** Checked in curriculum.ts, which every page that shows an experiment is built from. */
export const experiments: Experiment[] = [
  {
    id: 'background-color',
    property: 'background-color',
    summary: 'Fills the area behind an element, out to the edge of its border.',
    scene: 'product-card',
    css: card,
    also: ['color', 'padding', 'border-radius'],
  },
  {
    id: 'width',
    property: 'width',
    summary:
      'Sets how wide the content is. Padding and border are added to it, unless you say otherwise.',
    scene: 'product-card',
    css: card,
    also: ['box-sizing', 'padding', 'display'],
  },
  {
    id: 'height',
    property: 'height',
    summary: 'Sets how tall the content area is, whether or not the content fits in it.',
    scene: 'product-card',
    css: card.replace('  padding', '  height: 160px;\n  padding'),
    also: ['box-sizing', 'padding', 'display'],
  },
  {
    id: 'padding',
    property: 'padding',
    summary: 'Makes room inside an element, between its edge and its content.',
    scene: 'product-card',
    css: card,
    also: ['box-sizing', 'width', 'display'],
  },
  {
    id: 'margin',
    property: 'margin',
    summary: 'Makes room outside an element, between it and its neighbours.',
    scene: 'product-card',
    css: card.replace('  padding', '  margin: 0 0 24px 0;\n  padding'),
    also: ['width', 'display'],
  },
  {
    id: 'box-sizing',
    property: 'box-sizing',
    summary:
      'Decides what width and height measure: only the content, or everything up to the outer edge of the border.',
    scene: 'product-card',
    css: `.card {
  box-sizing: content-box;
  width: 240px;
  padding: 20px;
  border-width: 4px;
  border-style: solid;
  background-color: #dfe6f0;
}`,
    also: ['width', 'padding', 'border-width'],
  },
  {
    id: 'form-field',
    title: 'A field that fills its form',
    property: 'box-sizing',
    summary: 'The field is 100% wide and has padding. Which box-sizing keeps it inside the form?',
    scene: 'sign-up-form',
    css: `.field {
  box-sizing: content-box;
  width: 100%;
  padding: 10px 14px;
  border-width: 2px;
  border-style: solid;
}`,
    also: ['width', 'padding', 'border-width'],
  },
  {
    id: 'plan-picker',
    title: 'Three choices in one row',
    property: 'box-sizing',
    summary:
      'Each choice is a third of the row. They fit side by side only when padding and border are part of that third.',
    scene: 'plan-picker',
    css: `.plan {
  box-sizing: content-box;
  width: 33.33%;
  padding: 12px;
  border-width: 2px;
  border-style: solid;
}`,
    also: ['width', 'padding', 'border-width'],
  },
  {
    id: 'border-radius',
    property: 'border-radius',
    summary: 'Rounds the corners of an element. Its size and its neighbours stay where they are.',
    scene: 'product-card',
    css: `${card.slice(0, -2)}\n  border-radius: 12px;\n}`,
    also: ['width', 'height', 'padding'],
  },
  {
    id: 'display',
    property: 'display',
    summary: 'Decides how an element joins the page around it, and how its children are laid out.',
    scene: 'site-nav',
    css: '.site-nav {\n  display: block;\n}',
    also: ['gap', 'flex-direction', 'justify-content'],
  },
  {
    id: 'justify-content',
    property: 'justify-content',
    summary:
      'Decides where the leftover space goes along the main axis. If nothing is left over, it has nothing to do.',
    scene: 'site-nav',
    css: nav,
    also: ['gap', 'display', 'flex-direction', 'align-items', 'width', 'height'],
  },
]
