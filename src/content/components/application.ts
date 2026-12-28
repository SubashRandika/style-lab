import type { Component } from './schema'

const question = (text: string, answer: string, open = false) =>
  `  <details class="item" name="faq"${open ? ' open' : ''}>
    <summary class="question">${text}</summary>
    <p class="answer">${answer}</p>
  </details>`

const message = (from: 'them' | 'me', text: string, time: string) =>
  `    <li class="message ${from}">
      <p class="bubble">${text}</p>
      <p class="time">${time}</p>
    </li>`

const list = (title: string, cards: [string, string, string][]) =>
  `  <section class="list">
    <h2 class="heading">${title} <span class="count">${cards.length}</span></h2>
${cards
  .map(
    ([name, tag, who]) => `    <article class="card">
      <h3 class="name">${name}</h3>
      <div class="foot">
        <span class="tag">${tag}</span>
        <span class="who">${who}</span>
      </div>
    </article>`,
  )
  .join('\n')}
  </section>`

export const application: Component[] = [
  {
    id: 'dialog',
    title: 'Dialog',
    category: 'application',
    summary: 'A question that needs an answer before anything else.',
    keywords: 'modal popup overlay confirm alert backdrop',
    start: '.dialog',
    html: `<p class="page">Repair 10414, city coat</p>
<button class="button" type="button" command="show-modal" commandfor="ask">Cancel this repair</button>
<dialog class="dialog" id="ask" aria-labelledby="ask-title" open>
  <h2 class="title" id="ask-title">Cancel this repair?</h2>
  <p class="text">The coat goes back as it is. The new lining stays with us.</p>
  <div class="actions">
    <button class="button" type="button" command="close" commandfor="ask">Keep it</button>
    <button class="button danger" type="button" command="close" commandfor="ask">Cancel the repair</button>
  </div>
</dialog>`,
    css: `.page {
  margin: 0 0 12px;
  font-size: 20px;
  font-weight: 600;
}

.dialog {
  max-width: min(420px, calc(100% - 32px));
  padding: 24px;
  background-color: #ffffff;
  color: #1c2430;
  border: 0;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgb(28 36 48 / 0.3);
}

.dialog::backdrop {
  background-color: rgb(20 28 38 / 0.55);
}

.title {
  margin: 0 0 8px;
  font-size: 21px;
  line-height: 1.25;
}

.text {
  margin: 0 0 24px;
  color: #55606f;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.button {
  padding: 10px 16px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.button:hover {
  background-color: #eef2f7;
}

.danger {
  border-color: #b3261e;
  background-color: #b3261e;
  color: #ffffff;
}

.danger:hover {
  background-color: #8f1d17;
}`,
    limit:
      'Its buttons use the command attribute, so browsers from before 2026 may not open or close it.',
  },
  {
    id: 'accordion',
    title: 'Accordion',
    category: 'application',
    summary: 'Questions that open one at a time.',
    keywords: 'faq questions collapse expand details disclosure',
    start: '.item',
    html: `<div class="faq">
${question('How long does a repair take?', 'Two weeks for a zip, up to four for a new lining. We write to you when it is done.', true)}
${question('What does it cost?', 'Nothing in the first ten years. After that you see the price before we start.')}
${question('Can I bring another brand?', 'Yes, if we have the parts. Send us a picture first.')}
</div>`,
    css: `.faq {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 560px;
}

.item {
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 12px;
}

.item[open] {
  border-color: #1f5f4a;
}

.question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  font-weight: 600;
  list-style: none;
  cursor: pointer;
}

.question::-webkit-details-marker {
  display: none;
}

.question::after {
  content: '+' / '';
  color: #1f5f4a;
  font-size: 22px;
  line-height: 1;
}

.item[open] .question::after {
  content: '−' / '';
}

.answer {
  margin: 0;
  padding: 0 18px 18px;
  color: #55606f;
}`,
  },
  {
    id: 'chat',
    title: 'Chat',
    category: 'application',
    summary: 'Messages from two sides and a field for the next one.',
    keywords: 'messages conversation messenger bubbles support',
    start: '.message',
    html: `<section class="chat" aria-label="Chat with the workshop">
  <header class="top">
    <h1 class="title">Workshop</h1>
    <p class="status">Usually answers in an hour</p>
  </header>
  <ol class="messages">
${message('me', 'The zip of my field jacket is stuck. Can you fix it?', '9:12')}
${message('them', 'Of course. Does the slider move at all?', '9:20')}
${message('me', 'Only halfway.', '9:21')}
${message('them', 'Then it needs a new slider. Send it in and you have it back next week.', '9:24')}
  </ol>
  <form class="write">
    <input class="input" aria-label="Your message" placeholder="Write a message" autocomplete="off">
    <button class="send" type="button">Send</button>
  </form>
</section>`,
    css: `.chat {
  display: flex;
  flex-direction: column;
  max-width: 420px;
  overflow: hidden;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 16px;
}

.top {
  padding: 14px 18px;
  border-bottom: 1px solid #d5dbe4;
}

.title {
  margin: 0;
  font-size: 17px;
  line-height: 1.3;
}

.status {
  margin: 0;
  color: #55606f;
  font-size: 14px;
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 18px;
  list-style: none;
}

.message {
  max-width: 78%;
}

.me {
  align-self: flex-end;
}

.them {
  align-self: flex-start;
}

.bubble {
  margin: 0;
  padding: 10px 14px;
  background-color: #eef2f7;
  border-radius: 16px;
}

.me .bubble {
  background-color: #1f5f4a;
  color: #ffffff;
}

.time {
  margin: 3px 6px 0;
  color: #55606f;
  font-size: 13px;
}

.me .time {
  text-align: end;
}

.write {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid #d5dbe4;
}

.input {
  flex-grow: 1;
  min-width: 0;
  padding: 10px 14px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 20px;
}

.input::placeholder {
  color: #667284;
}

.send {
  padding: 10px 18px;
  border: 0;
  border-radius: 20px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}`,
    limit: 'New messages do not appear. That needs JavaScript.',
  },
  {
    id: 'kanban-board',
    title: 'Kanban board',
    category: 'application',
    summary: 'Work in three lists, from waiting to done.',
    keywords: 'board tasks cards columns project trello',
    start: '.board',
    html: `<div class="board" role="region" aria-label="Repairs" tabindex="0">
${list('Waiting', [
  ['Field jacket, new zip', 'Zip', 'IM'],
  ['City coat, lining', 'Lining', 'JW'],
])}
${list('In work', [['Rain jacket, left cuff', 'Fabric', 'AO']])}
${list('Done', [
  ['Down jacket, washed', 'Care', 'LN'],
  ['Parka, two buttons', 'Small parts', 'IM'],
])}
</div>`,
    css: `.board {
  display: grid;
  grid-template-columns: repeat(3, minmax(210px, 1fr));
  align-items: start;
  gap: 14px;
  overflow-x: auto;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  background-color: #eef2f7;
  border-radius: 12px;
}

.heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 2px 4px;
  font-size: 15px;
}

.count {
  color: #55606f;
  font-weight: 400;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgb(28 36 48 / 0.18);
}

.name {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tag {
  padding: 2px 10px;
  border-radius: 10px;
  background-color: #dcece5;
  color: #17503d;
  font-size: 13px;
  font-weight: 600;
}

.who {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #1c2430;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
}`,
    limit: 'Cards cannot be moved between the lists. That needs JavaScript.',
  },
]
