import type { Component } from './schema'

export const navigation: Component[] = [
  {
    id: 'navigation-bar',
    title: 'Navigation bar',
    category: 'navigation',
    summary: 'A logo, links with a dropdown menu, and a bag at the far end.',
    keywords: 'navbar header menu dropdown topbar',
    start: '.bar',
    wide: true,
    html: `<header class="bar">
  <a class="logo" href="#">Northwind</a>
  <nav class="links" aria-label="Shop">
    <a class="link" href="#" aria-current="page">New</a>
    <details class="menu">
      <summary class="link">Jackets</summary>
      <div class="panel">
        <a class="choice" href="#">Rain jackets</a>
        <a class="choice" href="#">Down jackets</a>
        <a class="choice" href="#">Second-hand</a>
      </div>
    </details>
    <a class="link" href="#">Repairs</a>
  </nav>
  <a class="bag" href="#">Bag <span class="count">2</span></a>
</header>`,
    css: `.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
  padding: 12px 24px;
  background-color: #ffffff;
  border-bottom: 1px solid #d5dbe4;
}

.logo {
  color: #1f5f4a;
  font-size: 20px;
  font-weight: 700;
  text-decoration: none;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.link {
  display: block;
  padding: 8px 12px;
  border-radius: 6px;
  color: #1c2430;
  text-decoration: none;
  cursor: pointer;
}

.link:hover {
  background-color: #eef2f7;
}

.link[aria-current] {
  font-weight: 600;
  background-color: #e3e9e4;
}

.menu {
  position: relative;
}

.panel {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 1;
  display: grid;
  gap: 2px;
  width: 190px;
  padding: 6px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 10px;
  box-shadow: 0 12px 28px rgb(28 36 48 / 0.16);
}

.choice {
  padding: 8px 10px;
  border-radius: 6px;
  color: #1c2430;
  text-decoration: none;
}

.choice:hover {
  background-color: #eef2f7;
}

.bag {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  color: #1c2430;
  font-weight: 600;
  text-decoration: none;
}

.count {
  min-width: 24px;
  padding: 2px 7px;
  border-radius: 12px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-size: 13px;
  text-align: center;
}`,
    limit: 'The menu opens and closes, but a real one also closes when you click beside it.',
  },
  {
    id: 'sidebar',
    title: 'Sidebar',
    category: 'navigation',
    summary: 'Navigation beside the page, with a group that opens and closes.',
    keywords: 'side navigation menu drawer layout app shell',
    start: '.app',
    wide: true,
    html: `<div class="app">
  <nav class="sidebar" aria-label="Workshop">
    <p class="brand">Workshop</p>
    <a class="item" href="#" aria-current="page">Today</a>
    <a class="item" href="#">Repairs <span class="badge">12</span></a>
    <details class="group" open>
      <summary class="item">Stock</summary>
      <a class="item sub" href="#">Zips</a>
      <a class="item sub" href="#">Fabric</a>
    </details>
    <a class="item" href="#">Customers</a>
  </nav>
  <div class="page">
    <h1 class="title">Today</h1>
    <p class="text">Twelve jackets are waiting. The oldest one came in on Monday.</p>
  </div>
</div>`,
    css: `.app {
  display: grid;
  grid-template-columns: clamp(140px, 30%, 220px) 1fr;
  min-height: 340px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 16px 12px;
  background-color: #1b2b26;
}

.brand {
  margin: 0 0 12px;
  padding: 0 10px;
  color: #ffffff;
  font-size: 17px;
  font-weight: 700;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  color: #d3ded9;
  text-decoration: none;
  cursor: pointer;
}

.item:hover {
  background-color: #27403a;
}

.item[aria-current] {
  background-color: #2f5146;
  color: #ffffff;
  font-weight: 600;
}

.sub {
  padding-inline-start: 24px;
}

.badge {
  padding: 1px 8px;
  border-radius: 10px;
  background-color: #f0c4ab;
  color: #3d1a0a;
  font-size: 13px;
  font-weight: 600;
}

.page {
  padding: 24px;
}

.title {
  margin: 0 0 8px;
  font-size: 26px;
  line-height: 1.2;
}

.text {
  margin: 0;
  max-width: 480px;
  color: #55606f;
}`,
  },
  {
    id: 'breadcrumbs',
    title: 'Breadcrumbs',
    category: 'navigation',
    summary: 'The way back up, above the title of a page.',
    keywords: 'breadcrumb trail path hierarchy page header',
    start: '.trail',
    html: `<nav aria-label="Breadcrumb" class="crumbs">
  <ol class="trail">
    <li class="step"><a class="up" href="#">Shop</a></li>
    <li class="step"><a class="up" href="#">Jackets</a></li>
    <li class="step"><a class="up" href="#">Rain jackets</a></li>
    <li class="step"><span class="here" aria-current="page">Field jacket</span></li>
  </ol>
</nav>
<h1 class="title">Field jacket</h1>
<p class="text">Waxed cotton, four pockets and a zip that can be replaced.</p>`,
    css: `.crumbs {
  margin-bottom: 20px;
}

.trail {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin: 0;
  padding: 0;
  font-size: 14px;
  list-style: none;
}

.step {
  display: flex;
  gap: 8px;
}

.step + .step::before {
  content: '/';
  color: #8a95a5;
}

.up {
  color: #1f5f4a;
  text-underline-offset: 3px;
}

.here {
  color: #55606f;
}

.title {
  margin: 0 0 8px;
  font-size: 32px;
  line-height: 1.15;
}

.text {
  max-width: 520px;
  margin: 0;
  color: #55606f;
}`,
  },
  {
    id: 'tabs',
    title: 'Tabs',
    category: 'navigation',
    summary: 'Three parts of a page in the space of one.',
    keywords: 'tab panel switch segmented radio',
    start: '.tabs',
    html: `<div class="box">
  <fieldset class="tabs">
    <legend class="hidden">About this jacket</legend>
    <label class="tab"><input class="pick" type="radio" name="tab" value="fabric" checked> Fabric</label>
    <label class="tab"><input class="pick" type="radio" name="tab" value="care"> Care</label>
    <label class="tab"><input class="pick" type="radio" name="tab" value="repair"> Repair</label>
  </fieldset>
  <section class="part fabric">
    <h2 class="heading">Waxed cotton</h2>
    <p class="text">Keeps out wind and light rain, and gets softer every year.</p>
  </section>
  <section class="part care">
    <h2 class="heading">Never in the machine</h2>
    <p class="text">Brush it when it is dry. Wax it again once a year.</p>
  </section>
  <section class="part repair">
    <h2 class="heading">Free for ten years</h2>
    <p class="text">We replace zips, cuffs and linings in our own workshop.</p>
  </section>
</div>`,
    css: `.box {
  max-width: 460px;
  overflow: hidden;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 12px;
}

.tabs {
  display: flex;
  gap: 4px;
  margin: 0;
  padding: 0 12px;
  border: 0;
  border-bottom: 1px solid #d5dbe4;
}

.tab {
  position: relative;
  padding: 12px;
  border-bottom: 3px solid transparent;
  color: #55606f;
  font-weight: 600;
  cursor: pointer;
}

.tab:has(:checked) {
  border-bottom-color: #1f5f4a;
  color: #1f5f4a;
}

.tab:has(:focus-visible) {
  outline: 2px solid #1f5f4a;
  outline-offset: -4px;
}

.pick {
  position: absolute;
  opacity: 0;
}

.part {
  display: none;
  padding: 20px 24px 24px;
}

.box:has([value='fabric']:checked) .fabric,
.box:has([value='care']:checked) .care,
.box:has([value='repair']:checked) .repair {
  display: block;
}

.heading {
  margin: 0 0 6px;
  font-size: 19px;
  line-height: 1.3;
}

.text {
  margin: 0;
  color: #55606f;
}

.hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}`,
    limit:
      'These are radio buttons that look like tabs. Tabs that a screen reader announces as tabs also need JavaScript.',
  },
]
