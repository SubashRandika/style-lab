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
    property: 'background-color',
    summary: 'Fills the area behind an element, out to the edge of its border.',
    scene: 'product-card',
    css: card,
    also: ['color', 'padding', 'border-radius'],
  },
  {
    property: 'width',
    summary:
      'Sets how wide the content is. Padding and border are added to it, unless you say otherwise.',
    scene: 'product-card',
    css: card,
    also: ['box-sizing', 'padding', 'display'],
  },
  {
    property: 'height',
    summary: 'Sets how tall the content area is, whether or not the content fits in it.',
    scene: 'product-card',
    css: card.replace('  padding', '  height: 160px;\n  padding'),
    also: ['box-sizing', 'padding', 'display'],
  },
  {
    property: 'padding',
    summary: 'Makes room inside an element, between its edge and its content.',
    scene: 'product-card',
    css: card,
    also: ['box-sizing', 'width', 'display'],
  },
  {
    property: 'margin',
    summary: 'Makes room outside an element, between it and its neighbours.',
    scene: 'product-card',
    css: card.replace('  padding', '  margin: 0 0 24px 0;\n  padding'),
    also: ['width', 'display'],
  },
  {
    property: 'border-radius',
    summary: 'Rounds the corners of an element. Its size and its neighbours stay where they are.',
    scene: 'product-card',
    css: `${card.slice(0, -2)}\n  border-radius: 12px;\n}`,
    also: ['width', 'height', 'padding'],
  },
  {
    property: 'display',
    summary: 'Decides how an element joins the page around it, and how its children are laid out.',
    scene: 'site-nav',
    css: '.site-nav {\n  display: block;\n}',
    also: ['gap', 'flex-direction', 'justify-content'],
  },
  {
    property: 'justify-content',
    summary:
      'Decides where the leftover space goes along the main axis. If nothing is left over, it has nothing to do.',
    scene: 'site-nav',
    css: nav,
    also: ['gap', 'display', 'flex-direction', 'align-items', 'width', 'height'],
  },
]
