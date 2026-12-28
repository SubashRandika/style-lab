import type { Component } from './schema'

const kpi = (name: string, value: string, change: string, points: string, down = false) =>
  `  <article class="card">
    <h2 class="name">${name}</h2>
    <p class="value">${value}</p>
    <p class="change${down ? ' down' : ''}">${change}</p>
    <svg class="chart" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><polyline class="trend" points="${points}"/></svg>
  </article>`

const order = (number: string, customer: string, state: string, label: string, total: string) =>
  `      <tr class="row">
        <td class="cell">${number}</td>
        <td class="cell">${customer}</td>
        <td class="cell"><span class="state ${state}">${label}</span></td>
        <td class="cell number">${total}</td>
      </tr>`

export const saas: Component[] = [
  {
    id: 'kpi-cards',
    title: 'KPI cards',
    category: 'saas',
    summary: 'Four numbers that matter, with how they changed.',
    keywords: 'dashboard analytics metrics statistics numbers',
    start: '.cards',
    html: `<div class="cards">
${kpi('Orders', '1,284', '12% more than last week', '0,26 20,22 40,24 60,14 80,16 100,8 120,4')}
${kpi('Repairs', '96', '4% more than last week', '0,20 20,22 40,16 60,18 80,12 100,14 120,10')}
${kpi('Returns', '31', '8% fewer than last week', '0,8 20,10 40,6 60,16 80,18 100,22 120,24', true)}
${kpi('Average order', '€182', '2% more than last week', '0,18 20,16 40,18 60,14 80,14 100,12 120,12')}
</div>`,
    css: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 18px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 12px;
}

.name {
  margin: 0;
  color: #55606f;
  font-size: 14px;
  font-weight: 600;
}

.value {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
}

.change {
  margin: 0;
  color: #1f5f4a;
  font-size: 14px;
}

.down {
  color: #a3431a;
}

.chart {
  width: 100%;
  height: 36px;
  margin-top: 10px;
}

.trend {
  fill: none;
  stroke: #1f5f4a;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}`,
  },
  {
    id: 'data-table',
    title: 'Data table',
    category: 'saas',
    summary: 'Orders in rows, with their state and their total.',
    keywords: 'table rows columns list orders status badge grid',
    start: '.table',
    html: `<div class="scroller" role="region" aria-label="Orders" tabindex="0">
  <table class="table">
    <thead class="head">
      <tr>
        <th class="title" scope="col">Order</th>
        <th class="title" scope="col">Customer</th>
        <th class="title" scope="col">State</th>
        <th class="title number" scope="col">Total</th>
      </tr>
    </thead>
    <tbody class="rows">
${order('10412', 'Ines Moreau', 'sent', 'Sent', '€240')}
${order('10413', 'Jonas Weber', 'open', 'Packing', '€94')}
${order('10414', 'Amara Okafor', 'late', 'Late', '€310')}
${order('10415', 'Li Na', 'sent', 'Sent', '€58')}
    </tbody>
  </table>
</div>`,
    css: `.scroller {
  overflow-x: auto;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 12px;
}

.table {
  width: 100%;
  min-width: 480px;
  border-collapse: collapse;
}

.head {
  background-color: #eef2f7;
}

.title {
  padding: 12px 16px;
  color: #55606f;
  font-size: 14px;
  font-weight: 600;
  text-align: start;
}

.row:hover {
  background-color: #f6f8fb;
}

.cell {
  padding: 12px 16px;
  border-top: 1px solid #d5dbe4;
}

.number {
  text-align: end;
  font-variant-numeric: tabular-nums;
}

.state {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  background-color: #eef2f7;
  color: #3b4657;
  font-size: 13px;
  font-weight: 600;
}

.sent {
  background-color: #dcece5;
  color: #17503d;
}

.late {
  background-color: #f8e1d6;
  color: #8a3512;
}`,
  },
  {
    id: 'filter-panel',
    title: 'Filter panel',
    category: 'saas',
    summary: 'Several ways to make a long list shorter.',
    keywords: 'filters facets checkbox range sort refine',
    start: '.panel',
    html: `<form class="panel">
  <div class="top">
    <h2 class="title">Filters</h2>
    <button class="clear" type="reset">Clear all</button>
  </div>
  <fieldset class="group">
    <legend class="legend">Size</legend>
    <div class="sizes">
      <label class="size"><input class="pick" type="checkbox"> S</label>
      <label class="size"><input class="pick" type="checkbox" checked> M</label>
      <label class="size"><input class="pick" type="checkbox"> L</label>
      <label class="size"><input class="pick" type="checkbox"> XL</label>
    </div>
  </fieldset>
  <fieldset class="group">
    <legend class="legend">Material</legend>
    <label class="option"><input class="check" type="checkbox" checked> <span class="what">Waxed cotton</span> <span class="count">18</span></label>
    <label class="option"><input class="check" type="checkbox"> <span class="what">Wool</span> <span class="count">7</span></label>
    <label class="option"><input class="check" type="checkbox"> <span class="what">Recycled down</span> <span class="count">11</span></label>
  </fieldset>
  <div class="group">
    <label class="legend" for="most">Highest price</label>
    <input class="slider" id="most" type="range" min="50" max="500" value="320">
  </div>
</form>`,
    css: `.panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 300px;
  padding: 20px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 12px;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.title {
  margin: 0;
  font-size: 19px;
  line-height: 1.3;
}

.clear {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background-color: transparent;
  color: #1f5f4a;
  font-weight: 600;
  cursor: pointer;
}

.clear:hover {
  background-color: #e3e9e4;
}

.group {
  display: grid;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.legend {
  margin-bottom: 8px;
  padding: 0;
  font-weight: 600;
}

.sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.size {
  position: relative;
  min-width: 44px;
  padding: 7px 12px;
  border: 1px solid #7d899a;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
}

.size:has(:checked) {
  border-color: #1f5f4a;
  background-color: #1f5f4a;
  color: #ffffff;
}

.size:has(:focus-visible) {
  outline: 2px solid #1f5f4a;
  outline-offset: 2px;
}

.pick {
  position: absolute;
  opacity: 0;
}

.option {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.check {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: #1f5f4a;
}

.what {
  flex-grow: 1;
}

.count {
  color: #55606f;
  font-size: 14px;
}

.slider {
  width: 100%;
  margin: 0;
  accent-color: #1f5f4a;
}`,
  },
  {
    id: 'settings-page',
    title: 'Settings page',
    category: 'saas',
    summary: 'Rows with a name, an explanation and a control.',
    keywords: 'preferences options switch toggle account form',
    start: '.row',
    html: `<div class="settings">
  <h1 class="title">Notifications</h1>
  <div class="row">
    <div class="text">
      <h2 class="name" id="orders">Order updates</h2>
      <p class="about">When a parcel leaves and when it arrives.</p>
    </div>
    <input class="switch" type="checkbox" role="switch" aria-labelledby="orders" checked>
  </div>
  <div class="row">
    <div class="text">
      <h2 class="name" id="news">Newsletter</h2>
      <p class="about">New jackets and repair days, once a month.</p>
    </div>
    <input class="switch" type="checkbox" role="switch" aria-labelledby="news">
  </div>
  <div class="row">
    <div class="text">
      <h2 class="name" id="when">Quiet hours</h2>
      <p class="about">We send nothing during this time.</p>
    </div>
    <select class="list" aria-labelledby="when">
      <option>Never</option>
      <option selected>22:00 to 7:00</option>
      <option>At weekends</option>
    </select>
  </div>
</div>`,
    css: `.settings {
  max-width: 600px;
}

.title {
  margin: 0 0 16px;
  font-size: 24px;
  line-height: 1.2;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  padding: 18px 0;
  border-top: 1px solid #d5dbe4;
}

.text {
  flex: 1 1 200px;
}

.name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.about {
  margin: 0;
  color: #55606f;
  font-size: 15px;
}

.switch {
  position: relative;
  width: 46px;
  height: 26px;
  margin: 0;
  border-radius: 13px;
  background-color: #6b7789;
  appearance: none;
  cursor: pointer;
  transition: background-color 150ms;
}

.switch::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #ffffff;
  transition: translate 150ms;
}

.switch:checked {
  background-color: #1f5f4a;
}

.switch:checked::before {
  translate: 20px;
}

.list {
  padding: 8px 10px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 8px;
}`,
  },
]
