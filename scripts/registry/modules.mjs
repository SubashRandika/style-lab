// Decides which module teaches each feature. The first matching rule wins, and a feature that
// matches none stops the generator. Logical properties stay with their physical versions.

const names = (list) => {
  const set = new Set(list.trim().split(/\s+/))
  return (name) => set.has(name)
}
const like = (pattern) => (name) => pattern.test(name)

// Vendor prefixes are removed first, so -webkit-mask-size follows mask-size.
const properties = [
  ['typography', like(/^(overflow-wrap|text-overflow|line-clamp)/)],
  [
    'engineering',
    names(
      'border-collapse border-spacing border-horizontal-spacing border-vertical-spacing caption-side empty-cells table-layout',
    ),
  ],
  [
    'engineering',
    like(
      /^(list-style|contain$|contain-intrinsic|content-visibility|will-change|page$|color-adjust|print-color-adjust|zoom$)/,
    ),
  ],
  [
    'engineering', // SVG
    names(`buffered-rendering clip-rule color-interpolation color-interpolation-filters
      color-rendering cx cy d fill fill-opacity fill-rule flood-color flood-opacity lighting-color
      marker marker-end marker-mid marker-start paint-order path-length r rx ry shape-rendering
      stop-color stop-opacity stroke stroke-color stroke-dasharray stroke-dashoffset
      stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width vector-effect
      x y mask-type`),
  ],
  ['modern-css', like(/^(content$|quotes$|counter-|custom-property$|link-parameters$)/)],
  ['cascade', names('all')],
  ['colors', names('color dynamic-range-limit')],
  [
    'multi-column',
    like(
      /^(columns$|column-(?!gap$)|row-rule|rule|break-|page-break-|orphans$|widows$|box-decoration-break$)/,
    ),
  ],
  ['grid', like(/^(grid|fit-tolerance$|justify-(items|self)$|place-(items|self)$)/)],
  [
    'flexbox',
    like(
      /^(flex|order$|align-|justify-content$|place-content$|gap$|row-gap$|column-gap$|box-(align|direction|flex|flex-group|lines|ordinal-group|orient|pack)$)/,
    ),
  ],
  ['backgrounds', like(/^background/)],
  ['borders', like(/^(border|outline|corner|box-shadow$)/)],
  [
    'box-model',
    like(
      /^(margin|padding|box-sizing$|aspect-ratio$|interpolate-size$|(logical|min-logical|max-logical)-(width|height)$|((min|max)-)?(width|height|size|inline-size|block-size)$)/,
    ),
  ],
  [
    'positioning',
    like(/^(position|top$|right$|bottom$|left$|inset|z-index$|isolation$|overlay$|anchor-)/),
  ],
  ['responsive', like(/^container/)],
  ['images', like(/^(object-|image-|frame-sizing$|force-broken-image-icon$)/)],
  [
    'effects',
    like(/^(opacity$|filter$|backdrop-filter$|mix-blend-mode$|clip|mask|shape-|box-reflect$)/),
  ],
  [
    'transforms',
    like(/^(transform|rotate$|scale$|translate$|perspective|backface-visibility$|offset)/),
  ],
  [
    'animations',
    like(
      /^(animation|transition|view-transition|scroll-timeline|view-timeline|timeline-|trigger-scope$)/,
    ),
  ],
  ['scrolling', like(/^(overflow|scroll|overscroll)/)],
  [
    'interaction',
    like(
      /^(cursor|pointer-events$|user-|touch-|tap-highlight|appearance$|accent-color$|caret|resize$|interactivity$|interest-|field-sizing$|window-drag$|app-region$|ime-mode$|orient$)/,
    ),
  ],
  [
    'internationalization',
    like(
      /^(writing-mode$|direction$|unicode-bidi$|text-orientation$|text-combine|glyph-orientation|ruby-|color-scheme$|forced-color-adjust$|text-size-adjust$|text-zoom$|rtl-ordering$|locale$|reading-|speak)/,
    ),
  ],
  ['display', like(/^(display$|visibility$|float|clear$)/)],
  [
    'typography',
    like(
      /^(font|text|letter-|word-|white-space|line-|vertical-align$|baseline-|alignment-baseline$|dominant-baseline$|initial-letter$|hyphen|tab-size$|hanging-|wrap-|math-|nbsp-mode$|block-ellipsis$|continue$|max-lines$)/,
    ),
  ],
]

const selectors = [
  ['animations', like(/^(view-transition|active-view-transition)/)],
  [
    'scrolling',
    like(/^(scroll-|column$|target-(current|before|after)$|overscroll-|scrollbar|resizer$)/),
  ],
  ['engineering', like(/^(first$|left$|right$|host|slotted$|has-slotted$|part$|state$|defined$)/)],
  ['internationalization', names('lang dir')],
  [
    'interaction',
    like(
      /^(hover|active|focus|disabled|enabled|checked|checkmark|indeterminate|valid|invalid|required|optional|placeholder|user-|target$|default$|in-range|out-of-range|read-|autofill|open$|modal$|popover-open|fullscreen|picture-in-picture|interest-|picker|file-selector|field-content|details-content|link$|visited|any-link|navigation-source|buffering|muted|paused|playing|seeking|stalled|volume-locked|cue|past$|future$|xr-overlay|color-swatch|meter-|progress-|range-|inner-spin|search-(cancel|results)|slider-|window-inactive)/,
    ),
  ],
  ['selectors', () => true],
]

const atRules = [
  ['fundamentals', names('import charset namespace')],
  ['cascade', names('layer scope')],
  ['typography', like(/^font-/)],
  ['animations', names('keyframes view-transition starting-style')],
  ['responsive', names('media container custom-media')],
  ['positioning', names('position-try')],
  ['modern-css', names('property supports function mixin apply contents private counter-style')],
  ['engineering', names('page document viewport')],
]

const types = [
  ['cascade', names('global_keywords')],
  ['colors', names('color dynamic-range-limit-mix')],
  ['backgrounds', names('gradient position')],
  ['images', names('image image-rect')],
  ['effects', names('basic-shape shape blend-mode filter-function')],
  ['transforms', names('transform-function ray')],
  ['animations', names('easing-function timeline-range-name')],
  ['positioning', names('anchor anchor-size')],
  ['grid', names('flex')],
  ['borders', names('superellipse corner-shape-value line-style line-width')],
  ['typography', names('text-edge')],
  ['scrolling', names('overflow')],
  [
    'modern-css',
    names(`if inherit type ident dashed-function param random random-item sibling-count
      sibling-index counter counters`),
  ],
  [
    'units',
    names(`abs acos angle angle-percentage asin atan atan2 attr calc calc-keyword calc-mix
      calc-size clamp cos dimension env exp hypot integer length length-percentage log max min mod
      number percentage pow progress ratio rem resolution round sign sin sqrt string tan time url
      var`),
  ],
]

const rules = {
  property: properties,
  selector: selectors,
  'at-rule': atRules,
  type: types,
  function: types,
}

export function moduleFor(kind, key) {
  const name = key.replace(/^-(webkit|moz|ms|o)-/, '')
  return rules[kind].find(([, matches]) => matches(name))?.[0]
}
