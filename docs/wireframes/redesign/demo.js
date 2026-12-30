/* Shared by the three drafts. The browser lays out a real flex container; this only measures it. */
const VALUES = {
  'flex-start': 'All the free space goes after the last item.',
  center: 'Half goes before the first item, half after the last.',
  'flex-end': 'All the free space goes before the first item.',
  'space-between': 'Shared equally between items. The outer edges get none.',
  'space-around': 'Every item gets the same space on both sides.',
  'space-evenly': 'All spaces are equal, the outer edges included.',
}
const px = (n) => `<b class="m">${Math.round(n)}px</b>`

/** The spaces on every line of a flex container, as the browser drew them. */
function spaces(box) {
  const outer = box.getBoundingClientRect()
  const style = getComputedStyle(box)
  const start = outer.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth)
  const end = outer.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth)
  const lines = []
  for (const item of box.children) {
    const one = item.getBoundingClientRect()
    const line = lines.at(-1)
    if (line && one.left >= line.at(-1).right - 1) line.push(one)
    else lines.push([one])
  }
  return lines.map((items) => {
    const marks = [[start, items[0].left]]
    items.slice(1).forEach((item, i) => marks.push([items[i].right, item.left]))
    marks.push([items.at(-1).right, end])
    const sizes = marks.map(([a, b]) => b - a)
    return {
      marks,
      y: (Math.max(...items.map((i) => i.top)) + Math.min(...items.map((i) => i.bottom))) / 2,
      left: sizes[0],
      between: sizes.slice(1, -1),
      right: sizes.at(-1),
    }
  })
}

/** One example: a container, its controls and everything that reports on it. */
function live(root) {
  const box = root.querySelector('[data-box]')
  const layer = root.querySelector('[data-dims]')
  const all = (selector) => root.querySelectorAll(selector)
  const first = JSON.parse(box.dataset.box)
  let now = { ...first }

  for (const group of all('[data-values]')) {
    const names = group.dataset.values ? group.dataset.values.split(' ') : Object.keys(VALUES)
    group.innerHTML = names
      .map(
        (value) => `<label class="value"><input type="radio" name="${root.id}-justify" value="${value}" data-prop="justify-content">
          <span class="thumb" style="justify-content:${value}" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="name">${value}</span><span class="about">${VALUES[value]}</span></label>`,
      )
      .join('')
  }

  const measure = () => {
    const lines = spaces(box)
    const origin = layer.getBoundingClientRect()
    layer.innerHTML = lines
      .flatMap(({ marks, y }) =>
        marks
          .filter(([a, b]) => b - a > 3)
          .map(
            ([a, b]) =>
              `<span class="dim" style="left:${a - origin.left}px;top:${y - origin.top}px;width:${b - a}px">${
                b - a > 40 ? `<b>${Math.round(b - a)}</b>` : ''
              }</span>`,
          ),
      )
      .join('')
    const [line] = lines
    const gap = parseFloat(now.gap)
    const free =
      line.left + line.right + line.between.reduce((sum, one) => sum + one, 0) - gap * line.between.length
    const none = free < 0.5
    for (const out of all('[data-free]')) out.innerHTML = px(Math.max(0, free))
    for (const out of all('[data-between]')) out.innerHTML = px(line.between[0] ?? 0)
    for (const out of all('[data-about]')) out.textContent = VALUES[now['justify-content']]
    for (const out of all('[data-readout]'))
      out.innerHTML = none
        ? 'Nothing is left over, so every value of justify-content looks the same.'
        : `${px(free)} was left over after the links and gaps. ${VALUES[now['justify-content']]} You see ${px(line.left)} at the left edge, ${px(line.between[0])} between two links and ${px(line.right)} at the right edge.`
    return line
  }

  const set = (next) => {
    now = { ...now, ...next }
    box.removeAttribute('style')
    for (const [name, value] of Object.entries(now)) box.style.setProperty(name, value)
    for (const control of all('[data-prop]')) {
      const value = now[control.dataset.prop]
      if (control.type === 'radio') control.checked = control.value === value
      else control.value = control.matches('select') ? value : parseFloat(value)
    }
    for (const out of all('[data-value]')) out.textContent = now[out.dataset.value]
    return measure()
  }

  root.addEventListener('input', ({ target }) => {
    const name = target.dataset.prop
    if (name && target.value !== '')
      set({ [name]: target.matches('select, [type=radio]') ? target.value : `${target.value}px` })
  })
  root.addEventListener('change', ({ target }) => {
    if (target.matches('[data-marks]')) layer.hidden = !target.checked
  })
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('button')
    if (!button) return
    const { css, answer } = button.dataset
    if ('reset' in button.dataset) {
      now = {}
      set(first)
    }
    if (css) {
      now = {}
      set({ ...first, ...JSON.parse(css) })
    }
    if (answer) {
      now = {}
      const before = set(first).between[0]
      const after = set({ gap: '16px' }).between[0]
      const real = Math.abs(after - before) < 0.5 ? 'same' : after > before ? 'larger' : 'smaller'
      for (const one of all('[data-answer]')) one.setAttribute('aria-pressed', one === button)
      root.querySelector('[data-verdict]').innerHTML =
        `<strong>${real === answer ? 'Yes.' : 'Not quite.'}</strong> It was ${px(before)} and it is still ${px(after)}. The first and last link stay at the edges, so everything that is not a link ends up between them. A larger gap only means that less of it counts as free.`
    }
    if ('check' in button.dataset) {
      const line = measure()
      const centred = Math.abs(line.left - line.right) < 1
      const apart = line.between.every((one) => Math.abs(one - 16) < 0.5)
      root.querySelector('[data-result]').innerHTML =
        centred && apart
          ? `<strong>Solved.</strong> ${px(line.left)} on both sides and ${px(16)} between the links.`
          : `<strong>Not yet.</strong> ${centred ? 'They are in the middle' : `There is ${px(line.left)} on the left and ${px(line.right)} on the right`}, and ${px(line.between[0])} between two links.`
    }
  })

  new ResizeObserver(() => box.offsetWidth && measure()).observe(box)
  document.fonts.ready.then(() => box.offsetWidth && measure())
  addEventListener('hashchange', () => box.offsetWidth && measure())
  set(first)
}

/** What a lesson says. The words are those of the real lesson. */
const LESSON = {
  guess: `<h2>What do you expect?</h2>
    <p>The free space is shared between the links, and there is a gap of 8px. Now the gap becomes 16px. What happens to the space you see between two links?</p>
    <div class="answers"><button type="button" data-answer="larger">It gets larger</button><button type="button" data-answer="same">It stays the same</button><button type="button" data-answer="smaller">It gets smaller</button></div>
    <p data-verdict aria-live="polite" class="verdict"></p>`,
  try: `<h2>Where should the space go?</h2>
    <p>Go through the values under the page, then move the gap.</p>
    <p><span data-about></span> There are <span data-between></span> between two links now.</p>`,
  why: `<h2>Why it works this way</h2>
    <p>The browser first gives every item its size and sets aside the gaps. Whatever remains is free space, and justify-content decides how to share it out.</p>
    <p>Right now that is <span data-free></span>. Go through the values: the spaces move around, but their total stays the same.</p>`,
  watch: `<h2>Two common mistakes</h2>
    <h3>Centring vertically in a row</h3>
    <p>In a row the main axis runs sideways, so this only moves the links left and right. align-items is the property you need.</p>
    <button type="button" data-css='{"justify-content":"center","align-items":"flex-start","height":"120px"}'>Show this mistake</button>
    <h3>Using it when nothing is left over</h3>
    <p>This navigation is exactly as wide as its links and gaps, so every value looks the same.</p>
    <button type="button" data-css='{"justify-content":"center","width":"max-content"}'>Show this mistake</button>`,
  practise: `<h2>Your turn</h2>
    <p>The four links belong together in the middle of the navigation, 16px apart.</p>
    <div class="answers"><button type="button" data-check>Check my answer</button><button type="button" data-css='{"justify-content":"space-evenly","gap":"16px"}'>Set up the task</button></div>
    <p data-result aria-live="polite" class="verdict"></p>`,
}

const FLEX_LESSONS = ['Flex containers and items', 'flex-direction', 'justify-content', 'Aligning across the line', 'gap', 'Wrapping onto new lines', 'Aligning whole lines', 'flex-grow', 'flex-shrink', 'flex-basis', 'The flex shorthand', 'Items that refuse to shrink', 'Auto margins', 'order', 'flex-line-count']
const LATER = ['CSS fundamentals', 'Selectors', 'Cascade and inheritance', 'Colours', 'Units, values and functions', 'Typography and text', 'Backgrounds', 'Borders and outlines', 'Display and document flow', 'Positioning and stacking', 'Multi-column and fragmentation', 'Responsive design', 'Images and replaced elements', 'Visual effects', 'Transforms and perspective', 'Transitions and animations', 'Scrolling and overflow', 'Interaction and UI states', 'Modern CSS language features', 'Internationalization and accessibility', 'Advanced CSS engineering']

const BOX_LESSONS = ['The box and its layers', 'Width and height', 'padding', 'margin', 'Margins that collapse', 'box-sizing', 'Percentage sizes', 'Minimum and maximum sizes', 'Sizes that come from the content', 'aspect-ratio', 'Logical sizes and spacing', 'margin-trim', 'interpolate-size']
const GRID_LESSONS = ['Grid containers and items', 'Columns and rows', 'The fr unit', 'repeat() and minmax()', 'auto-fit and auto-fill', 'Columns sized by their content', 'Placing items by line', 'Named lines', 'Named areas', 'Rows and columns the browser adds', 'Automatic placement', 'Aligning items in their cells', 'Gaps, and aligning the whole grid', 'The shorthands grid and grid-template', 'subgrid']
const QUESTIONS = ['Why is my z-index: 999 still behind?', 'Why does this page scroll sideways?', 'Why does this sticky heading not stick?', 'Why does my new colour not show?', 'Why is this box wider than its width?', 'Where does the space in this row go?', 'Why is this badge in the corner of the page?', 'Why does opacity change what is in front?', 'Which grid lines does this picture use?', 'Which of these conditions applies now?']
const PAIRS = ['Flexbox or Grid', 'margin or gap', 'em or rem', 'fr or %', 'content-box or border-box', 'auto-fit or auto-fill', 'position: relative or absolute', 'position: fixed or sticky', 'object-fit: contain or cover', 'Media query or container query', 'Breakpoints or clamp()', 'transition or animation', 'Physical or logical properties', 'A product card with Flexbox or with Grid']
const isCode = (name) => /^[a-z-]+$|\(\)$/.test(name) && name !== 'margin or gap'

/** The page in the preview of the real lesson. */
const PAGE = `<nav class="site-nav" aria-label="Example" data-box='{"justify-content":"space-between","gap":"8px"}'><a>Northwind</a><a>Jackets</a><a>Repairs</a><a>Bag</a></nav>
  <div class="page-title">Field jackets, made to be repaired</div><p>Send yours back whenever a seam goes. We will fix it and post it home.</p><div data-dims class="dims" aria-hidden="true"></div>`

const theme = new URLSearchParams(location.search).get('theme')
if (theme) document.documentElement.dataset.theme = theme
for (const slot of document.querySelectorAll('[data-page]')) slot.innerHTML = PAGE
for (const slot of document.querySelectorAll('[data-lesson]')) slot.innerHTML = LESSON[slot.dataset.lesson]
for (const slot of document.querySelectorAll('[data-later]')) slot.textContent = LATER.join(', ') + '.'

/** One part of the lesson at a time. */
for (const group of document.querySelectorAll('[data-steps]')) {
  const go = (name) => {
    for (const one of group.querySelectorAll('[data-go]'))
      if (one.closest('[data-tabs]')) one.setAttribute('aria-current', one.dataset.go === name ? 'step' : 'false')
    for (const one of group.querySelectorAll('[data-step]')) one.hidden = one.dataset.step !== name
  }
  group.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-go]')
    if (button) go(button.dataset.go)
  })
  go(group.dataset.steps)
}

const show = () => {
  const name = location.hash === '#lesson' ? 'lesson' : 'home'
  for (const one of document.querySelectorAll('[data-screen]')) one.hidden = one.dataset.screen !== name
  scrollTo(0, 0)
}
addEventListener('hashchange', show)
show()
document.querySelectorAll('[data-live]').forEach(live)
