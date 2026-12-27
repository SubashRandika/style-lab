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
  /** The accent colour of the light theme, because example pages are light. */
  const OUTLINE = '#4f46e5'

  /** @type {MessagePort | undefined} */
  let port
  /** @type {any} */
  let shown
  /** @type {string[]} */
  let removed = []

  const styles = { base: document.createElement('style'), learner: document.createElement('style') }
  document.head.append(styles.base, styles.learner)

  // The selection outline sits in the top layer and in a closed shadow root, and its own styles are
  // inline and important, so learner CSS can neither move nor restyle it.
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.popover = 'manual'
  host.style.cssText =
    'all:initial!important;position:fixed!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;pointer-events:none!important;overflow:hidden!important;background:none!important;border:0!important'
  const outline = document.createElement('div')
  host.attachShadow({ mode: 'closed' }).append(outline)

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
  const SIDES = ['top', 'right', 'bottom', 'left']

  /** @param {Element} element */
  const measure = (element) => {
    const computed = getComputedStyle(element)
    const side = (/** @type {string} */ name, end = '') =>
      SIDES.map((which) =>
        round(parseFloat(computed.getPropertyValue(`${name}-${which}${end}`)) || 0),
      )
    return {
      path: pathOf(element),
      rect: rectOf(element),
      margin: side('margin'),
      border: side('border', '-width'),
      padding: side('padding'),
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
      items: children(element)
        .filter((child) => {
          const { display, position } = getComputedStyle(child)
          return display !== 'none' && position !== 'absolute' && position !== 'fixed'
        })
        .slice(0, MAX_ELEMENTS)
        .map((child) => {
          const style = getComputedStyle(child)
          return {
            ...rectOf(child),
            margin: SIDES.map((which) =>
              round(parseFloat(style.getPropertyValue(`margin-${which}`)) || 0),
            ),
          }
        }),
    }
  }

  /**
   * Whether another rule beats the learner's value. The browser decides: the value is forced for a
   * moment, and a different result means it was not winning before.
   */
  const overridden = (/** @type {Element} */ element) => {
    if (!(element instanceof HTMLElement || element instanceof SVGElement)) return []
    return shown.declarations.flatMap((/** @type {{name: string, value: string}} */ one) => {
      const rivals = rulesFor(element).filter((rule) => rule.style.getPropertyValue(one.name))
      const inline = element.style.getPropertyValue(one.name)
      if (rivals.length < 2 && !inline) return []
      const before = getComputedStyle(element).getPropertyValue(one.name)
      const attribute = element.getAttribute('style')
      element.style.setProperty(one.name, one.value, 'important')
      const forced = getComputedStyle(element).getPropertyValue(one.name)
      if (attribute === null) element.removeAttribute('style')
      else element.setAttribute('style', attribute)
      if (forced === before) return []
      const rival = rivals.findLast((rule) => rule.selectorText !== shown.target)
      return [{ name: one.name, by: inline ? 'style' : (rival?.selectorText ?? '') }]
    })
  }

  /** @returns {CSSStyleRule[]} */
  const rulesFor = (/** @type {Element} */ element) => {
    /** @type {CSSStyleRule[]} */
    const found = []
    const visit = (/** @type {CSSRuleList} */ rules) => {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule && element.matches(rule.selectorText)) found.push(rule)
        if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue
        if ('cssRules' in rule && !(rule instanceof CSSStyleRule))
          visit(/** @type {CSSGroupingRule} */ (rule).cssRules)
      }
    }
    for (const { sheet } of [styles.base, styles.learner]) if (sheet) visit(sheet.cssRules)
    return found
  }

  const report = () => {
    if (!port || !shown) return
    const target = query(shown.target)
    const selected = elementAt(shown.selected) ?? target
    // An element without a box, as with display: none, has nothing to draw around.
    const box = selected?.getClientRects().length ? selected.getBoundingClientRect() : undefined
    outline.style.cssText = box
      ? `position:absolute;box-sizing:border-box;border:1.5px dashed ${OUTLINE};left:${box.left - 4}px;top:${box.top - 4}px;width:${box.width + 8}px;height:${box.height + 8}px`
      : 'display:none'
    const all = [...document.body.querySelectorAll('*')].filter(
      (element) => element.localName !== 'style',
    )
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
      target: target ? measure(target) : null,
      available: target?.parentElement ? innerWidthOf(target.parentElement) : 0,
      next: target?.nextElementSibling ? rectOf(target.nextElementSibling) : null,
      selected: selected ? measure(selected) : null,
      overridden: target ? overridden(target) : [],
    })
  }

  const isText = (/** @type {unknown} */ value) => typeof value === 'string'
  const isShow = (/** @type {any} */ message) =>
    message?.type === 'show' &&
    Number.isInteger(message.id) &&
    [message.base, message.html, message.css, message.target].every(isText) &&
    Array.isArray(message.properties) &&
    message.properties.every(isText) &&
    Array.isArray(message.declarations) &&
    message.declarations.every((/** @type {any} */ one) => isText(one?.name) && isText(one?.value))

  // Every message holds everything that should be on screen, so a lost or repeated one does no harm.
  // Unchanged HTML stays in place: changing a style never rebuilds the page.
  const show = (/** @type {any} */ message) => {
    if (!isShow(message)) return
    const previous = shown
    shown = message
    if (styles.base.textContent !== message.base) styles.base.textContent = message.base
    if (previous?.html !== message.html) setHtml(message.html)
    if (styles.learner.textContent !== message.css) styles.learner.textContent = message.css
    report()
  }

  // Nothing in a preview may navigate. Keyboard activation of a link is a click as well.
  const stop = (/** @type {Event} */ event) => {
    const link = event
      .composedPath()
      .some((at) => at instanceof Element && /^(a|area)$/.test(at.localName))
    if (link || event.type === 'submit') event.preventDefault()
  }
  for (const type of ['click', 'auxclick', 'submit', 'dragstart'])
    addEventListener(type, stop, true)
  addEventListener(
    'click',
    (event) => {
      if (event.target instanceof Element && event.target !== document.documentElement)
        port?.postMessage({ type: 'picked', path: pathOf(event.target) })
    },
    true,
  )

  addEventListener('message', (event) => {
    if (port || event.source !== parent || event.data !== 'stylelab:port' || !event.ports[0]) return
    port = event.ports[0]
    port.onmessage = ({ data }) => show(data)
  })

  addEventListener('DOMContentLoaded', () => {
    document.documentElement.append(host)
    host.showPopover()
    new ResizeObserver(report).observe(document.documentElement)
    addEventListener('scroll', report, { capture: true, passive: true })
    addEventListener('transitionend', report, true)
    parent.postMessage('stylelab:ready', '*')
  })
})()
