// @ts-check
// Runs inside the preview frame, next to learner content. It is the only script allowed there.
// src/app/preview/route.ts puts it into the page and allows it by its hash.
// Learner content cannot run code, so it cannot reach anything in this file.
;(() => {
  /** Removed before the content becomes part of a page that can load or navigate. */
  const FORBIDDEN =
    'script, meta, base, link, iframe, frame, frameset, object, embed, portal, fencedframe'
  const LINK_ATTRIBUTES = ['href', 'xlink:href', 'action', 'formaction']
  const MAX_ELEMENTS = 200
  /** The text colour of the light theme. White goes with it, because examples have dark parts too. */
  const OUTLINE = '#10201a'
  const EDGE = `outline:2px solid ${OUTLINE};box-shadow:0 0 0 3.5px #fff;`
  /** The layers of a box, from the outside in: colour and pattern. A test compares them with the tokens. */
  const LAYERS = /** @type {const} */ ([
    ['margin', '#9a450a', 'repeating-linear-gradient(45deg,#9a450a99 0 1px,transparent 1px 7px)'],
    ['border', '#6e5600', 'linear-gradient(#6e560099,#6e560099)'],
    ['padding', '#2c6620', 'repeating-linear-gradient(-45deg,#2c662099 0 1px,transparent 1px 7px)'],
  ])
  const CONTENT = '#1d5fa8'
  const LINE = '#7a2e8e'
  /** For lengths that the browser measured, as everywhere else in the app. */
  const MEASURE = '#0a56ad'
  /** Space inside a flex container: colour and pattern. */
  const FREE = /** @type {const} */ ([
    'free',
    '#0b6b66',
    'radial-gradient(#0b6b66 1px,transparent 1.4px) 0 0/6px 6px',
  ])
  const GAP = /** @type {const} */ ([
    'gap',
    '#a3195b',
    'repeating-linear-gradient(#a3195b99 0 1px,transparent 1px 4px)',
  ])
  /** Tracks that no template asked for. */
  const IMPLICIT = `repeating-linear-gradient(120deg,${LINE}55 0 1px,transparent 1px 9px)`
  const MAX_TRACKS = 100
  /** For what we explain, not measure. Always dashed. */
  const AXIS = '#10201a'

  /** @type {MessagePort | undefined} */
  let port
  /** @type {any} */
  let shown
  /** The second script, once a view has needed it. */
  /** @type {Record<string, (element: Element) => {data: object, html: string}> | undefined} */
  let lens
  /** @type {string[]} */
  let removed = []
  /** Addresses of the elements to number, because they differ from the page this one is compared with. */
  /** @type {string[]} */
  let differing = []

  const styles = { base: document.createElement('style'), learner: document.createElement('style') }
  document.head.append(styles.base, styles.learner)

  // The selection outline and the X-Ray sit in the top layer and in a closed shadow root, and its own styles are
  // inline and important, so learner CSS can neither move nor restyle them.
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.popover = 'manual'
  host.style.cssText =
    'all:initial!important;position:fixed!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;pointer-events:none!important;overflow:hidden!important;background:none!important;border:0!important'
  const shadow = host.attachShadow({ mode: 'closed' })
  /** Leaves out the parts of a drawing that somebody turned off. */
  const hiding = document.createElement('style')
  const overlay = document.createElement('div')
  /** The element under the pointer, before it is selected. */
  const hovered = document.createElement('div')
  const numbered = document.createElement('div')
  shadow.append(hiding, numbered, overlay, hovered)

  /** @param {Element} element */
  const removeUnsafe = (element) => {
    for (const { name, value } of [...element.attributes]) {
      const script = LINK_ATTRIBUTES.includes(name) && /^[\s\0-\x1f]*javascript:/i.test(value)
      if (/^on/i.test(name) || script || name === 'ping' || name === 'autofocus') {
        element.removeAttribute(name)
        if (name !== 'autofocus') removed.push(name)
      }
    }
  }

  /** Parsed without running or loading anything, cleaned, and only then moved into the page. */
  const setHtml = (/** @type {string} */ html) => {
    const parsed = new DOMParser().parseFromString(html, 'text/html')
    removed = []
    for (const element of parsed.querySelectorAll(FORBIDDEN)) {
      removed.push(element.localName)
      element.remove()
    }
    for (const element of parsed.querySelectorAll('*')) removeUnsafe(element)
    // The parser moves some elements, such as a leading <style>, into the head.
    document.body.replaceChildren(...parsed.head.childNodes, ...parsed.body.childNodes)
  }

  const children = (/** @type {Element} */ element) => [...element.children]
  /** An element's address: the position at each level, such as "0.2". */
  const pathOf = (/** @type {Element} */ element) => {
    const path = []
    let at = element
    while (at !== document.body && at.parentElement) {
      path.unshift(children(at.parentElement).indexOf(at))
      at = at.parentElement
    }
    return path.join('.')
  }
  const elementAt = (/** @type {unknown} */ path) =>
    typeof path === 'string' && path !== ''
      ? path
          .split('.')
          .reduce(
            (/** @type {Element | undefined} */ at, index) => at?.children[Number(index)],
            document.body,
          )
      : undefined

  const query = (/** @type {string} */ selector) => {
    try {
      return document.body.querySelector(selector) ?? undefined
    } catch {
      return undefined
    }
  }

  const round = (/** @type {number} */ number) => Math.round(number * 100) / 100
  const rectOf = (/** @type {Element} */ element) => {
    const { left, top, width, height } = element.getBoundingClientRect()
    return { x: round(left), y: round(top), width: round(width), height: round(height) }
  }
  /** The width an element offers its children. */
  const innerWidthOf = (/** @type {Element} */ element) => {
    const { paddingLeft, paddingRight } = getComputedStyle(element)
    return round(element.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight))
  }
  /** Where that width starts. */
  const innerLeftOf = (/** @type {Element} */ element) =>
    round(
      rectOf(element).x + element.clientLeft + parseFloat(getComputedStyle(element).paddingLeft),
    )
  const SIDES = ['top', 'right', 'bottom', 'left']
  const marginOf = (/** @type {Element} */ element) => {
    const style = getComputedStyle(element)
    return SIDES.map((side) => round(parseFloat(style.getPropertyValue(`margin-${side}`)) || 0))
  }

  /** Inline elements that have a size of their own, so margins above and below them count. */
  const REPLACED = /^(img|video|audio|canvas|svg|math|input|textarea|select|button)$/

  /** Browsers also report a place for what they skip, such as the content of a closed <details>. */
  const hasBox = (/** @type {Element} */ element) =>
    element.getClientRects().length > 0 && element.checkVisibility?.() !== false

  /** Why the layers of a box cannot be drawn as rectangles, or null when they can. */
  const undrawable = (/** @type {Element} */ element) => {
    const { display, borderCollapse } = getComputedStyle(element)
    if (!hasBox(element)) return 'none'
    if (element.getClientRects().length > 1) return 'split'
    if (
      /^table-(?!caption)/.test(display) ||
      (display === 'table' && borderCollapse === 'collapse')
    )
      return 'table'
    for (let at = /** @type {Element | null} */ (element); at; at = at.parentElement) {
      const { transform, rotate, scale, offsetPath, zoom } = getComputedStyle(at)
      // Moving a box is fine. Turning or scaling it makes its measured size differ from its styles.
      const moved = transform === 'none' || /^matrix\(1, 0, 0, 1,/.test(transform)
      const still = [rotate, scale, offsetPath].every((value) => !value || value === 'none')
      if (!moved || !still || (zoom && Number(zoom) !== 1)) return 'turned'
    }
    return null
  }

  /** Space that scrollbars take between the border and the padding: left, right and bottom. */
  const scrollbars = (/** @type {Element} */ element, /** @type {number[]} */ border) => {
    if (!(element instanceof HTMLElement) || getComputedStyle(element).display === 'inline')
      return [0, 0, 0]
    // These DOM sizes are whole numbers, so a small difference is only rounding.
    const real = (/** @type {number} */ size) => (size < 3 ? 0 : Math.round(size))
    const both = real(element.offsetWidth - element.clientWidth - border[1] - border[3])
    const left = Math.min(both, real(element.clientLeft - border[3]))
    const bottom = real(element.offsetHeight - element.clientHeight - border[0] - border[2])
    return [left, both - left, bottom]
  }

  /** @param {Element} element */
  const measure = (element) => {
    const computed = getComputedStyle(element)
    const side = (/** @type {string} */ name, end = '') =>
      SIDES.map((which) =>
        round(parseFloat(computed.getPropertyValue(`${name}-${which}${end}`)) || 0),
      )
    const rect = rectOf(element)
    const margin = side('margin')
    // The browser reports these margins but does not use them.
    if (computed.display === 'inline' && !REPLACED.test(element.localName))
      margin[0] = margin[2] = 0
    const border = side('border', '-width')
    const padding = side('padding')
    const [left, right, bottom] = scrollbars(element, border)
    const within = (/** @type {number} */ size) => Math.max(0, round(size))
    return {
      path: pathOf(element),
      rect,
      margin,
      border,
      padding,
      content: {
        x: round(rect.x + border[3] + left + padding[3]),
        y: round(rect.y + border[0] + padding[0]),
        width: within(rect.width - border[1] - border[3] - left - right - padding[1] - padding[3]),
        height: within(rect.height - border[0] - border[2] - bottom - padding[0] - padding[2]),
      },
      undrawable: undrawable(element),
      // How far the content sticks out of the box.
      overflow: {
        x: Math.max(0, element.scrollWidth - element.clientWidth),
        y: Math.max(0, element.scrollHeight - element.clientHeight),
      },
      computed: Object.fromEntries(
        shown.properties.map((/** @type {string} */ name) => [
          name,
          computed.getPropertyValue(name),
        ]),
      ),
      items: itemsOf(element).map((child) => ({ ...rectOf(child), margin: marginOf(child) })),
    }
  }

  /**
   * Children that take part in the layout. One with display: contents has no box, so its own
   * children take its place.
   * @param {Element} element
   * @returns {Element[]}
   */
  const itemsOf = (element) =>
    children(element)
      .flatMap((child) => {
        const { display, position } = getComputedStyle(child)
        if (display === 'contents') return itemsOf(child)
        const outside = display === 'none' || position === 'absolute' || position === 'fixed'
        return outside ? [] : [child]
      })
      .slice(0, MAX_ELEMENTS)

  const hasStyle = (/** @type {Element} */ element) =>
    element instanceof HTMLElement || element instanceof SVGElement

  /** Where something was scrolled to before a measurement moved it and put it back. */
  const restored = /** @type {Map<EventTarget | null, number[]>} */ (new Map())

  /**
   * What `read` returns for each set of values, while they are forced on some elements. Nothing
   * stays behind and no transition starts. A transition that is running is left alone: it reports
   * again at its end.
   * @template T
   * @param {(HTMLElement | SVGElement)[]} elements
   * @param {[string, string][][]} sets
   * @param {() => T} read
   */
  const whileForced = (elements, sets, read) => {
    if (elements.some((one) => one.getAnimations().some((run) => run instanceof CSSTransition)))
      return undefined
    const saved = elements.map((element) => element.getAttribute('style'))
    // A smaller page cannot stay scrolled as far.
    const scrolled = /** @type {[Element, number, number][]} */ ([])
    for (let at = /** @type {Element | null} */ (elements[0] ?? null); at; at = at.parentElement)
      scrolled.push([at, at.scrollLeft, at.scrollTop])
    const force = (/** @type {[string, string][]} */ values) =>
      elements.forEach((element, index) => {
        element.setAttribute('style', saved[index] ?? '')
        for (const [name, value] of [['transition', 'none'], ...values])
          element.style.setProperty(name, value, 'important')
      })
    const results = sets.map((values) => {
      force(values)
      return read()
    })
    force([])
    if (elements[0]) rectOf(elements[0])
    elements.forEach((element, index) => {
      // Chromium leaves an empty attribute behind unless it was set as text first.
      element.setAttribute('style', saved[index] ?? '')
      if (saved[index] === null) element.removeAttribute('style')
    })
    for (const [at, left, top] of scrolled)
      if (at.scrollLeft !== left || at.scrollTop !== top) {
        at.scrollTo({ left, top, behavior: 'instant' })
        restored.set(at, [at.scrollLeft, at.scrollTop])
      }
    return results
  }

  const isFlex = (/** @type {Element} */ element) => /flex/.test(getComputedStyle(element).display)
  const isGrid = (/** @type {Element} */ element) =>
    /^(inline-)?grid$/.test(getComputedStyle(element).display)
  /** The flex or grid container an element is an item of. */
  const containerOf = (/** @type {Element} */ element) => {
    let at = element.parentElement
    while (at && getComputedStyle(at).display === 'contents') at = at.parentElement
    return at && (isFlex(at) || isGrid(at)) && itemsOf(at).includes(element) ? at : undefined
  }

  /** @typedef {'right' | 'left' | 'down' | 'up'} Way */
  const BACK = /** @type {const} */ ({ right: 'left', left: 'right', down: 'up', up: 'down' })
  /**
   * Which way the main axis and the cross axis run on screen.
   * @param {Pick<CSSStyleDeclaration, 'writingMode' | 'direction' | 'flexDirection' | 'flexWrap'>} style
   * @returns {[Way, Way]}
   */
  const axesOf = ({ writingMode, direction, flexDirection, flexWrap }) => {
    const level = writingMode.startsWith('horizontal')
    const inline = level ? 'right' : writingMode === 'sideways-lr' ? 'up' : 'down'
    const block = level ? 'down' : writingMode.endsWith('rl') ? 'left' : 'right'
    const text = direction === 'rtl' ? BACK[inline] : inline
    const [main, cross] = flexDirection.startsWith('row') ? [text, block] : [block, text]
    return [
      flexDirection.endsWith('reverse') ? BACK[main] : main,
      flexWrap === 'wrap-reverse' ? BACK[cross] : cross,
    ]
  }

  /** The size of a gap, or null when the CSS mixes units. */
  const gapOf = (/** @type {string} */ value, /** @type {number} */ whole) => {
    if (value === 'normal') return 0
    const [, number, unit] = /^([\d.]+)(px|%)$/.exec(value) ?? []
    if (!unit) return null
    return round(unit === '%' ? (Number(number) / 100) * whole : Number(number))
  }
  /** Loose text and ::before are items too, but no element could be measured for them. */
  const isLoose = (/** @type {Element} */ container) =>
    [...container.childNodes].some(
      (node) => node instanceof Text && (node.textContent ?? '').trim() !== '',
    ) ||
    ['::before', '::after'].some((name) => {
      const { content, display, position } = getComputedStyle(container, name)
      const box = content !== 'none' && content !== 'normal' && display !== 'none'
      return box && position !== 'absolute' && position !== 'fixed'
    })

  /**
   * How a flex container shares out its space, or null when that cannot be measured. The browser
   * does not say how big an item was before it grew, so growing is turned off for a moment.
   * @param {Element} container
   */
  const flexOf = (container) => {
    const style = getComputedStyle(container)
    const items = itemsOf(container)
      .filter(hasStyle)
      .map((element) => ({ element, order: Number(getComputedStyle(element).order) || 0 }))
      .sort((a, b) => a.order - b.order)
      .map(({ element }) => /** @type {HTMLElement | SVGElement} */ (element))
    const box = measure(container)
    if (box.undrawable || items.length === 0) return null
    const [main, cross] = axesOf(style)
    const level = main === 'right' || main === 'left'
    const size = level ? 'width' : 'height'
    const [first, last] = level ? [3, 1] : [0, 2]
    const wraps = style.flexWrap !== 'nowrap'
    /** @type {(basis?: string) => [string, string][]} */
    const still = (basis) => [
      ['flex-grow', '0'],
      ['flex-shrink', '0'],
      ...(basis ? [/** @type {[string, string]} */ (['flex-basis', basis])] : []),
    ]
    /** @type {[string, string][]} */
    const free = [
      [`min-${size}`, '0'],
      [`max-${size}`, 'none'],
    ]
    const HUGE = 100_000
    // Every state below makes the browser lay out the page again, so only the ones that can matter.
    const limited = items.some(
      (item) => getComputedStyle(item)[level ? 'maxWidth' : 'maxHeight'] !== 'none',
    )
    const spaced = items.some((item) => marginOf(item)[first] || marginOf(item)[last])
    const forced = whileForced(
      items,
      [
        // The size each item starts from, and the smallest and largest its limits allow.
        [...still(), ...free],
        still('0px'),
        ...(limited ? [still(`${HUGE}px`)] : []),
        // Nothing is left over now, so an auto margin is 0 and only the other margins remain.
        .../** @type {[string, string][][]} */ (spaced ? [[...still(`${HUGE}px`), ...free]] : []),
        // Shows where each line starts and ends across.
        ...(wraps ? [[['align-self', 'flex-start']], [['align-self', 'flex-end']]] : []),
      ],
      () => items.map((item) => ({ rect: rectOf(item), margin: marginOf(item) })),
    )
    if (!forced) return null
    const [base, least, ...rest] = forced
    const most = limited ? rest.shift() : undefined
    const plain = spaced ? rest.shift() : undefined
    const [starts, ends] = rest
    // Without the last one every margin is 0, also an auto margin that has nothing to take.
    const ownMargin = (/** @type {number} */ index) => plain?.[index].margin ?? [0, 0, 0, 0]

    /** The edge of an item's margin on one side, given which way that side is. */
    const edge = (
      /** @type {{rect: Box, margin: number[]}} */ { rect, margin },
      /** @type {Way} */ way,
    ) => {
      const { x, y, width, height } = around(rect, margin)
      return { left: x, right: x + width, up: y, down: y + height }[way]
    }
    const all = items.map((item, index) => {
      const { flexGrow, flexShrink } = getComputedStyle(item)
      const margin = marginOf(item)
      const own = ownMargin(index)
      return {
        path: pathOf(item),
        rect: rectOf(item),
        margin,
        /** @type {number} */
        base: base[index].rect[size],
        /** @type {'min' | 'max' | null} */
        held: null,
        grow: Number(flexGrow),
        shrink: Number(flexShrink),
        // What an auto margin took along the main axis.
        auto: round(margin[first] + margin[last] - own[first] - own[last]),
      }
    })

    // An item whose line starts somewhere else across is on another line.
    const groups = /** @type {number[][]} */ ([])
    items.forEach((_, index) => {
      const before = groups.at(-1)
      const same =
        before &&
        (!starts ||
          Math.abs(edge(starts[index], BACK[cross]) - edge(starts[before[0]], BACK[cross])) < 0.5)
      if (same) before.push(index)
      else groups.push([index])
    })
    // Items on one baseline can make a line taller, and that ends while they are moved.
    const baseline = items.some((item) => {
      const { alignSelf } = getComputedStyle(item)
      return /baseline/.test(alignSelf === 'auto' ? style.alignItems : alignSelf)
    })
    const across = gapOf(style.columnGap, box.content.width)
    const down = gapOf(style.rowGap, box.content.height)
    const [gap, lineGap] = level ? [across, down] : [down, across]
    const close = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) < 0.05
    for (const group of groups) {
      /** What the line needs along the main axis, for these sizes of its items. */
      const taken = (/** @type {(index: number) => number} */ sizeOf) =>
        group.reduce(
          (sum, index) => sum + sizeOf(index) + ownMargin(index)[first] + ownMargin(index)[last],
          (gap ?? 0) * (group.length - 1),
        )
      const min = (/** @type {number} */ index) => least[index].rect[size]
      const max = (/** @type {number} */ index) => most?.[index].rect[size] ?? Infinity
      const start = (/** @type {number} */ index) => base[index].rect[size]
      // As in the specification: whether a line grows or shrinks depends on the sizes within their
      // limits. An item whose limit works against that direction starts at the limit.
      const over = box.content[size] - taken((i) => Math.max(min(i), Math.min(max(i), start(i))))
      for (const index of group) {
        const item = all[index]
        const [low, high] = [start(index) < min(index) - 0.05, start(index) > max(index) + 0.05]
        const now = item.rect[size]
        if (over > 0.05) {
          item.base = Math.min(start(index), max(index))
          if (close(now, max(index)) && (high || item.grow > 0)) item.held = 'max'
          else if (close(now, min(index)) && low) item.held = 'min'
        } else if (over < -0.05) {
          item.base = Math.max(start(index), min(index))
          if (close(now, min(index)) && (low || item.shrink > 0)) item.held = 'min'
          else if (close(now, max(index)) && high) item.held = 'max'
        }
      }
    }
    const loose = isLoose(container)
    return {
      path: box.path,
      rect: box.rect,
      content: box.content,
      main,
      cross,
      wraps,
      gap,
      lineGap,
      loose,
      lines: groups.map((group) => {
        const used = group.reduce(
          (sum, index) => sum + all[index].base + ownMargin(index)[first] + ownMargin(index)[last],
          (gap ?? 0) * (group.length - 1),
        )
        const [from, to] = starts
          ? [edge(starts[group[0]], BACK[cross]), edge(ends[group[0]], cross)]
          : level
            ? [box.content.y, box.content.y + box.content.height]
            : [box.content.x, box.content.x + box.content.width]
        return {
          items: group.map((index) => all[index]),
          room: loose || gap === null ? null : round(box.content[size] - used),
          across:
            starts && baseline
              ? null
              : { start: round(Math.min(from, to)), size: round(Math.abs(to - from)) },
        }
      }),
    }
  }

  /**
   * What the browser says about the tracks of one axis: their sizes, and the names of their lines.
   * A subgrid takes its tracks from its parent, so only the names of its lines are listed.
   */
  const readTracks = (/** @type {string} */ value) => {
    const subgrid = value.startsWith('subgrid')
    const names = /** @type {string[][]} */ (subgrid ? [] : [[]])
    const sizes = /** @type {number[]} */ ([])
    for (const [, inside, size] of value.matchAll(/\[((?:\\.|[^\]\\])*)\]|([\d.]+)px/g)) {
      const list = (inside ?? '').split(' ').filter(Boolean)
      if (subgrid) names.push(list)
      else if (size === undefined) names[names.length - 1].push(...list)
      else {
        sizes.push(Number(size))
        names.push([])
      }
    }
    return { subgrid, names, sizes, count: Math.max(0, names.length - 1) }
  }

  /** Where a box starts and ends, counted in the direction an axis runs. */
  const spanOf = (/** @type {Box} */ { x, y, width, height }, /** @type {Way} */ way) =>
    ({
      right: [x, x + width],
      left: [-x - width, -x],
      down: [y, y + height],
      up: [-y - height, -y],
    })[way]

  const TRACKS = ['grid-template-columns', 'grid-template-rows']
  /**
   * Where the tracks of a grid are and which of them each item is in, or null when that cannot be
   * measured. The browser reports sizes only, so invisible elements are put between its lines for a
   * moment. They are out of the flow, so they change no track.
   * @param {Element} container
   */
  const gridOf = (container) => {
    const box = measure(container)
    const style = getComputedStyle(container)
    if (box.undrawable || !hasStyle(container)) return null
    const items = /** @type {(HTMLElement | SVGElement)[]} */ (itemsOf(container).filter(hasStyle))
    const { writingMode, direction } = style
    const ways = axesOf({ writingMode, direction, flexDirection: 'row', flexWrap: 'nowrap' })
    const reported = TRACKS.map((name) => {
      const read = () => readTracks(style.getPropertyValue(name))
      const tracks = read()
      if (tracks.count || !items.length) return tracks
      // Chromium reports none for a subgrid without a parent grid, and then treats it as none.
      return (
        whileForced([/** @type {HTMLElement} */ (container)], [[[name, 'none']]], read)?.[0] ??
        tracks
      )
    })
    if (reported.some(({ count }) => count > MAX_TRACKS)) return null

    const probe = (/** @type {number} */ axis, /** @type {string} */ lines) => {
      const element = document.createElement('div')
      element.style.cssText = `all:initial!important;position:absolute!important;inset:0!important;${axis ? 'grid-row' : 'grid-column'}:${lines}!important`
      return element
    }
    const state = () =>
      JSON.stringify([TRACKS.map((name) => style.getPropertyValue(name)), items.map(rectOf)])
    const before = state()
    const inside = [
      /** @type {[string, string][]} */ (
        style.position === 'static'
          ? [
              ['position', 'relative'],
              ['inset', 'auto'],
            ]
          : []
      ),
    ]
    const found = whileForced([/** @type {HTMLElement} */ (container)], inside, () => {
      const probes = reported.map(({ count }, axis) => [
        ...Array.from({ length: count }, (_, index) => probe(axis, `${index + 1}/${index + 2}`)),
        // The end of the last track that a template asked for.
        probe(axis, 'auto/-1'),
      ])
      const added = probes.flat()
      try {
        // The CSS may treat the first or the last child in another way. One of the two will do.
        container.append(...added)
        if (state() !== before) container.prepend(...added)
        if (state() !== before) return null

        const axes = probes.map((list, axis) => {
          const { count, sizes } = reported[axis]
          const read = (/** @type {Element} */ one) => spanOf(rectOf(one), ways[axis])
          const spans = list.map(read)
          const [, end] = /** @type {number[]} */ (spans.pop())
          const fits = (/** @type {number[]} */ [from, to], /** @type {number} */ index) =>
            sizes[index] === undefined || Math.abs(to - from - sizes[index]) < 0.5
          // Line 1 is where the template starts, and there can be tracks before it.
          let lead = 0
          while (
            lead < count &&
            !spans.slice(0, count - lead).every((one, i) => fits(one, lead + i))
          )
            lead++
          const known = spans.slice(0, count - lead)
          // Chromium puts tracks that auto-fit removed one gap after the end.
          const last = Math.max(
            spanOf(box.content, ways[axis])[1],
            ...known.filter(([from, to]) => to > from).map(([, to]) => to),
          )
          for (const one of known) if (one[0] === one[1] && one[0] > last) one[0] = one[1] = last
          // shortcut: an implicit track without a size directly after the template counts as part
          // of it. Count the tracks without items if that ever matters.
          const explicit = known.filter(([, to]) => to <= end + 0.5).length
          const leading = Array.from({ length: lead }, (_, index) => {
            const line = explicit + lead - index
            return probe(axis, `${-line - 1}/${-line}`)
          })
          added.push(...leading)
          list[0].before(...leading)
          const all = [...leading.map(read), ...known]
          return all.every(fits)
            ? { lead, explicit, spans: all, elements: [...leading, ...list.slice(0, count - lead)] }
            : null
        })
        const [columns, rows] = axes
        if (!columns || !rows) return null

        // An item can be smaller than its cells. At the start and at the end of them it touches
        // their edges. The tracks are read again, because that can change their sizes.
        const [starts, ends] =
          whileForced(
            items,
            ['start', 'end'].map((side) => [
              ['place-self', side],
              ['margin', '0'],
              ['inset', 'auto'],
              ['transform', 'none'],
              ['translate', 'none'],
              ['rotate', 'none'],
              ['scale', 'none'],
            ]),
            () => ({
              tracks: [columns, rows].map(({ elements }) => elements.map(rectOf)),
              items: items.map(rectOf),
            }),
          ) ?? []
        if (!starts) return null
        const cells = (/** @type {number} */ index, /** @type {number} */ axis) => {
          const find = (
            /** @type {typeof starts} */ { tracks, items },
            /** @type {0 | 1} */ side,
          ) => {
            const edge = spanOf(items[index], ways[axis])[side]
            const near = tracks[axis]
              .map((track, at) => ({ at, track: spanOf(track, ways[axis]) }))
              .filter(({ track }) => Math.abs(track[side] - edge) < 1)
            return (near.find(({ track }) => track[1] > track[0]) ?? near[0])?.at
          }
          const [from, to] = [find(starts, 0), find(ends, 1)]
          return from === undefined || to === undefined || to < from ? null : [from, to + 1]
        }
        return {
          axes: [columns, rows],
          places: items.map((_, index) => [cells(index, 0), cells(index, 1)]),
        }
      } finally {
        for (const one of added) one.remove()
      }
    })?.[0]
    if (!found) return null

    // A subgrid without a gap of its own has the gap of its parent.
    const gapFor = (/** @type {'columnGap' | 'rowGap'} */ name, /** @type {number} */ axis) => {
      let at = /** @type {Element} */ (container)
      for (let own = reported[axis].subgrid; own && getComputedStyle(at)[name] === 'normal';) {
        const parent = containerOf(at)
        if (!parent) break
        at = parent
        own = getComputedStyle(at).getPropertyValue(TRACKS[axis]).startsWith('subgrid')
      }
      const { content } = at === container ? box : measure(at)
      return gapOf(getComputedStyle(at)[name], axis ? content.height : content.width)
    }
    const [columns, rows] = found.axes.map(({ lead, explicit, spans }, axis) => {
      const way = ways[axis]
      const forwards = way === 'right' || way === 'down'
      return {
        way,
        gap: gapFor(axis ? 'rowGap' : 'columnGap', axis),
        subgrid: reported[axis].subgrid,
        lead,
        explicit,
        names: reported[axis].names,
        tracks: spans.map(([from, to]) => ({
          start: round(forwards ? from : -to),
          size: round(to - from),
        })),
      }
    })
    /** @type {Map<string, {name: string, columns: number[], rows: number[]}>} */
    const areas = new Map()
    ;[...style.gridTemplateAreas.matchAll(/"([^"]*)"/g)].forEach(([, line], row) =>
      line
        .split(/\s+/)
        .filter(Boolean)
        .forEach((name, column) => {
          if (/^\.+$/.test(name)) return
          const [x, y] = [column + columns.lead, row + rows.lead]
          const area = areas.get(name) ?? { name, columns: [x, x + 1], rows: [y, y + 1] }
          area.columns[1] = Math.max(area.columns[1], x + 1)
          area.rows[1] = y + 1
          areas.set(name, area)
        }),
    )
    return {
      path: box.path,
      rect: box.rect,
      content: box.content,
      columns,
      rows,
      areas: [...areas.values()],
      loose: isLoose(container),
      items: items.map((item, index) => {
        const own = getComputedStyle(item)
        const free = (/** @type {string[]} */ ...lines) =>
          lines.every((line) => /^(auto|span\b)/.test(line))
        return {
          path: pathOf(item),
          rect: rectOf(item),
          margin: marginOf(item),
          columns: found.places[index][0],
          rows: found.places[index][1],
          // Where the CSS names no line, the browser chooses.
          auto: [
            free(own.gridColumnStart, own.gridColumnEnd),
            free(own.gridRowStart, own.gridRowEnd),
          ],
          subgrid:
            isGrid(item) && TRACKS.some((name) => own.getPropertyValue(name).startsWith('subgrid')),
        }
      }),
    }
  }

  /**
   * Whether another rule beats the learner's value. The browser decides: the value is forced for a
   * moment, and a different result means it was not winning before.
   */
  const overridden = (/** @type {Element} */ element) => {
    if (!hasStyle(element)) return []
    const styled = /** @type {HTMLElement | SVGElement} */ (element)
    return shown.declarations.flatMap((/** @type {{name: string, value: string}} */ one) => {
      const rivals = rulesFor(element).filter((rule) => rule.style.getPropertyValue(one.name))
      const inline = styled.style.getPropertyValue(one.name)
      if (rivals.length < 2 && !inline) return []
      const before = getComputedStyle(element).getPropertyValue(one.name)
      const [forced] =
        whileForced([styled], [[[one.name, one.value]]], () =>
          getComputedStyle(element).getPropertyValue(one.name),
        ) ?? []
      if (forced === undefined || forced === before) return []
      const rival = rivals.findLast((rule) => rule.selectorText !== shown.target)
      return [{ name: one.name, by: inline ? 'style' : (rival?.selectorText ?? '') }]
    })
  }

  /**
   * Whether a percentage height counts from nothing, because the parent has no height of its own.
   * No property says so. The browser then treats every percentage as auto, however large.
   */
  const emptyPercentage = (/** @type {Element} */ element) => {
    const asked = shown.declarations.some(
      (/** @type {{name: string, value: string}} */ one) =>
        one.name === 'height' && one.value.includes('%'),
    )
    if (!asked || !(element instanceof HTMLElement)) return false
    const [share, own] =
      whileForced(
        [element],
        ['1000%', 'auto'].map((height) => [
          ['min-height', '0'],
          ['max-height', 'none'],
          ['height', height],
        ]),
        () => rectOf(element).height,
      ) ?? []
    return share !== undefined && share === own
  }

  // Not inherited, or an element would seem to match because the one around it does.
  CSS.registerProperty?.({ name: '--stylelab', syntax: '*', inherits: false })
  /** Only the browser can say whether a container query is true, so a harmless style asks it. */
  const fits = (/** @type {CSSContainerRule} */ rule, /** @type {Element} */ element) => {
    rule.insertRule('*{--stylelab:1!important}')
    const value = getComputedStyle(element).getPropertyValue('--stylelab')
    rule.deleteRule(0)
    return value !== ''
  }

  /**
   * What the browser picks with a selector, which can be nested in others. Asked in the same way, and
   * in the learner's own style sheet, so that what is said at its top counts as well.
   */
  const pickedBy = (/** @type {string[]} */ chain, /** @type {Element[]} */ all) => {
    const { sheet } = styles.learner
    const end = sheet.cssRules.length
    try {
      sheet.insertRule(`${chain.join('{')}{--stylelab:1!important${'}'.repeat(chain.length)}`, end)
    } catch {
      return null
    }
    // One inside another rule is left out without an error.
    let rule = sheet.cssRules[end]
    for (let deep = chain.length; deep > 1; deep--) rule = rule?.cssRules?.[0]
    const has = (/** @type {Element} */ element) =>
      getComputedStyle(element).getPropertyValue('--stylelab') !== ''
    const picked = rule
      ? {
          paths: all.filter(has).map(pathOf),
          page: [document.documentElement, document.body].filter(has).map((one) => one.localName),
        }
      : null
    sheet.deleteRule(end)
    return picked
  }

  /** @returns {CSSStyleRule[]} */
  const rulesFor = (/** @type {Element} */ element) => {
    /** @type {CSSStyleRule[]} */
    const found = []
    const visit = (/** @type {CSSRuleList} */ rules) => {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule && element.matches(rule.selectorText)) found.push(rule)
        if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue
        if (window.CSSContainerRule && rule instanceof CSSContainerRule && !fits(rule, element))
          continue
        if ('cssRules' in rule && !(rule instanceof CSSStyleRule))
          visit(/** @type {CSSGroupingRule} */ (rule).cssRules)
      }
    }
    for (const { sheet } of [styles.base, styles.learner]) if (sheet) visit(sheet.cssRules)
    return found
  }

  const describe = (/** @type {CSSStyleRule} */ rule) => {
    const within = []
    for (let at = rule.parentRule; at; at = at.parentRule)
      if ('conditionText' in at) within.unshift(at.cssText.split('{')[0].trim())
    return {
      selector: rule.selectorText,
      within: within.join(' and '),
      count: document.body.querySelectorAll(rule.selectorText).length,
      own: rule.parentStyleSheet === styles.learner.sheet,
    }
  }
  /** What the browser has of each rule, which is not always what was written. */
  const keptOf = () => {
    // Everything before a colon. What is no property has no value either, so it drops out below.
    const css = shown.css.replace(/\/\*[^]*?\*\//g, ' ')
    const names = [
      ...new Set(
        (css.match(/[^\s:;{}()]+(?=\s*:)/g) ?? []).map((/** @type {string} */ name) =>
          name.startsWith('--') ? name : name.toLowerCase(),
        ),
      ),
    ]
    return [...(styles.learner.sheet?.cssRules ?? [])]
      .filter((rule) => rule instanceof CSSStyleRule)
      .slice(0, MAX_ELEMENTS)
      .map(({ style }) =>
        names
          .map((name) => [
            name,
            style.getPropertyValue(name).slice(0, 500) +
              (style.getPropertyPriority(name) && ' !important'),
          ])
          .filter(([, value]) => value)
          .slice(0, MAX_ELEMENTS),
      )
  }
  /** getComputedStyle gives a width in pixels. Only this tells that it was computed as 50%. */
  const typedOf = (/** @type {Element} */ element) => {
    const all = element.computedStyleMap?.()
    return shown.properties
      .map((/** @type {string} */ name) => [name, all?.get(name)?.toString().slice(0, 500)])
      .filter((/** @type {string[]} */ [, value]) => value)
  }
  const isWords = (/** @type {ChildNode} */ node) =>
    node.nodeType === Node.TEXT_NODE && Boolean(node.nodeValue?.trim())

  /** @typedef {{x: number, y: number, width: number, height: number}} Box */
  /** The box around another one, given the size of each side. */
  const around = (/** @type {Box} */ box, /** @type {number[]} */ sides) => ({
    x: box.x - sides[3],
    y: box.y - sides[0],
    width: box.width + sides[1] + sides[3],
    height: box.height + sides[0] + sides[2],
  })
  const at = (/** @type {Box} */ { x, y, width, height }) =>
    `position:absolute;box-sizing:border-box;left:${x}px;top:${y}px;width:${Math.max(0, width)}px;height:${Math.max(0, height)}px;`
  const label = (
    /** @type {number} */ x,
    /** @type {number} */ y,
    /** @type {string} */ color,
    /** @type {string} */ text,
    style = '',
  ) =>
    `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);padding:0 3px;border-radius:2px;font:600 11px/13px ui-monospace,Consolas,monospace;white-space:nowrap;background:#ffffffe6;color:${color};${style}">${text}</div>`
  const widthOf = (/** @type {string} */ text) => text.length * 7 + 6
  /** A piece of a drawing that can be turned off by its name. */
  const part = (/** @type {string} */ name, /** @type {string} */ html) =>
    `<div data-part="${name}">${html}</div>`

  /** One layer: its pattern, its edge, and the size of every side that has room for a number. */
  const layer = (
    /** @type {typeof LAYERS[number]} */ [name, color, pattern],
    /** @type {Box} */ inner,
    /** @type {number[]} */ sides,
  ) => {
    if (sides.every((size) => size === 0)) return ''
    const outer = around(inner, sides)
    // A negative margin takes space away, so there is no area to fill, only an edge inside the box.
    const filled = around(
      inner,
      sides.map((size) => Math.max(0, size)),
    )
    const [x, y] = [inner.x - filled.x, inner.y - filled.y]
    const hole = `M0 0H${filled.width}V${filled.height}H0ZM${x} ${y}h${inner.width}v${inner.height}h${-inner.width}Z`
    const middle = [outer.x + outer.width / 2, outer.y + outer.height / 2]
    let named = false
    const labels = sides.map((size, side) => {
      const flat = side % 2 === 0
      // The first side above or below with enough room also carries the name.
      const long = `${name} ${size}`
      const text = flat && !named && widthOf(long) < outer.width ? long : `${size}`
      if (size === 0 || Math.abs(size) < (flat ? 13 : widthOf(text))) return ''
      named ||= text === long
      const edge = [inner.y, inner.x + inner.width, inner.y + inner.height, inner.x][side]
      const centre = edge + ((side === 1 || side === 2 ? 1 : -1) * size) / 2
      return flat ? label(middle[0], centre, color, text) : label(centre, middle[1], color, text)
    })
    return part(
      name,
      `<div style="${at(filled)}background:${pattern};clip-path:path(evenodd,'${hole}')"></div><div style="${at(outer)}border:1px solid ${color}"></div>${labels.join('')}`,
    )
  }

  /** Every line is where the browser says the edge is, so all of them are solid. */
  const xray = (
    /** @type {ReturnType<typeof measure>} */ { rect, margin, border, padding, content },
  ) => {
    const inner = around(
      rect,
      border.map((size) => -size),
    )
    const text = `content ${content.width} × ${content.height}`
    const width = widthOf(text)
    // In the corner, where it covers the least of the content.
    const fits = content.width > width && content.height > 13
    return [
      layer(LAYERS[0], rect, margin),
      layer(LAYERS[1], inner, border),
      layer(
        LAYERS[2],
        around(
          inner,
          padding.map((size) => -size),
        ),
        padding,
      ),
      part(
        'content',
        `<div style="${at(content)}border:1px solid ${CONTENT};background:#1d5fa81a"></div>${fits ? label(content.x + content.width - width / 2, content.y + content.height - 7, CONTENT, text) : ''}`,
      ),
    ].join('')
  }

  const short = (/** @type {number} */ size) => Math.round(size * 10) / 10
  /** One stretch of empty space, with a line from end to end and its size where there is room. */
  const space = (
    /** @type {typeof FREE | typeof GAP} */ [name, , pattern],
    /** @type {Box} */ box,
    /** @type {number} */ size,
  ) => {
    if (box.width < 0.5 || box.height < 0.5) return ''
    const long = `${name} ${short(size)}`
    const text = widthOf(long) < box.width ? long : `${short(size)}`
    const fits = widthOf(text) < box.width && box.height > 13
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
    // Along the side that was measured.
    const level = Math.abs(box.width - size) <= Math.abs(box.height - size)
    const line = level ? { ...box, y: y - 4, height: 8 } : { ...box, x: x - 4, width: 8 }
    const ends = level ? '0 1.5px' : '1.5px 0'
    return part(
      name,
      `<div style="${at(box)}background:${pattern}"></div><div data-line style="${at(line)}border:solid ${MEASURE};border-width:${ends};background:linear-gradient(${MEASURE},${MEASURE}) 50%/${level ? '100% 1.5px' : '1.5px 100%'} no-repeat"></div>${fits ? label(x, y, MEASURE, text) : ''}`,
    )
  }

  /**
   * The space around boxes that follow one another: first the gap, in the middle of the space
   * between two of them, then whatever is left over on both sides of it.
   */
  const spread = (
    /** @type {{start: number, end: number}[]} */ boxes,
    /** @type {number} */ start,
    /** @type {number} */ end,
    /** @type {number} */ gap,
    /** @type {(start: number, size: number) => Box} */ area,
  ) => {
    const sorted = [...boxes].sort((a, b) => a.start - b.start)
    const stops = [{ start, end: start }, ...sorted, { start: end, end }]
    return stops
      .slice(1)
      .map((stop, index) => {
        const from = stops[index].end
        const size = stop.start - from
        const outside = index === 0 || index === sorted.length
        const fixed = outside ? 0 : Math.min(gap, size)
        const free = size - fixed
        if (free < 0.5) return space(GAP, area(from, fixed), fixed)
        if (fixed < 0.5) return space(FREE, area(from, size), size)
        return [
          space(FREE, area(from, free / 2), free / 2),
          space(GAP, area(from + free / 2, fixed), fixed),
          space(FREE, area(from + free / 2 + fixed, free / 2), free / 2),
        ].join('')
      })
      .join('')
  }

  /** Dashed, because the direction follows from the CSS and is not something we measured. */
  const arrow = (
    /** @type {Way} */ way,
    /** @type {string} */ name,
    /** @type {Box} */ { x, y, width, height },
  ) => {
    const level = way === 'left' || way === 'right'
    // Just outside the container, or on its edge when it touches the edge of the page.
    const beside = Math.max(8, (level ? y : x) - 9)
    const [from, to] = level ? [x, x + width] : [y, y + height]
    const forwards = way === 'right' || way === 'down'
    const [tail, tip] = forwards ? [from, to] : [to, from]
    const back = forwards ? -7 : 7
    const point = (/** @type {number} */ along, /** @type {number} */ side) =>
      level ? `${along} ${beside + side}` : `${beside + side} ${along}`
    const middle = (from + to) / 2
    const text = widthOf(name) + 24 < to - from ? name : ''
    return part(
      'axes',
      `<svg style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible"><path d="M${point(tail, 0)}L${point(tip, 0)}" stroke="${AXIS}" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M${point(tip, 0)}L${point(tip + back, -4)}L${point(tip + back, 4)}Z" fill="${AXIS}"/></svg>${text && label(level ? middle : beside, level ? beside : middle, AXIS, text, level ? '' : 'writing-mode:vertical-rl;')}`,
    )
  }

  /** Measured edges are solid. Only the axes are dashed. */
  const flexRay = (/** @type {NonNullable<ReturnType<typeof flexOf>>} */ flex) => {
    const { content, lines, main, cross, gap, lineGap, loose } = flex
    const level = main === 'right' || main === 'left'
    const [along, length, side, depth] = /** @type {const} */ (
      level ? ['x', 'width', 'y', 'height'] : ['y', 'height', 'x', 'width']
    )
    const place = (
      /** @type {number} */ from,
      /** @type {number} */ size,
      /** @type {number} */ start,
      /** @type {number} */ deep,
    ) => /** @type {any} */ ({ [along]: from, [length]: size, [side]: start, [depth]: deep })
    const bands = lines.map(({ items, across }) => {
      if (across) return { start: across.start, end: across.start + across.size }
      const boxes = items.map(({ rect, margin }) => around(rect, margin))
      return {
        start: Math.min(...boxes.map((box) => box[side])),
        end: Math.max(...boxes.map((box) => box[side] + box[depth])),
      }
    })
    const drawn = lines.map(({ items, across }, index) => {
      const { start, end } = bands[index]
      const boxes = items.map(({ rect, margin }) => {
        const outer = around(rect, margin)
        return { start: outer[along], end: outer[along] + outer[length] }
      })
      const whole = place(content[along], content[length], start, end - start)
      const known = gap !== null && !loose
      return [
        known
          ? spread(boxes, content[along], content[along] + content[length], gap, (from, size) =>
              place(from, size, start, end - start),
            )
          : '',
        across ? part('lines', `<div style="${at(whole)}border:1px solid ${LINE}"></div>`) : '',
        ...items.map(({ rect, margin, base }) => {
          const change = round(rect[length] - base)
          // One decimal is enough here. The table beside the preview has the exact sizes.
          const text = `${short(rect[length])}${change ? ` (${change > 0 ? '+' : ''}${short(change)})` : ''}`
          const fits = widthOf(text) < rect.width
          return `${layer(LAYERS[0], rect, margin)}<div style="${at(rect)}border:1.5px solid ${CONTENT}"></div>${fits ? part('sizes', label(rect.x + rect.width / 2, rect.y + rect.height, CONTENT, text)) : ''}`
        }),
        across && lines.length > 1
          ? part('lines', label(whole.x + whole.width - 24, whole.y, LINE, `line ${index + 1}`))
          : '',
      ].join('')
    })
    const between =
      lineGap === null || lines.some(({ across }) => !across)
        ? ''
        : spread(bands, content[side], content[side] + content[depth], lineGap, (from, size) =>
            place(content[along], content[length], from, size),
          )
    return [
      between,
      ...drawn,
      arrow(main, 'main axis', flex.rect),
      arrow(cross, 'cross axis', flex.rect),
    ].join('')
  }

  // The names in a grid are written by the learner. Everything else here is a number.
  const escape = (/** @type {string} */ text) =>
    text.replace(/[&<>"']/g, (one) => `&#${one.charCodeAt(0)};`)

  /** Measured edges are solid. Tracks that no template asked for have a pattern. */
  const gridRay = (/** @type {NonNullable<ReturnType<typeof gridOf>>} */ grid) => {
    const { columns, rows, content, rect, areas, items } = grid
    const level = columns.way === 'right' || columns.way === 'left'
    const [h, v] = level ? [columns, rows] : [rows, columns]
    /** @typedef {typeof columns} Axis */
    /** From the first to the last of some tracks. */
    const reach = (
      /** @type {Axis} */ { tracks },
      /** @type {number[]} */ [from, to],
      /** @type {{start: number, size: number}} */ none,
    ) => {
      const some = tracks.slice(from, to)
      if (some.length === 0) return none
      const start = Math.min(...some.map((track) => track.start))
      return { start, size: Math.max(...some.map((track) => track.start + track.size)) - start }
    }
    const place = (
      /** @type {{start: number, size: number}} */ x,
      /** @type {{start: number, size: number}} */ y,
    ) => ({ x: x.start, y: y.start, width: x.size, height: y.size })
    const inner = {
      h: { start: content.x, size: content.width },
      v: { start: content.y, size: content.height },
    }
    const wide = reach(h, [0, MAX_TRACKS], inner.h)
    const tall = reach(v, [0, MAX_TRACKS], inner.v)
    const bands = (/** @type {Axis} */ axis) => {
      const across = axis === h
      const area = (/** @type {number} */ start, /** @type {number} */ size) =>
        across ? place({ start, size }, tall) : place(wide, { start, size })
      const { start, size } = across ? inner.h : inner.v
      const spaces =
        axis.gap === null || axis.tracks.length === 0
          ? ''
          : spread(
              axis.tracks.map((track) => ({ start: track.start, end: track.start + track.size })),
              start,
              start + size,
              axis.gap,
              area,
            )
      const edges = axis.tracks.map((track, index) => {
        // Without a template all tracks are implicit, and there is no edge of it to show.
        const asked = !axis.explicit || (index >= axis.lead && index < axis.lead + axis.explicit)
        const sides = across ? '0 1px' : '1px 0'
        return `<div style="${at(area(track.start, track.size))}border:solid ${LINE};border-width:${sides};background:${asked ? 'none' : IMPLICIT}"></div>`
      })
      return spaces + part('tracks', edges.join(''))
    }
    /** The numbers of the lines on one side of the grid, and the sizes of the tracks on the other. */
    const marks = (/** @type {Axis} */ axis) => {
      const across = axis === h
      const forwards = axis.way === 'right' || axis.way === 'down'
      const ends = axis.tracks.map(({ start, size }) =>
        forwards ? [start, start + size] : [start + size, start],
      )
      if (ends.length === 0) return ''
      const lines = [ends[0][0], ...ends.slice(1).map(([from], i) => (ends[i][1] + from) / 2)]
      lines.push(ends[ends.length - 1][1])
      const beside = Math.max(8, (across ? rect.y : rect.x) - 9)
      const numbers = lines.map((where, index) => {
        const before = index - axis.lead
        const number = before < 0 ? before - axis.explicit - 1 : before + 1
        const near = [lines[index - 1], lines[index + 1]].filter((one) => one !== undefined)
        const room = Math.min(...near.map((one) => Math.abs(one - where)))
        const long = [number, ...axis.names[index].map(escape)].join(' ')
        const text = across && long.length < 40 && widthOf(long) < room ? long : `${number}`
        // Lines without space between them would only cover each other's numbers.
        if (index > 0 && Math.abs(lines[index - 1] - where) < 1) return ''
        return across ? label(where, beside, LINE, text) : label(beside, where, LINE, text)
      })
      const sizes = axis.tracks.map(({ start, size }) => {
        const text = `${short(size)}`
        const [width, middle] = [widthOf(text), start + size / 2]
        if (size < (across ? width : 13)) return ''
        const right = Math.min(innerWidth - width / 2, rect.x + rect.width + width / 2 + 3)
        return across
          ? label(middle, rect.y + rect.height + 9, CONTENT, text)
          : label(right, middle, CONTENT, text)
      })
      return part('numbers', [...numbers, ...sizes].join(''))
    }
    const boxOf = (/** @type {{columns: number[], rows: number[]}} */ one) =>
      place(
        reach(h, level ? one.columns : one.rows, wide),
        reach(v, level ? one.rows : one.columns, tall),
      )
    let count = 0
    return [
      bands(h),
      bands(v),
      ...items.map((item) => {
        // In the order of the page, so that the way the browser fills the cells can be followed.
        const text = item.auto.some(Boolean) ? `auto ${++count}` : ''
        const { rect, margin } = item
        const fits = text && widthOf(text) < rect.width
        return `${layer(LAYERS[0], rect, margin)}<div style="${at(rect)}border:1.5px solid ${CONTENT}"></div>${fits ? label(rect.x + rect.width - widthOf(text) / 2 - 2, rect.y + rect.height - 8, CONTENT, text) : ''}`
      }),
      ...areas.map((area) => {
        const box = boxOf(area)
        const text = area.name.slice(0, 30)
        const fits = widthOf(text) < box.width
        return part(
          'areas',
          `<div style="${at(box)}border:2.5px solid ${LINE}"></div>${fits ? label(box.x + widthOf(text) / 2 + 3, box.y + 9, LINE, escape(text)) : ''}`,
        )
      }),
      marks(h),
      marks(v),
    ].join('')
  }

  const number = () => {
    /** @type {number[][]} */
    const used = []
    numbered.innerHTML = differing
      .map((path, index) => {
        const element = elementAt(path)
        if (!element || undrawable(element) === 'none') return ''
        const rect = rectOf(element)
        const text = `${index + 1}`
        // Outside the corner if there is room, where it covers the least.
        const y = Math.max(rect.y - 5, 9)
        let x = Math.max(rect.x - 5, 9)
        // Boxes inside each other often start at the same corner.
        while (used.some(([a, b]) => Math.abs(a - x) < 20 && Math.abs(b - y) < 18)) x += 20
        used.push([x, y])
        return `<div style="${at(rect)}border:2px dotted ${LINE}"></div>${label(x, y, '#fff', text, `background:${LINE};padding:1px 5px;font-size:12px;font-weight:700;`)}`
      })
      .join('')
  }

  /** The policy of this page runs the text only if it is exactly the file that it knows. */
  const install = (/** @type {unknown} */ code) => {
    if (lens || !isText(code)) return
    const script = document.createElement('script')
    script.textContent = /** @type {string} */ (code)
    document.head.append(script)
    script.remove()
    const start = /** @type {any} */ (window).stylelabLens
    if (typeof start !== 'function') return
    lens = start({
      ...{
        rectOf,
        hasBox,
        pathOf,
        measure,
        containerOf,
        isFlex,
        isGrid,
        whileForced,
        axesOf,
        round,
        styles,
      },
      ...{ at, around, label, widthOf, part, escape, LINE, CONTENT, FREE, AXIS },
      shown: () => shown,
    })
    report()
  }

  /**
   * For every media and container query of the learner, in the order of the code: how many it applies
   * to. For a container query those are the elements that its rules are for, as each has its own.
   */
  const answers = () => {
    /** @type {{on: number, of: number}[]} */
    const found = []
    const full = (/** @type {string} */ selector, /** @type {string} */ parent) =>
      (parent && !selector.includes('&') ? `:is(${parent}) :is(${selector})` : selector)
        .replace(/&/g, `:is(${parent || ':root'})`)
        .replace(/::[\w-]+(\([^)]*\))?/g, '')
    const elementsOf = (/** @type {any} */ rule, /** @type {string} */ parent) => {
      const all = new Set()
      for (const one of rule.cssRules) {
        const selector = one.selectorText ? full(one.selectorText, parent) : parent
        if (one.cssRules && !one.selectorText)
          for (const element of elementsOf(one, parent)) all.add(element)
        else if (selector)
          try {
            for (const element of document.body.querySelectorAll(selector)) all.add(element)
          } catch {
            // Nothing is found by a selector that only the browser's own rules can have.
          }
      }
      return all
    }
    const visit = (/** @type {any} */ rules, /** @type {boolean} */ active, parent = '') => {
      for (const rule of rules) {
        const type = rule.constructor.name
        let on = active
        if (type === 'CSSMediaRule') {
          on = active && matchMedia(rule.media.mediaText).matches
          found.push({ on: on ? 1 : 0, of: 1 })
        } else if (type === 'CSSContainerRule') {
          const all = [...elementsOf(rule, parent)]
          rule.insertRule(':is(*,&){--stylelab:1!important}')
          const fits = all.filter(
            (one) => active && getComputedStyle(one).getPropertyValue('--stylelab') !== '',
          ).length
          rule.deleteRule(0)
          found.push({ on: fits, of: all.length })
          on = fits > 0
        }
        if (rule.cssRules)
          visit(rule.cssRules, on, rule.selectorText ? full(rule.selectorText, parent) : parent)
      }
    }
    if (styles.learner.sheet) visit(styles.learner.sheet.cssRules, true)
    return found.slice(0, MAX_ELEMENTS)
  }

  // For the Motion Studio. The browser runs every movement and says where it is. This sets off the
  // change that starts them, then holds them, puts them at one moment, or lets them run.
  /** @type {Animation[]} */
  let held = []
  /** Those that animation-play-state holds. They can be moved by hand, but Play leaves them alone. */
  /** @type {Set<Animation>} */
  let stopped = new Set()
  let playing = false
  let loops = false
  let speed = 1
  /** Milliseconds from the start. */
  let moment = 0
  /** The time on the clock of the browser when `moment` was 0. */
  let origin = 0
  let told = 0
  let next = 0
  const MAX_MOVES = 40
  /** How often one that never ends is shown. Twice, so that one that alternates also comes back. */
  const ROUNDS = 2
  /** Not one that follows scrolling. */
  const timed = (/** @type {Animation} */ one) => one.timeline === document.timeline
  const clock = () => Number(document.timeline.currentTime)
  const finite = (/** @type {unknown} */ value) =>
    typeof value === 'number' && Number.isFinite(value) ? round(value) : null
  const timingOf = (/** @type {Animation} */ one) => {
    const { delay, duration, iterations, endTime } = /** @type {AnimationEffect} */ (
      one.effect
    ).getComputedTiming()
    // One that follows scrolling has percentages here, and those are not numbers.
    const end = finite(endTime) ?? finite(Number(delay) + Number(duration) * ROUNDS) ?? 0
    return {
      delay: finite(delay) ?? 0,
      duration: finite(duration),
      rounds: finite(iterations),
      end,
    }
  }
  const lengthOf = () => Math.max(0, ...held.filter(timed).map((one) => timingOf(one).end))

  /** Ticks the box, opens the element, or marks it as if the pointer is on it. The CSS has that mark. */
  const press = (/** @type {boolean} */ on) => {
    const element = query(shown.motion.on)
    if (shown.motion.by === 'hover')
      for (let at = element; at && at !== document.body; at = at.parentElement ?? undefined)
        at.toggleAttribute('data-stylelab-hover', on)
    else if (element instanceof HTMLInputElement) element.checked = on
    else if (element instanceof HTMLDetailsElement) element.open = on
  }

  /** What does not change while it moves: the rules for it, and the lists it has an entry in. */
  /** @type {Map<Animation, {rules: string[], lists: [string, string][]}>} */
  const facts = new Map()
  const LISTS = {
    animation:
      'name duration delay timing-function iteration-count direction fill-mode play-state composition timeline',
    transition: 'property duration delay timing-function behavior',
  }
  const factsOf = (/** @type {Animation} */ one) => {
    const { target, pseudoElement } = /** @type {KeyframeEffect} */ (one.effect)
    const element = /** @type {Element} */ (target)
    const kind = one instanceof CSSTransition ? 'transition' : 'animation'
    const style = getComputedStyle(element, pseudoElement)
    const fits = (/** @type {CSSStyleRule} */ { selectorText }) =>
      pseudoElement
        ? selectorText.includes(pseudoElement) &&
          element.matches(selectorText.replaceAll(pseudoElement, ''))
        : element.matches(selectorText)
    const sheet = styles.learner.sheet
    return {
      rules: [...(sheet?.cssRules ?? [])]
        .filter((rule) => rule instanceof CSSStyleRule)
        .filter(fits)
        .map((rule) => rule.selectorText)
        .slice(-20),
      lists: LISTS[kind]
        .split(' ')
        .map((name) => `${kind}-${name}`)
        .map((name) => /** @type {[string, string]} */ ([name, style.getPropertyValue(name)])),
    }
  }

  /** Everything from the start, and at rest. New in the page, elements have nothing to move from. */
  const begin = () => {
    const nodes = [...document.body.childNodes]
    const { scrollLeft: left, scrollTop: top } = document.documentElement
    press(false)
    document.body.replaceChildren()
    document.body.append(...nodes)
    document.documentElement.scrollTo({ left, top, behavior: 'instant' })
    // Asking makes the browser take in the first styles, which a transition starts from.
    document.getAnimations()
    press(true)
    held = document.getAnimations().filter((one) => {
      const target = one.effect instanceof KeyframeEffect && one.effect.target
      return target && document.documentElement.contains(target)
    })
    facts.clear()
    for (const one of held.slice(0, MAX_MOVES)) facts.set(one, factsOf(one))
    stopped = new Set(held.filter((one) => one.playState === 'paused'))
    for (const one of held) if (timed(one)) one.pause()
  }

  const place = (/** @type {number} */ time) => {
    // A transition that is over or was replaced is not there any more.
    const gone = held.some(
      (one) =>
        one.playState === 'idle' || (one instanceof CSSTransition && one.playState === 'finished'),
    )
    if (gone) begin()
    moment = Math.min(Math.max(0, time), lengthOf())
    for (const one of held)
      if (timed(one)) {
        one.pause()
        one.currentTime = moment
      }
  }

  const run = () => {
    playing = true
    origin = clock() - moment / speed
    for (const one of held)
      if (timed(one) && !stopped.has(one)) {
        one.playbackRate = speed
        // All with the same start, so that they stay together.
        one.startTime = origin
      }
    cancelAnimationFrame(next)
    next = requestAnimationFrame(follow)
  }

  const follow = () => {
    if (!playing) return
    moment = (clock() - origin) * speed
    const end = lengthOf()
    if (moment < end) {
      if (performance.now() - told > 50) tell()
      next = requestAnimationFrame(follow)
    } else if (loops && end > 0) {
      place(0)
      run()
    } else {
      playing = false
      moment = end
      for (const one of held)
        if (timed(one) && one.playState === 'running') {
          one.pause()
          one.currentTime = end
        }
      report()
    }
  }

  const move = (/** @type {any} */ message) => {
    if (!shown?.motion) return
    if (playing) moment = (clock() - origin) * speed
    playing = false
    loops = message.loop === true
    if (message.speed > 0 && message.speed <= 10) speed = message.speed
    place(typeof message.at === 'number' ? message.at : moment)
    if (message.playing === true) {
      if (moment >= lengthOf()) place(0)
      run()
    }
    report()
  }

  const NOT_STYLES = ['offset', 'computedOffset', 'easing', 'composite']
  const describeMove = (/** @type {Animation} */ one) => {
    const effect = /** @type {KeyframeEffect} */ (one.effect)
    const { progress, currentIteration } = effect.getComputedTiming()
    const style = getComputedStyle(/** @type {Element} */ (effect.target), effect.pseudoElement)
    const property = one instanceof CSSTransition ? one.transitionProperty : undefined
    const names = property
      ? [property]
      : [...new Set(effect.getKeyframes().flatMap(Object.keys))]
          .filter((name) => !NOT_STYLES.includes(name))
          .map((name) => name.replace(/[A-Z]/g, (big) => `-${big.toLowerCase()}`))
          .sort()
    return {
      path: pathOf(/** @type {Element} */ (effect.target)),
      pseudo: effect.pseudoElement ?? '',
      kind: property ? 'transition' : 'animation',
      name: property ?? (one instanceof CSSAnimation ? one.animationName : ''),
      scrolls: !timed(one),
      stopped: stopped.has(one),
      ...timingOf(one),
      ...facts.get(one),
      progress: finite(progress),
      round: finite(currentIteration),
      values: names.slice(0, 6).map((name) => [name, style.getPropertyValue(name).slice(0, 200)]),
    }
  }

  /** The browser moves what follows scrolling later than the scroll event, but before this. */
  const afterScroll = () => {
    if (shown?.motion && held.some((one) => !timed(one))) requestAnimationFrame(report)
  }

  const tell = () => {
    told = performance.now()
    const root = document.documentElement
    port?.postMessage({
      type: 'moved',
      playing,
      at: round(moment),
      length: round(lengthOf()),
      scroll: { at: round(scrollY), most: Math.max(0, root.scrollHeight - root.clientHeight) },
      moves: held.slice(0, MAX_MOVES).map(describeMove),
    })
  }

  const report = () => {
    if (!port || !shown) return
    const selected = elementAt(shown.selected) ?? query(shown.target)
    const target = shown.follow ? selected : query(shown.target)
    const chosen = selected ? measure(selected) : null
    const holds = (/** @type {Element} */ element) => isFlex(element) || isGrid(element)
    const container = selected && (holds(selected) ? selected : containerOf(selected))
    const flex = container && shown.xray === 'items' && isFlex(container) ? flexOf(container) : null
    const grid = container && shown.xray === 'items' && isGrid(container) ? gridOf(container) : null
    const parentBox = target && containerOf(target)
    const itemOf = parentBox && isFlex(parentBox) ? parentBox : undefined
    const cells =
      target && (isGrid(target) ? target : parentBox && isGrid(parentBox) ? parentBox : null)
    const parent = target?.parentElement
    const next = target?.nextElementSibling
    const all = [...document.body.querySelectorAll('*')].filter(
      (element) => element.localName !== 'style',
    )
    const seen = (selected && shown.xray && lens?.[shown.xray]?.(selected)) || null
    const picked = shown.pick && pickedBy(shown.pick, all.slice(0, MAX_ELEMENTS))
    port.postMessage({
      type: 'measured',
      id: shown.id,
      width: innerWidth,
      height: innerHeight,
      scroll: { x: round(scrollX), y: round(scrollY) },
      removed: [...new Set(removed)].slice(0, 20),
      elements: all.slice(0, MAX_ELEMENTS).map((element) => ({
        path: pathOf(element),
        tag: element.localName,
        className: (element.getAttribute('class') ?? '').slice(0, 80),
        text: (element.childElementCount ? '' : (element.textContent ?? '')).trim().slice(0, 40),
      })),
      target: target === selected ? chosen : target ? measure(target) : null,
      available: parent ? innerWidthOf(parent) : 0,
      start: parent ? innerLeftOf(parent) : 0,
      next: next ? { ...rectOf(next), margin: marginOf(next) } : null,
      selected: chosen,
      overridden: target ? overridden(target) : [],
      emptyPercentage: target ? emptyPercentage(target) : false,
      container: container ? pathOf(container) : null,
      layout: container ? (isGrid(container) ? 'grid' : 'flex') : null,
      flex,
      grid,
      lens: seen && { ...seen.data, view: shown.xray },
      targetGrid:
        !cells || !shown.around ? null : cells === container && grid ? grid : gridOf(cells),
      itemOf: itemOf ? pathOf(itemOf) : null,
      around:
        !itemOf || !shown.around ? null : itemOf === container && flex ? flex : flexOf(itemOf),
      rules: target && shown.follow ? rulesFor(target).slice(-MAX_ELEMENTS).map(describe) : [],
      inside: parentBox ? (isGrid(parentBox) ? 'grid' : 'flex') : null,
      hasText: target ? [...target.childNodes].some(isWords) : false,
      queries: shown.queries ? answers() : undefined,
      kept: shown.language === 'kept' ? keptOf() : undefined,
      typed: shown.language === 'stages' && target ? typedOf(target) : undefined,
      picked,
      // From the top of the page, so that they stay the same while it scrolls.
      rects: shown.all
        ? all.slice(0, MAX_ELEMENTS).map((element) => {
            const rect = rectOf(element)
            return { ...rect, x: round(rect.x + scrollX), y: round(rect.y + scrollY) }
          })
        : undefined,
    })
    if (shown.motion) tell()
    number()
    // Drawn last: a change between two measurements would make the browser lay out the page again.
    // Only numbers, names from our two files and escaped names go into this HTML.
    // An element without a box, as with display: none, has nothing to draw around, and one that moves
    // would leave its outline behind.
    overlay.innerHTML =
      (shown.xray ? '' : marksOf(picked?.paths ?? [])) +
      (!chosen ||
      (picked && !shown.selected && !shown.xray) ||
      playing ||
      chosen.undrawable === 'none'
        ? ''
        : flex
          ? flexRay(flex)
          : grid
            ? gridRay(grid)
            : (shown.xray === 'box' || (shown.xray === 'items' && !container)) && !chosen.undrawable
              ? xray(chosen)
              : seen?.html ||
                [`solid #fff`, `dashed ${OUTLINE}`]
                  .map(
                    (line) =>
                      `<div style="${at(around(chosen.rect, [4, 4, 4, 4]))}border:1.5px ${line}"></div>`,
                  )
                  .join(''))
  }

  /** Every element that is picked, with the number that the list beside the preview gives it. */
  const marksOf = (/** @type {string[]} */ paths) =>
    paths
      .map((path, index) => {
        const element = elementAt(path)
        if (!element || undrawable(element) === 'none') return ''
        const rect = rectOf(element)
        const name = `${index + 1}`
        // Beside the box where there is room, so that it does not cover the text.
        const half = widthOf(name) / 2
        return `<div style="${at(rect)}${EDGE}"></div>${label(Math.max(half, rect.x - half - 4), rect.y + Math.min(12, rect.height / 2), OUTLINE, name)}`
      })
      .join('')

  const hover = (/** @type {Element | undefined} */ element) => {
    if (!element || undrawable(element) === 'none') return void (hovered.innerHTML = '')
    const rect = rectOf(element)
    const name = [element.localName, ...element.classList].join('.').slice(0, 40)
    const middle = Math.min(innerWidth - widthOf(name) / 2, rect.x + widthOf(name) / 2)
    const above = rect.y > 16 ? rect.y - 8 : Math.min(innerHeight - 8, rect.y + rect.height + 8)
    hovered.innerHTML = `<div style="${at(rect)}${EDGE}background:${OUTLINE}1f"></div>${label(Math.max(widthOf(name) / 2, middle), above, OUTLINE, escape(name))}`
  }

  const isText = (/** @type {unknown} */ value) => typeof value === 'string'
  const isShow = (/** @type {any} */ message) =>
    message?.type === 'show' &&
    Number.isInteger(message.id) &&
    [message.base, message.html, message.css, message.target].every(isText) &&
    (message.xray === null || isText(message.xray)) &&
    [undefined, 'select', 'use'].includes(message.clicks) &&
    typeof message.around === 'boolean' &&
    (message.hidden === undefined ||
      (Array.isArray(message.hidden) && message.hidden.every(isText))) &&
    Array.isArray(message.properties) &&
    message.properties.every(isText) &&
    (message.pick === undefined ||
      (Array.isArray(message.pick) && message.pick.length > 0 && message.pick.every(isText))) &&
    (message.motion === undefined || isText(message.motion.on)) &&
    Array.isArray(message.declarations) &&
    message.declarations.every((/** @type {any} */ one) => isText(one?.name) && isText(one?.value))

  // Every message holds everything that should be on screen, so a lost or repeated one does no harm.
  // Unchanged HTML stays in place: changing a style never rebuilds the page.
  const show = (/** @type {any} */ message) => {
    if (!isShow(message)) return
    const previous = shown
    shown = message
    const rules = (message.hidden ?? [])
      .map((/** @type {string} */ name) => `[data-part="${CSS.escape(name)}"]{display:none}`)
      .join('')
    if (hiding.textContent !== rules) hiding.textContent = rules
    if (styles.base.textContent !== message.base) styles.base.textContent = message.base
    hover(undefined)
    if (previous?.html !== message.html) setHtml(message.html)
    if (styles.learner.textContent !== message.css) styles.learner.textContent = message.css
    const parts = ['base', 'html', 'css']
    if (message.motion && parts.some((part) => previous?.[part] !== message[part])) {
      // A change of the CSS does not reach a transition that has started, so all of them start again.
      const on = playing
      if (on) moment = (clock() - origin) * speed
      playing = false
      begin()
      place(moment)
      if (on) run()
    }
    report()
  }

  /** Starts from the beginning, with a box ticked, or takes the tick away again. */
  const play = (/** @type {any} */ { press, on }) => {
    if (!shown || !isText(press)) return
    if (on) setHtml(shown.html)
    // The browser has to know the first styles before it can move away from them.
    report()
    const box = query(press)
    if (box instanceof HTMLInputElement) box.checked = on === true
    report()
  }

  const scroll = (/** @type {any} */ { x, y }) => {
    const root = document.documentElement
    root.scrollTo({ left: Number(x), top: Number(y), behavior: 'instant' })
    restored.set(root, [root.scrollLeft, root.scrollTop])
    report()
    afterScroll()
  }

  // Nothing in a preview may navigate. Keyboard activation of a link is a click as well.
  const stop = (/** @type {Event} */ event) => {
    const link = event
      .composedPath()
      .some((at) => at instanceof Element && /^(a|area)$/.test(at.localName))
    if (event.type === 'mousedown' ? shown?.clicks === 'select' : link || event.type === 'submit')
      event.preventDefault()
    if (event.type === 'click' && shown?.clicks === 'select') event.preventDefault()
  }
  // Preventing mousedown keeps a list closed while its element is being selected.
  for (const type of ['click', 'auxclick', 'submit', 'dragstart', 'mousedown'])
    addEventListener(type, stop, true)
  addEventListener(
    'click',
    (event) => {
      const { target } = event
      if (shown?.clicks !== 'use' && target instanceof Element && document.body.contains(target))
        port?.postMessage({ type: 'picked', path: pathOf(target) })
    },
    true,
  )
  addEventListener('pointerover', (event) => {
    let target
    try {
      target = event.target
    } catch {
      // Firefox still reports the pointer to a page that is being left, but keeps the event closed.
      return
    }
    if (shown?.clicks === 'select' && target instanceof Element && target !== document.body)
      hover(document.body.contains(target) ? target : undefined)
  })
  document.documentElement.addEventListener('pointerleave', () => hover(undefined))

  addEventListener('message', (event) => {
    if (port || event.source !== parent || event.data !== 'stylelab:port' || !event.ports[0]) return
    port = event.ports[0]
    port.onmessage = ({ data }) => {
      if (data?.type === 'hover') hover(elementAt(data.path))
      else if (data?.type === 'play') play(data)
      else if (data?.type === 'move') move(data)
      else if (data?.type === 'scroll') scroll(data)
      else if (data?.type === 'lens') install(data.code)
      else if (data?.type === 'differing' && Array.isArray(data.paths)) {
        differing = data.paths
        number()
      } else show(data)
    }
  })

  addEventListener('DOMContentLoaded', () => {
    document.documentElement.append(host)
    host.showPopover()
    new ResizeObserver(report).observe(document.documentElement)
    // The observer does not see a change of the height alone, such as when the code panel opens.
    addEventListener('resize', report)
    addEventListener(
      'scroll',
      ({ target }) => {
        const at = target === document ? document.documentElement : target
        const [left, top] = restored.get(at) ?? []
        restored.delete(at)
        hover(undefined)
        const still = at instanceof Element && at.scrollLeft === left && at.scrollTop === top
        if (still) return
        report()
        afterScroll()
        // Only when somebody scrolled here, so that two pages never keep moving each other.
        if (target === document && shown?.all)
          port?.postMessage({ type: 'scrolled', x: round(scrollX), y: round(scrollY) })
      },
      { capture: true, passive: true },
    )
    addEventListener('transitionend', report, true)
    addEventListener('animationend', report, true)
    // Those that somebody starts by using the page have the same speed.
    for (const type of ['transitionrun', 'animationstart'])
      addEventListener(
        type,
        () => {
          if (shown?.motion && speed !== 1)
            for (const one of document.getAnimations())
              if (timed(one) && !held.includes(one)) one.playbackRate = speed
        },
        true,
      )
    // Using a component changes it without a change to its code: a menu opens, a box is ticked.
    for (const type of ['toggle', 'close', 'change', 'input', 'focusin', 'focusout'])
      addEventListener(
        type,
        ({ target }) => {
          if (target === host || !(shown?.follow || shown?.all)) return
          // What is opened last lies on top, so the outline has to be opened again.
          if (document.body.querySelector(':modal, :popover-open')) {
            host.hidePopover()
            host.showPopover()
          }
          report()
        },
        true,
      )
    // Pictures get their size when they arrive. Their load event never reaches the window.
    // A style element loads again whenever its text changes, and show() has reported that already.
    document.addEventListener(
      'load',
      ({ target }) => {
        if (!(target instanceof HTMLStyleElement)) report()
      },
      true,
    )
    parent.postMessage('stylelab:ready', '*')
  })
})()
