import { face, greenJacket } from '../pictures'
import type { Component } from './schema'

const plan = (
  name: string,
  price: string,
  about: string,
  points: string[],
  action: string,
  best = false,
) => `  <article class="plan${best ? ' best' : ''}">
    <h2 class="name">${name}</h2>
    <p class="about">${about}</p>
    <p class="price">${price} <span class="per">a year</span></p>
    <ul class="points">
${points.map((point) => `      <li class="point">${point}</li>`).join('\n')}
    </ul>
    <button class="choose" type="button">${action}</button>
  </article>`

const quote = (text: string, name: string, role: string) => `  <figure class="quote">
    <blockquote class="words">${text}</blockquote>
    <figcaption class="person">
      <img class="face" src="${face}" alt="">
      <span class="who">${name}<span class="role">${role}</span></span>
    </figcaption>
  </figure>`

const column = (title: string, links: string[]) => `    <nav class="column" aria-label="${title}">
      <h2 class="heading">${title}</h2>
${links.map((link) => `      <a class="link" href="#">${link}</a>`).join('\n')}
    </nav>`

export const marketing: Component[] = [
  {
    id: 'hero-section',
    title: 'Hero section',
    category: 'marketing',
    summary: 'The first thing people see: a promise, a picture and what to do next.',
    keywords: 'landing page banner headline call to action cta',
    start: '.hero',
    wide: true,
    html: `<section class="hero">
  <div class="text">
    <h1 class="title">One jacket for thirty winters</h1>
    <p class="intro">Made in one workshop, repaired in the same one. When something breaks, we fix it.</p>
    <div class="actions">
      <a class="action main" href="#">Find your size</a>
      <a class="action" href="#">See a repair</a>
    </div>
  </div>
  <img class="photo" src="${greenJacket}" alt="A green field jacket">
</section>`,
    css: `.hero {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  align-items: center;
  gap: 32px;
  padding: 48px 32px;
  background-color: #e3e9e4;
}

.title {
  max-width: 440px;
  margin: 0;
  font-size: clamp(32px, 6vw, 48px);
  font-weight: 700;
  line-height: 1.08;
  text-wrap: balance;
}

.intro {
  max-width: 420px;
  margin: 16px 0 24px;
  color: #3b4657;
  font-size: 18px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.action {
  padding: 12px 20px;
  border: 1px solid #1f5f4a;
  border-radius: 8px;
  color: #1f5f4a;
  font-weight: 600;
  text-decoration: none;
}

.main {
  background-color: #1f5f4a;
  color: #ffffff;
}

.photo {
  width: 100%;
  aspect-ratio: 3 / 2;
  border-radius: 16px;
  object-fit: cover;
}`,
  },
  {
    id: 'pricing-table',
    title: 'Pricing table',
    category: 'marketing',
    summary: 'Three plans side by side, one of them recommended.',
    keywords: 'plans prices subscription comparison tiers',
    start: '.plans',
    html: `<div class="plans">
${plan('Basic', '€0', 'For one jacket.', ['Repairs at cost', 'Answers in three days'], 'Start for free')}
${plan('Family', '€48', 'For everything in the hall.', ['All repairs included', 'Answers in one day', 'A jacket while you wait'], 'Choose Family', true)}
${plan('Club', '€120', 'For teams and schools.', ['Up to 40 jackets', 'We collect them'], 'Choose Club')}
</div>`,
    css: `.plans {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  align-items: start;
  gap: 16px;
}

.plan {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 14px;
}

.best {
  border: 2px solid #1f5f4a;
  box-shadow: 0 14px 32px rgb(31 95 74 / 0.18);
}

.name {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
}

.about {
  margin: 0;
  color: #55606f;
  font-size: 15px;
}

.price {
  margin: 0;
  font-size: 34px;
  font-weight: 700;
  line-height: 1.1;
}

.per {
  color: #55606f;
  font-size: 15px;
  font-weight: 400;
}

.points {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.point {
  display: flex;
  gap: 10px;
}

.point::before {
  content: '✓' / '';
  color: #1f5f4a;
  font-weight: 700;
}

.choose {
  margin-top: 6px;
  padding: 11px;
  border: 1px solid #1f5f4a;
  border-radius: 8px;
  background-color: #ffffff;
  color: #1f5f4a;
  font-weight: 600;
  cursor: pointer;
}

.best .choose {
  background-color: #1f5f4a;
  color: #ffffff;
}`,
  },
  {
    id: 'testimonials',
    title: 'Testimonials',
    category: 'marketing',
    summary: 'What customers say, with who said it.',
    keywords: 'reviews quotes customers social proof',
    start: '.quotes',
    html: `<div class="quotes">
${quote('It came back with a new zip and a note from the person who fixed it.', 'Ines Moreau', 'Gardener')}
${quote('My father wore this jacket. Now I do, and only the lining is new.', 'Jonas Weber', 'Teacher')}
${quote('Three winters on a bicycle and it still keeps the rain out.', 'Amara Okafor', 'Nurse')}
</div>`,
    css: `.quotes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.quote {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  margin: 0;
  padding: 22px;
  background-color: #eef2f7;
  border-radius: 14px;
}

.words {
  margin: 0;
  font-size: 18px;
  line-height: 1.45;
  text-wrap: pretty;
}

.person {
  display: flex;
  align-items: center;
  gap: 12px;
}

.face {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.who {
  font-weight: 600;
  line-height: 1.35;
}

.role {
  display: block;
  color: #55606f;
  font-size: 14px;
  font-weight: 400;
}`,
  },
  {
    id: 'site-footer',
    title: 'Footer',
    category: 'marketing',
    summary: 'Links in columns and the small print below them.',
    keywords: 'footer links columns sitemap bottom',
    start: '.columns',
    wide: true,
    html: `<footer class="footer">
  <div class="columns">
    <div class="about">
      <p class="logo">Northwind</p>
      <p class="line">Jackets that are worth repairing, since 1994.</p>
    </div>
${column('Shop', ['New', 'Jackets', 'Second-hand'])}
${column('Help', ['Repairs', 'Size guide', 'Returns'])}
  </div>
  <p class="small">© 2026 Northwind. All prices include tax.</p>
</footer>`,
    css: `.footer {
  padding: 40px 32px 24px;
  background-color: #1b2b26;
  color: #ffffff;
}

.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 32px;
}

.logo {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
}

.line {
  max-width: 240px;
  margin: 0;
  color: #c3d2cb;
}

.column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.heading {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
}

.link {
  color: #c3d2cb;
  text-decoration: none;
}

.link:hover {
  color: #ffffff;
  text-decoration: underline;
}

.small {
  margin: 32px 0 0;
  padding-top: 16px;
  border-top: 1px solid #3a4f47;
  color: #c3d2cb;
  font-size: 14px;
}`,
  },
]
