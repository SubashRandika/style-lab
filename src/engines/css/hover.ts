// A script cannot put the pointer on an element. So the copy of the CSS that the preview gets has a
// second way to be true beside :hover: a mark that the preview sets. It has the same weight as :hover.

const MARK = '[data-stylelab-hover]'

export const holdHover = (css: string) =>
  css.replace(
    /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|:hover\b/g,
    (found) => (found === ':hover' ? `:is(:hover, ${MARK})` : found),
  )

/** A selector from the preview as it is in the code of the learner. */
export const writtenHover = (selector: string) =>
  selector.replace(/:is\(:hover,\s*\[data-stylelab-hover\]\)/g, ':hover')
