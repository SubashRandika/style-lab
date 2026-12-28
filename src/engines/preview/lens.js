// @ts-check
// The second script for the preview frame: the X-Ray views that a page only needs when one is open.
// The app hands it over as text (client.ts), and the policy of the frame allows exactly this file.
// bridge.js calls it once with its own helpers, and then one of these functions for each measurement.
//
// Two kinds of facts leave this file. A place, a size, a value or what lies in front is measured.
// Which element is responsible, and why, no browser says. That follows from the rules of CSS, and is
// compared with a measurement wherever there is one. Dashed lines are for the second kind.

/** @typedef {{x: number, y: number, width: number, height: number}} Box */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
var stylelabLens = (/** @type {any} */ tools) => {
  const { rectOf, pathOf, measure, containerOf, isFlex, isGrid, whileForced, axesOf, round } = tools
  const { hasBox, at, label, widthOf, part, escape, styles, LINE, CONTENT, FREE, AXIS } = tools
  /** How many things are numbered on the page. More would hide it. */
  const MOST = 9
  const MAX_ELEMENTS = 200
  const root = document.documentElement

  const styleOf = (/** @type {Element} */ element) => getComputedStyle(element)
  const everything = () =>
    [...document.body.querySelectorAll('*')]
      .filter((one) => one.localName !== 'style')
      .slice(0, MAX_ELEMENTS)
  /** Long enough to read, and short enough for the message. */
  const brief = (/** @type {string} */ text, most = 300) => text.slice(0, most)
  const isOutside = (/** @type {Element} */ element) =>
    /^(absolute|fixed)$/.test(styleOf(element).position)
  const inTopLayer = (/** @type {Element} */ element) =>
    element.matches(':modal, :popover-open, :fullscreen')
  const outline = (/** @type {Box} */ box, /** @type {string} */ border) =>
    `<div style="${at(box)}border:${border}"></div>`
  /** A label that stays inside the window, near the corner of a box. */
  const tag = (
    /** @type {Box} */ box,
    /** @type {string} */ color,
    /** @type {string} */ text,
    end = false,
  ) => {
    const half = widthOf(text) / 2
    const x = end ? box.x + box.width - half : box.x + half
    const within = Math.min(Math.max(x, half), innerWidth - half)
    const y = Math.min(Math.max(end ? box.y + box.height : box.y, 8), innerHeight - 8)
    return label(within, y, color, escape(text))
  }
  const numberTag = (/** @type {Box} */ box, /** @type {number} */ number) =>
    label(
      Math.max(box.x - 5, 9),
      Math.max(box.y - 5, 9),
      '#fff',
      `${number}`,
      `background:${LINE};padding:1px 5px;font-size:12px;font-weight:700;`,
    )

  // ---- What an element does to the elements inside it

  /** Not for text-level boxes: they cannot be transformed. */
  const isTransformable = (/** @type {Element} */ element, /** @type {string} */ display) =>
    display !== 'inline' ||
    /^(img|video|canvas|svg|input|textarea|select|button)$/.test(element.localName)

  /** @type {Map<string, {context: boolean, block: boolean}>} */
  const asked = new Map()
  /**
   * Browsers do not agree about these declarations, so the one in use is asked: a box gets the
   * declaration, and something inside it goes behind everything and to the corner. If it is still
   * in front of what is around the box, the box is a stacking context. If it is at the corner of the
   * box, the box is what it is positioned against.
   */
  const ask = (/** @type {string} */ declaration) => {
    const known = asked.get(declaration)
    if (known) return known
    const make = (/** @type {Element} */ parent, /** @type {string} */ css) => {
      const div = document.createElement('div')
      div.style.cssText = `all:initial;display:block;${css};`.replace(/;/g, '!important;')
      return parent.appendChild(div)
    }
    const page = make(root, 'position:fixed;inset:0;z-index:2147483647')
    const around = make(page, 'margin:9px;width:9px;height:9px')
    const box = make(around, `width:9px;height:9px;${declaration}`)
    const inside = make(box, 'position:absolute;left:0;top:0;width:30px;height:30px;z-index:-1')
    const order = document.elementsFromPoint(13, 13)
    const answer = {
      context: order.indexOf(inside) < order.indexOf(around),
      block: rectOf(inside).x > 5,
    }
    page.remove()
    // Behind an open dialog nothing can be hit, so there is no answer now.
    if (order.includes(inside) && order.includes(around)) asked.set(declaration, answer)
    return answer
  }

  /** Every effect that makes an element the frame of reference for what is inside it. */
  const effectsOf = (/** @type {Element} */ element) => {
    const style = styleOf(element)
    const isOn = (/** @type {string} */ name, off = 'none') => {
      const value = style.getPropertyValue(name)
      return value && value !== off ? [`${name}: ${brief(value, 60)}`] : []
    }
    /** @type {string[]} */
    const block = []
    /** @type {string[]} */
    const context = []
    const isBox = isTransformable(element, style.display)
    if (isBox)
      for (const name of [
        'transform',
        'translate',
        'rotate',
        'scale',
        'perspective',
        'offset-path',
      ])
        block.push(...isOn(name))
    // On the root element a filter applies to the whole canvas and holds nothing.
    if (element !== root)
      for (const name of ['filter', 'backdrop-filter']) block.push(...isOn(name))
    context.push(...block)
    for (const [name, off] of [
      ['clip-path', 'none'],
      ['mask-image', 'none'],
      ['mix-blend-mode', 'normal'],
      ['isolation', 'auto'],
    ])
      context.push(...isOn(name, off))
    if (Number(style.opacity) < 1) context.push(`opacity: ${style.opacity}`)
    for (const [name, off] of [
      ['contain', 'none'],
      ['content-visibility', 'visible'],
      ['container-type', 'normal'],
      ['will-change', 'auto'],
      ['transform-style', 'flat'],
      ['view-transition-name', 'none'],
    ])
      for (const declaration of isOn(name, off)) {
        // Text-level boxes ignore most of these.
        const answer = ask(isBox ? declaration : `display:inline;${declaration}`)
        if (answer.context) context.push(declaration)
        if (answer.block) block.push(declaration)
      }
    // While one of these moves, and as long as it holds its last value, it counts as set.
    const moving = new Set(
      element
        .getAnimations()
        .flatMap((run) =>
          run.effect instanceof KeyframeEffect
            ? run.effect.getKeyframes().flatMap((frame) => Object.keys(frame))
            : [],
        ),
    )
    for (const name of ['opacity', 'transform', 'translate', 'rotate', 'scale', 'filter'])
      if (moving.has(name) && !context.some((one) => one.startsWith(`${name}:`))) {
        context.push(`animation of ${name}`)
        if (name !== 'opacity') block.push(`animation of ${name}`)
      }
    return { block, context }
  }

  /**
   * What an absolute or fixed element is positioned against. Without an element it is the window,
   * or the first screen of the page.
   */
  const ownerOf = (/** @type {Element} */ element) => {
    const isFixed = styleOf(element).position === 'fixed'
    const nobody = { element: null, why: '', to: isFixed ? 'window' : 'page' }
    if (inTopLayer(element)) return nobody
    for (let up = element.parentElement; up; up = up.parentElement) {
      const { position, display } = styleOf(up)
      if (display === 'contents') continue
      if (!isFixed && position !== 'static')
        return { element: up, why: `position: ${position}`, to: 'element' }
      const [why] = effectsOf(up).block
      if (why) return { element: up, why, to: 'element' }
    }
    return nobody
  }

  /** Inside the borders and the scrollbars. */
  const paddingBoxOf = (/** @type {Element} */ element) => {
    const { content, padding } = measure(element)
    return {
      x: round(content.x - padding[3]),
      y: round(content.y - padding[0]),
      width: round(content.width + padding[1] + padding[3]),
      height: round(content.height + padding[0] + padding[2]),
    }
  }
  const windowBox = () => ({ x: 0, y: 0, width: root.clientWidth, height: root.clientHeight })
  /** The block around an element in the normal flow. */
  const parentBlockOf = (/** @type {Element} */ element) => {
    let up = element.parentElement
    while (up && /^(inline|contents)$/.test(styleOf(up).display)) up = up.parentElement
    return up ?? root
  }
  const scrolls = (/** @type {string} */ overflow) => !/^(visible|clip)$/.test(overflow)
  /** The overflow of the page itself belongs to the window. */
  const isPage = (/** @type {Element} */ element) =>
    element === root || (element === document.body && styleOf(root).overflowX === 'visible')

  // ---- Position

  const position = (/** @type {Element} */ element) => {
    const style = styleOf(element)
    const kind = style.position
    const outside = isOutside(element)
    const rect = rectOf(element)
    const margin = SIDES.map((side) => parseFloat(style.getPropertyValue(`margin-${side}`)) || 0)
    const isPlain = measure(element).undrawable === null
    /** @type {Box | null} */
    let block = null
    let owner = { path: /** @type {string | null} */ (null), why: '', to: 'flow', agrees: true }
    if (outside) {
      // Pushed into one corner and then into the other, it shows the box that holds it.
      const free = [
        ['margin', '0'],
        ['min-width', '0'],
        ['min-height', '0'],
        ['align-self', 'start'],
        ['justify-self', 'start'],
        ['position-area', 'none'],
        ...['transform', 'translate', 'rotate', 'scale', 'offset-path'].map((one) => [one, 'none']),
      ]
      const corner = (/** @type {string[]} */ near, /** @type {string[]} */ far) => [
        ...free,
        ...near.map((side) => [side, '0']),
        ...far.map((side) => [side, 'auto']),
      ]
      const [first, last] =
        whileForced(
          [element],
          [
            corner(['left', 'top'], ['right', 'bottom']),
            corner(['right', 'bottom'], ['left', 'top']),
          ],
          () => rectOf(element),
        ) ?? []
      if (first)
        block = {
          x: first.x,
          y: first.y,
          width: round(last.x + last.width - first.x),
          height: round(last.y + last.height - first.y),
        }
      const found = ownerOf(element)
      const expected = found.element
        ? paddingBoxOf(found.element)
        : found.to === 'window'
          ? windowBox()
          : { ...windowBox(), x: -scrollX, y: -scrollY }
      if (found.element && !isPage(found.element)) {
        expected.x -= found.element.scrollLeft
        expected.y -= found.element.scrollTop
      }
      const near = /** @type {const} */ (['x', 'y', 'width', 'height']).every(
        (one) => !block || Math.abs(block[one] - expected[one]) < 1.5,
      )
      // In a grid it can be one area, which is somewhere inside.
      const inGrid =
        found.element && isGrid(found.element) && element.parentElement === found.element
      owner = {
        path: found.element ? pathOf(found.element) : null,
        why: found.why,
        to: found.to,
        agrees: Boolean(block) && (near || Boolean(inGrid)),
      }
    } else {
      const parent = parentBlockOf(element)
      owner.path = pathOf(parent)
      // The area of a grid item is not reported. The Grid view shows it.
      const container = containerOf(element)
      if (!container || isFlex(container)) block = measure(parent).content
    }
    const [home] =
      (kind !== 'static' &&
        whileForced([element], [[['position', 'static']]], () => rectOf(element))) ||
      []
    const offsets =
      outside && block && isPlain
        ? [
            rect.y - margin[0] - block.y,
            block.x + block.width - (rect.x + rect.width + margin[1]),
            block.y + block.height - (rect.y + rect.height + margin[2]),
            rect.x - margin[3] - block.x,
          ].map(round)
        : null

    /** @type {object | null} */
    let sticky = null
    if (kind === 'sticky' && block) {
      let up = element.parentElement
      while (up && !isPage(up) && !scrolls(styleOf(up).overflowY)) up = up.parentElement
      const scroller = up && !isPage(up) ? up : root
      sticky = {
        to: scroller === root ? null : pathOf(scroller),
        sides: SIDES.filter((side) => style.getPropertyValue(side) !== 'auto'),
        scrolls:
          scroller.scrollHeight > scroller.clientHeight ||
          scroller.scrollWidth > scroller.clientWidth,
        // How far it could move before it reaches the end of the block around it.
        travel: {
          x: Math.max(0, round(block.width - rect.width - margin[1] - margin[3])),
          y: Math.max(0, round(block.height - rect.height - margin[0] - margin[2])),
        },
      }
    }
    const float = style.cssFloat
    const data = {
      kind,
      float: !outside && float !== 'none',
      rect,
      block,
      owner,
      home: home ?? null,
      offsets,
      sticky,
      others: everything()
        .filter((one) => one !== element && isOutside(one) && hasBox(one))
        .slice(0, MOST)
        .map((one) => ({ path: pathOf(one), kind: styleOf(one).position })),
    }

    const lines = !offsets
      ? ''
      : offsets
          .map((size, side) => {
            if (!block || Math.abs(size) < 1) return ''
            const level = side % 2 === 1
            const middle = level ? rect.y + rect.height / 2 : rect.x + rect.width / 2
            const edges = [
              [block.y, rect.y - margin[0]],
              [rect.x + rect.width + margin[1], block.x + block.width],
              [rect.y + rect.height + margin[2], block.y + block.height],
              [block.x, rect.x - margin[3]],
            ][side]
            const [from, to] = [Math.min(...edges), Math.max(...edges)]
            const line = level
              ? { x: from, y: middle - 0.75, width: to - from, height: 1.5 }
              : { x: middle - 0.75, y: from, width: 1.5, height: to - from }
            const text = `${Math.round(size * 10) / 10}`
            const centre = (from + to) / 2
            const fits = to - from > (level ? widthOf(text) : 13)
            return `<div style="${at(line)}background:${CONTENT}"></div>${fits ? label(level ? centre : middle, level ? middle : centre, CONTENT, text) : ''}`
          })
          .join('')
    const moved = home && (Math.abs(home.x - rect.x) >= 0.5 || Math.abs(home.y - rect.y) >= 0.5)
    const html =
      outline(rect, `1.5px solid ${CONTENT}`) +
      (block
        ? part(
            'block',
            outline(block, `2px solid ${LINE}`) + tag(block, LINE, blockName(owner.to), true),
          )
        : '') +
      (moved
        ? part(
            'place',
            `<div style="${at(home)}border:1.5px dotted ${AXIS};background:${FREE[2]}"></div>${tag(home, AXIS, outside ? 'without position' : 'its own place')}`,
          )
        : '') +
      part('offsets', lines)
    return { data, html }
  }
  const SIDES = ['top', 'right', 'bottom', 'left']
  const blockName = (/** @type {string} */ to) =>
    to === 'window' ? 'the window' : to === 'page' ? 'first screen of the page' : 'containing block'

  // ---- Stacking

  /** Why an element is a stacking context. Empty when it is not one. */
  const whyContext = (/** @type {Element} */ element) => {
    const { position: kind, zIndex, display } = styleOf(element)
    if (display === 'contents') return []
    const why = []
    if (inTopLayer(element)) why.push('top layer')
    if (kind === 'fixed' || kind === 'sticky') why.push(`position: ${kind}`)
    else if (zIndex !== 'auto') {
      const container = containerOf(element)
      if (kind !== 'static') why.push(`position: ${kind} with z-index: ${zIndex}`)
      else if (container)
        why.push(`${isGrid(container) ? 'grid' : 'flex'} item with z-index: ${zIndex}`)
    }
    return [...why, ...effectsOf(element).context]
  }

  /** Where an element comes in the page. Items of a flex or grid container can change that with order. */
  const placeOf = (/** @type {Element} */ element) => {
    /** @type {number[][]} */
    const place = []
    for (let one = element; one.parentElement; one = one.parentElement) {
      const parent = one.parentElement
      const order = isFlex(parent) || isGrid(parent) ? Number(styleOf(one).order) || 0 : 0
      place.unshift([order, [...parent.children].indexOf(one)])
    }
    return place
  }
  const isBefore = (/** @type {number[][]} */ a, /** @type {number[][]} */ b) => {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const difference = a[i][0] - b[i][0] || a[i][1] - b[i][1]
      if (difference) return difference
    }
    return a.length - b.length
  }

  /**
   * @typedef {{element: Element, inside: Node | null, why: string[], z: number | null,
   *   top: boolean, place: number[][]}} Node
   */
  /** Everything that is not painted together with the text and the plain boxes around it. */
  const nodesOf = () => {
    /** @type {Node} */
    const page = {
      element: root,
      inside: null,
      why: ['root element'],
      z: null,
      top: false,
      place: [],
    }
    /** @type {Map<Element, Node>} */
    const nodes = new Map([[root, page]])
    for (const element of [document.body, ...everything()]) {
      if (!hasBox(element)) continue
      const why = whyContext(element)
      const { position: kind, zIndex } = styleOf(element)
      if (why.length === 0 && kind === 'static') continue
      const counts = zIndex !== 'auto' && (kind !== 'static' || containerOf(element))
      const top = why[0] === 'top layer'
      let up = element.parentElement
      while (up && !nodes.get(up)?.why.length) up = up.parentElement
      nodes.set(element, {
        element,
        inside: top || !up ? page : (nodes.get(up) ?? page),
        why,
        z: counts ? Number(zIndex) : null,
        top,
        place: placeOf(element),
      })
    }
    return nodes
  }
  const level = (/** @type {Node | undefined} */ node) =>
    // Plain content comes after everything with a negative z-index and before the rest.
    !node ? -0.5 : node.top ? Infinity : (node.z ?? 0)
  const fromBackToFront = (/** @type {Node} */ a, /** @type {Node} */ b) =>
    level(a) === level(b) ? isBefore(a.place, b.place) : level(a) - level(b)

  /** What the browser really paints at one point, from front to back. */
  const paintedAt = (/** @type {number} */ x, /** @type {number} */ y) =>
    document.elementsFromPoint(x, y).filter((one) => document.body.contains(one))

  /** Something that lies over the element, or else under it, and is no part of it. */
  const rivalOf = (/** @type {Element} */ element) => {
    const rect = rectOf(element)
    const right = Math.min(rect.x + rect.width, innerWidth)
    const bottom = Math.min(rect.y + rect.height, innerHeight)
    const [left, top] = [Math.max(rect.x, 0), Math.max(rect.y, 0)]
    if (right - left < 1 || bottom - top < 1) return null
    // Something that ignores the pointer would not be found.
    const sheet = styles.base.sheet
    sheet.insertRule('*:not(#a#b#c){pointer-events:auto!important}')
    /** @type {{element: Element, front: boolean} | null} */
    let behind = null
    let front = null
    search: for (const down of [0.5, 0.1, 0.3, 0.7, 0.9])
      for (const across of [0.5, 0.1, 0.3, 0.7, 0.9]) {
        const stack = paintedAt(left + (right - left) * across, top + (bottom - top) * down)
        const own = stack.indexOf(element)
        if (own < 0) continue
        const isOther = (/** @type {Element} */ one) =>
          !element.contains(one) && !one.contains(element)
        /** The largest thing on one side that has it inside: a menu and not a word in it. */
        const whole = (/** @type {Element} */ one, /** @type {Element[]} */ side) =>
          side.findLast((other) => isOther(other) && other.contains(one)) ?? one
        const sides = [stack.slice(0, own), stack.slice(own)]
        const [over, under] = sides.map((side) => side.find(isOther))
        if (over) {
          front = { element: whole(over, sides[0]), front: true }
          break search
        }
        if (under) behind ??= { element: whole(under, sides[1]), front: false }
      }
    sheet.deleteRule(0)
    return front ?? behind
  }

  const stacking = (/** @type {Element} */ selected) => {
    const nodes = nodesOf()
    /** @type {Node[]} */
    const list = []
    const add = (/** @type {Node} */ node) => {
      list.push(node)
      for (const one of [...nodes.values()]
        .filter((other) => other.inside === node)
        .sort(fromBackToFront))
        add(one)
    }
    add(/** @type {Node} */ (nodes.get(root)))
    /** The element, or what it is painted with, and every context around that. From the outside in. */
    const chainOf = (/** @type {Element} */ element) => {
      let up = /** @type {Element} */ (element)
      while (!nodes.has(up)) up = /** @type {Element} */ (up.parentElement)
      const chain = []
      for (let node = nodes.get(up) ?? null; node; node = node.inside) chain.unshift(node)
      return chain
    }
    const mine = chainOf(selected)
    const found = rivalOf(selected)
    /** @type {object | null} */
    let rival = null
    if (found) {
      const theirs = chainOf(found.element)
      let shared = 0
      while (mine[shared] && mine[shared] === theirs[shared]) shared++
      const [a, b] = [mine[shared], theirs[shared]]
      const order = !a && !b ? 0 : level(b) - level(a) || (a && b ? isBefore(b.place, a.place) : 0)
      rival = {
        path: pathOf(found.element),
        front: found.front,
        common: list.indexOf(mine[shared - 1]),
        mine: a ? list.indexOf(a) : null,
        theirs: b ? list.indexOf(b) : null,
        // Null when the rules above say nothing, as for two plain boxes.
        agrees: order === 0 ? null : order > 0 === found.front,
      }
    }
    const data = {
      nodes: list.map(({ element, inside, why, z, top }) => ({
        path: element === root ? null : pathOf(element),
        inside: inside ? list.indexOf(inside) : null,
        why,
        z,
        top,
        rect: rectOf(element),
      })),
      own: list.indexOf(mine[mine.length - 1]),
      rival,
    }
    const last = mine[mine.length - 1]
    const near = list.filter(
      (node) =>
        node.element !== root &&
        (mine.includes(node) || node.inside === last.inside || node.inside === last),
    )
    const html =
      outline(rectOf(selected), `1.5px solid ${AXIS}`) +
      part(
        'contexts',
        near
          .slice(0, MOST)
          .map(({ element, why }) => {
            const rect = rectOf(element)
            const index = list.findIndex((one) => one.element === element)
            return (
              outline(rect, `${why.length ? '2px dashed' : '1.5px dotted'} ${LINE}`) +
              numberTag(rect, index + 1)
            )
          })
          .join(''),
      ) +
      (found
        ? part(
            'rival',
            outline(rectOf(found.element), `2px solid ${CONTENT}`) +
              tag(
                rectOf(found.element),
                CONTENT,
                found.front ? 'in front of it' : 'behind it',
                true,
              ),
          )
        : '')
    return { data, html }
  }

  // ---- Overflow

  /** The element whose edges matter next: the one around it, or the one it is positioned against. */
  const aroundOf = (/** @type {Element} */ element) =>
    isOutside(element) ? ownerOf(element).element : element.parentElement
  const cuts = (/** @type {Element} */ element) => {
    const { overflowX, overflowY, contain, display } = styleOf(element)
    if (isPage(element) || display === 'inline') return [false, false]
    const all = /paint|strict|content/.test(contain)
    return [all || overflowX !== 'visible', all || overflowY !== 'visible']
  }
  /** How far a box is outside of another one, on each side. */
  const beyond = (/** @type {Box} */ box, /** @type {Box} */ edge) =>
    [
      edge.y - box.y,
      box.x + box.width - (edge.x + edge.width),
      box.y + box.height - (edge.y + edge.height),
      edge.x - box.x,
    ].map((size) => (size > 0.5 ? round(size) : 0))

  const overflow = (/** @type {Element} */ element) => {
    const style = styleOf(element)
    const rect = rectOf(element)
    const isInline = style.display === 'inline'
    const box = isInline ? rect : paddingBoxOf(element)
    const [cutsX, cutsY] = cuts(element)
    const most = {
      x: Math.max(0, element.scrollWidth - element.clientWidth),
      y: Math.max(0, element.scrollHeight - element.clientHeight),
    }
    const back = style.direction === 'rtl' || style.writingMode === 'vertical-rl'
    const left = back ? element.scrollLeft + most.x : element.scrollLeft
    const room = [element.scrollTop, most.x - left, most.y - element.scrollTop, left].map(
      (size, side) =>
        isInline || !/auto|scroll/.test(side % 2 ? style.overflowX : style.overflowY)
          ? 0
          : Math.max(0, round(size)),
    )

    /** Whether nothing between the two already cuts it off. */
    const reaches = (/** @type {Element} */ one) => {
      let up = aroundOf(one)
      while (up && up !== element) {
        if (cuts(up).some(Boolean)) return false
        up = aroundOf(up)
      }
      return up === element
    }
    /** @type {Map<Element, number[]>} */
    const out = new Map()
    if (!isInline)
      for (const one of element.querySelectorAll('*')) {
        if (!hasBox(one) || one.localName === 'style' || !reaches(one)) continue
        const by = beyond(rectOf(one), box)
        const parent = one.parentElement && out.get(one.parentElement)
        // One inside another that sticks out as far is not the reason.
        if (by.some((size, side) => size > (parent?.[side] ?? 0) + 0.5)) out.set(one, by)
      }

    /** The first element around it that cuts something off. */
    let cut = null
    for (let up = aroundOf(element); up && !cut; up = aroundOf(up)) {
      const [x, y] = cuts(up)
      if (!x && !y) continue
      const by = beyond(rect, paddingBoxOf(up)).map((size, side) => ((side % 2 ? x : y) ? size : 0))
      const { overflowX, overflowY } = styleOf(up)
      if (by.some(Boolean))
        cut = {
          path: pathOf(up),
          by,
          // Whether someone can scroll to the rest.
          scrolls: by.every(
            (size, side) => !size || /auto|scroll/.test(side % 2 ? overflowX : overflowY),
          ),
        }
    }
    const found = [...out]
    const data = {
      x: style.overflowX,
      y: style.overflowY,
      cuts: [cutsX, cutsY],
      rect,
      box,
      size: { width: element.scrollWidth, height: element.scrollHeight },
      room,
      out: found.slice(0, MOST).map(([one, by]) => ({ path: pathOf(one), by })),
      more: Math.max(0, found.length - MOST),
      cut,
      // Text has no box of its own that could be listed.
      text:
        found.length === 0 &&
        (most.x > 0 || most.y > 0) &&
        [...element.childNodes].some((one) => one.nodeType === 3 && one.nodeValue?.trim()),
      page: {
        x: Math.max(0, root.scrollWidth - root.clientWidth),
        y: Math.max(0, root.scrollHeight - root.clientHeight),
      },
    }

    const hatch = `repeating-linear-gradient(45deg,${LINE}66 0 1px,transparent 1px 6px)`
    const html =
      part('edge', outline(box, `2px solid ${CONTENT}`)) +
      part(
        'out',
        found
          .slice(0, MOST)
          .map(([one], index) => {
            const whole = rectOf(one)
            const inside = [
              Math.max(box.y - whole.y, 0),
              Math.max(whole.x + whole.width - box.x - box.width, 0),
              Math.max(whole.y + whole.height - box.y - box.height, 0),
              Math.max(box.x - whole.x, 0),
            ]
            const hole = `M0 0H${whole.width}V${whole.height}H0ZM${inside[3]} ${inside[0]}H${whole.width - inside[1]}V${whole.height - inside[2]}H${inside[3]}Z`
            return `<div style="${at(whole)}background:${hatch};clip-path:path(evenodd,'${hole}')"></div>${outline(whole, `1.5px solid ${LINE}`)}${numberTag(whole, index + 1)}`
          })
          .join(''),
      ) +
      part(
        'scroll',
        room
          .map((size, side) => {
            if (!size) return ''
            const text = `${['↑', '→', '↓', '←'][side]} ${Math.round(size)}`
            const half = widthOf(text) / 2 + 2
            const x = [
              box.x + box.width / 2,
              box.x + box.width - half,
              box.x + box.width / 2,
              box.x + half,
            ][side]
            const y = [
              box.y + 9,
              box.y + box.height / 2,
              box.y + box.height - 9,
              box.y + box.height / 2,
            ][side]
            return label(x, y, CONTENT, text)
          })
          .join(''),
      )
    return { data, html }
  }

  // ---- Rules

  /** The parts of a selector list. A comma inside brackets or quotes does not divide it. */
  const partsOf = (/** @type {string} */ list) => {
    const parts = ['']
    let depth = 0
    let quote = ''
    for (let i = 0; i < list.length; i++) {
      const one = list[i]
      if (one === '\\') {
        parts[parts.length - 1] += one + (list[++i] ?? '')
        continue
      }
      if (quote) quote = one === quote ? '' : quote
      else if (one === '"' || one === "'") quote = one
      else if (one === '(' || one === '[') depth++
      else if (one === ')' || one === ']') depth--
      if (one === ',' && !depth && !quote) parts.push('')
      else parts[parts.length - 1] += one
    }
    return parts.map((one) => one.trim())
  }
  /** A nested selector as it would be written without nesting. */
  const unnested = (/** @type {string} */ text, /** @type {string} */ parent) =>
    partsOf(text)
      .map((one) =>
        /&/.test(one.replace(/"[^"]*"|'[^']*'/g, ''))
          ? one.replaceAll('&', parent)
          : `${parent} ${one}`,
      )
      .join(', ')
  const matches = (/** @type {Element} */ element, /** @type {string} */ selector) => {
    try {
      return element.matches(selector)
    } catch {
      return false
    }
  }
  /** Only the browser can say whether a container query is true, so a harmless style asks it. */
  const fits = (/** @type {CSSContainerRule} */ rule, /** @type {Element} */ element) => {
    // Inside another rule this still matches every element.
    rule.insertRule(':is(*,&){--stylelab:1!important}')
    const value = styleOf(element).getPropertyValue('--stylelab')
    rule.deleteRule(0)
    return value !== ''
  }
  const conditionOf = (/** @type {CSSRule} */ rule) => rule.cssText.split('{')[0].trim()

  /**
   * @typedef {{layer: string[], within: string[], parent: string, scope: string, near: number | null,
   *   live: boolean}} Place
   * @typedef {{selector: string, parts: string[]}} Match
   * @typedef {Pick<Place, 'layer' | 'within' | 'near'> & Match & {style: CSSStyleDeclaration, own: boolean}} Found
   */
  /** Every declaration block that applies to an element, in the order of the code, and all layers. */
  const rulesOf = (/** @type {Element} */ element) => {
    /** @type {Found[]} */
    const found = []
    /** @type {string[][]} */
    const layers = []
    const register = (/** @type {string[]} */ path) => {
      for (let end = 1; end <= path.length; end++) {
        const name = path.slice(0, end)
        if (!layers.some((one) => String(one) === String(name))) layers.push(name)
      }
    }
    const visit = (
      /** @type {Iterable<any>} */ rules,
      /** @type {Place} */ place,
      /** @type {boolean} */ own,
      /** @type {Match} */ holder,
    ) => {
      const take = (/** @type {CSSStyleDeclaration} */ style, /** @type {Match} */ match) => {
        if (place.live && match.parts.length) found.push({ ...place, ...match, style, own })
      }
      for (const rule of rules) {
        const type = rule.constructor.name
        const deeper = (/** @type {Partial<Place>} */ change, match = holder) =>
          visit(rule.cssRules, { ...place, ...change }, own, match)
        const within = [...place.within, conditionOf(rule)]
        if (type === 'CSSStyleRule') {
          const { selectorText: selector } = rule
          const whole = place.parent
            ? unnested(selector, place.parent)
            : selector.replaceAll('&', ':where(:scope)')
          const match = {
            selector,
            parts: partsOf(whole).filter((one) =>
              matches(element, one.replaceAll(':scope', place.scope)),
            ),
          }
          take(rule.style, match)
          deeper({ parent: `:is(${whole})` }, match)
        } else if (type === 'CSSNestedDeclarations') take(rule.style, holder)
        else if (type === 'CSSLayerStatementRule')
          for (const name of rule.nameList) register([...place.layer, ...name.split('.')])
        else if (type === 'CSSLayerBlockRule') {
          const name = rule.name ? rule.name.split('.') : [`(no name, ${layers.length + 1})`]
          const layer = [...place.layer, ...name]
          register(layer)
          deeper({ layer })
        } else if (type === 'CSSMediaRule') {
          if (matchMedia(rule.media.mediaText).matches) deeper({ within })
        } else if (type === 'CSSSupportsRule') {
          if (CSS.supports(rule.conditionText)) deeper({ within })
          // These two do not change which layers there are.
        } else if (type === 'CSSContainerRule')
          deeper({ within, live: place.live && fits(rule, element) })
        else if (type === 'CSSScopeRule') {
          const scope = `:is(${rule.start ?? ':root'})`
          let near = 0
          let up = /** @type {Element | null} */ (element)
          const isIn = (/** @type {Element} */ one) =>
            !rule.end || !matches(one, rule.end.replaceAll(':scope', scope))
          while (up && !matches(up, scope) && isIn(up)) {
            up = up.parentElement
            near++
          }
          deeper({ near, within, scope, live: place.live && up !== null && matches(up, scope) })
        }
      }
    }
    const start = { layer: [], within: [], parent: '', scope: ':root', near: null, live: true }
    for (const { sheet } of [styles.base, styles.learner])
      if (sheet)
        visit(sheet.cssRules, start, sheet === styles.learner.sheet, { selector: '', parts: [] })
    return { found, layers }
  }

  // ---- Cascade

  /** The single properties that a name stands for: itself, or the parts of a shorthand. */
  const singlesOf = (/** @type {string} */ name) => {
    const { style } = document.createElement('i')
    style.setProperty(name, 'initial')
    return [...style]
  }
  /** The shorthands that a property can be set with. */
  const shorthandsOf = (/** @type {string} */ single) =>
    [
      ...[...single.matchAll(/-/g)].map(({ index }) => single.slice(0, index)).reverse(),
      ...['gap', 'inset', 'place-items', 'place-content', 'place-self', 'font', 'all'],
    ].filter((name) => singlesOf(name).includes(single))
  /** Names like margin-inline-start, as the side that they mean for this element. */
  const sidesFor = (/** @type {Element} */ element) => {
    const { writingMode, direction } = styleOf(element)
    const ways = axesOf({ writingMode, direction, flexDirection: 'row', flexWrap: 'nowrap' })
    const ends = { right: SIDES[1], down: SIDES[2], left: SIDES[3], up: SIDES[0] }
    return (/** @type {string} */ name) =>
      name
        .replace(/(?:inset-)?(inline|block)-(start|end)/, (_, axis, edge) => {
          const end = SIDES.indexOf(ends[/** @type {'up'} */ (ways[axis === 'inline' ? 0 : 1])])
          return SIDES[edge === 'end' ? end : (end + 2) % 4]
        })
        .replace(/(inline|block)-size$/, (_, axis) =>
          /up|down/.test(ways[axis === 'inline' ? 0 : 1]) ? 'height' : 'width',
        )
  }
  /** Values of which at least one is not the initial value of an inherited property. */
  const OTHERS = 'red 7px bold italic center none hidden nowrap 7 capitalize rtl'.split(' ')
  /** Whether an element like this one takes the value from the element around it. */
  const isInherited = (/** @type {string} */ name, /** @type {Element} */ element) => {
    const outer = root.appendChild(document.createElement('div'))
    const inner = outer.appendChild(document.createElement(element.localName))
    inner.style.cssText = 'all:revert!important'
    const follows = OTHERS.some((value) => {
      outer.style.cssText = `all:initial!important;${name}:initial!important`
      const before = styleOf(inner).getPropertyValue(name)
      outer.style.setProperty(name, value, 'important')
      const after = styleOf(inner).getPropertyValue(name)
      return after !== before && after === styleOf(outer).getPropertyValue(name)
    })
    outer.remove()
    return follows
  }

  const cascade = (/** @type {Element} */ element) => {
    const name = String(tools.shown().focus ?? 'color')
    const physical = sidesFor(element)
    const { found, layers } = rulesOf(element)
    const read = (/** @type {Element} */ one, /** @type {string} */ single) =>
      brief(styleOf(one).getPropertyValue(single), 5000)
    const blocksOf = (/** @type {Element} */ one, /** @type {Found[]} */ rules) => {
      const { style } = /** @type {HTMLElement} */ (one)
      const inline = {
        layer: [],
        within: [],
        near: null,
        selector: '',
        parts: [],
        own: true,
        style,
      }
      return style?.length ? [...rules, inline] : rules
    }
    /** The declarations of one property, and what the browser would make of each. */
    const entriesFor = (
      /** @type {Element} */ one,
      /** @type {Found[]} */ blocks,
      /** @type {string} */ single,
    ) => {
      const entries = blocks
        .flatMap(({ style, selector, parts, layer, near, within, own }, order) => {
          const written = [...style].findLast((other) => physical(other) === physical(single))
          if (!written) return []
          // Parts of a shorthand with a variable have no value of their own yet.
          const by = style.getPropertyValue(written)
            ? written
            : (shorthandsOf(written).find((other) => style.getPropertyValue(other)) ?? written)
          const entry = {
            selector: brief(selector),
            parts: parts.map((part) => brief(part)),
            layer,
            near,
            within: brief(within.join(' ')),
            own,
            order,
            inline: selector === '',
            important: style.getPropertyPriority(by) === 'important',
          }
          return [
            { entry, by, whole: style.getPropertyValue(name), value: style.getPropertyValue(by) },
          ]
        })
        .slice(-50)
      const given = whileForced(
        [one],
        [...entries.map(({ by, value }) => [[by, value]]), [[single, 'revert']]],
        () => read(one, single),
      )
      return {
        now: read(one, single),
        plain: given ? [given[entries.length]] : null,
        entries: entries.map(({ entry, value, whole }, index) => ({
          ...entry,
          value: brief(value),
          whole: brief(whole),
          gives: given ? [given[index]] : null,
        })),
      }
    }
    const own = blocksOf(element, found)
    const camel = (/** @type {string} */ one) =>
      one.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
    /** @typedef {ReturnType<typeof entriesFor>['entries']} Entries */
    /** @type {{names: string[], now: string[], plain: string[] | null, entries: Entries, from: {path: string, now: string[], entries: Entries} | null, moves: boolean}[]} */
    const lists = []
    const key = (/** @type {typeof lists[number]} */ { entries, from, moves }) =>
      JSON.stringify([
        moves,
        ...[entries, from?.entries ?? []].map((all) =>
          all.map((one) => [one.order, one.important]),
        ),
      ])
    /** Adds what is true for another part of the same shorthand. */
    const join = (/** @type {any} */ a, /** @type {any} */ b) => {
      a.now.push(...b.now)
      a.plain?.push(...(b.plain ?? []))
      a.entries.forEach((/** @type {any} */ one, /** @type {number} */ index) => {
        const other = b.entries[index]
        one.gives?.push(...(other.gives ?? []))
        if (one.whole) one.value = one.whole
        else if (!one.value.split(' / ').includes(other.value)) one.value += ` / ${other.value}`
      })
    }
    for (const single of singlesOf(name).slice(0, 24)) {
      const { now, plain, entries } = entriesFor(element, own, single)
      let from = null
      if (!entries.length && isInherited(single, element))
        for (let up = element.parentElement; up && !from; up = up.parentElement) {
          const above = entriesFor(up, blocksOf(up, rulesOf(up).found), single)
          if (above.entries.length)
            from = { path: pathOf(up), now: [above.now], entries: above.entries }
        }
      const moves = element
        .getAnimations()
        .some(
          (run) =>
            run.effect instanceof KeyframeEffect &&
            run.effect.getKeyframes().some((frame) => camel(single) in frame),
        )
      const one = { names: [single], now: [now], plain, entries, from, moves }
      // The parts mostly come from the same declarations, and are then shown as one.
      const same = lists.find((other) => key(other) === key(one))
      if (!same) lists.push(one)
      else {
        same.names.push(single)
        join(same, one)
        if (same.from) join(same.from, from)
      }
    }
    return {
      data: {
        name,
        now: read(element, name),
        lists,
        layers: layers.slice(0, 50),
        // What somebody can look at instead: everything that is declared for this element.
        declared: [...new Set(own.flatMap(({ style }) => [...style].map(physical)))].slice(
          0,
          MAX_ELEMENTS,
        ),
      },
      html: '',
    }
  }

  // ---- Responsive

  const responsive = (/** @type {Element} */ element) => {
    const isContainer = (/** @type {Element} */ one) =>
      !['', 'normal'].includes(styleOf(one).getPropertyValue('container-type'))
    /** @type {{kind: string, text: string, on: boolean, rules: number}[]} */
    const conditions = []
    const visit = (/** @type {Iterable<CSSRule>} */ rules, /** @type {boolean} */ active) => {
      for (const /** @type {any} */ rule of rules) {
        const type = rule.constructor.name
        const kind =
          type === 'CSSMediaRule' ? 'media' : type === 'CSSContainerRule' ? 'container' : ''
        let on = active
        if (kind) {
          on =
            active &&
            (kind === 'media' ? matchMedia(rule.media.mediaText).matches : fits(rule, element))
          const text = brief(conditionOf(rule))
          const same = conditions.find((one) => one.text === text && one.on === on)
          if (same) same.rules += rule.cssRules.length
          else conditions.push({ kind, text, on, rules: rule.cssRules.length })
        }
        if (rule.cssRules) visit(rule.cssRules, on)
      }
    }
    for (const sheet of [styles.base.sheet, styles.learner.sheet])
      if (sheet) visit(sheet.cssRules, true)
    /** Widths at which a media query changes its answer, as far as they are written as a length. */
    const widths = new Set()
    for (const { kind, text } of conditions)
      if (kind === 'media')
        for (const [, first, second] of text.matchAll(
          /width\s*(?::|[<>]=?)\s*([\d.]+(?:px|r?em))|([\d.]+(?:px|r?em))\s*[<>]=?\s*width/g,
        )) {
          const length = first ?? second
          widths.add(parseFloat(length) * (length.endsWith('em') ? 16 : 1))
        }
    const around = []
    for (let up = element.parentElement; up; up = up.parentElement)
      if (isContainer(up)) around.push(up)
    const containers = everything()
      .filter((one) => isContainer(one) && hasBox(one))
      .map((one) => ({ one, content: measure(one).content }))
    const breakpoints = /** @type {number[]} */ ([...widths]).sort((a, b) => a - b).slice(0, 20)
    const data = {
      width: innerWidth,
      height: innerHeight,
      breakpoints,
      conditions: conditions.slice(0, 50),
      containers: containers.slice(0, 50).map(({ one, content }) => ({
        path: pathOf(one),
        type: styleOf(one).getPropertyValue('container-type'),
        name: styleOf(one).getPropertyValue('container-name'),
        width: content.width,
        height: content.height,
        nearest: one === around[0],
      })),
    }
    const page = `${innerWidth}px wide`
    const html =
      outline(rectOf(element), `1.5px solid ${CONTENT}`) +
      part(
        'breakpoints',
        breakpoints
          .filter((x) => x < innerWidth)
          .map(
            (x) =>
              `<div style="${at({ x, y: 0, width: 0, height: innerHeight })}border-left:1.5px dashed ${AXIS}"></div>${label(Math.max(x, widthOf(`${x}px`) / 2), innerHeight - 9, AXIS, `${x}px`)}`,
          )
          .join(''),
      ) +
      part(
        'containers',
        containers
          .slice(0, MOST)
          .map(
            ({ one, content }) =>
              outline(rectOf(one), `2px solid ${LINE}`) +
              tag(rectOf(one), LINE, `container ${Math.round(content.width)}px`, true),
          )
          .join(''),
      ) +
      part('page', label(innerWidth - widthOf(page) / 2, 9, CONTENT, page))
    return { data, html }
  }

  return { position, stacking, cascade, overflow, responsive }
}
