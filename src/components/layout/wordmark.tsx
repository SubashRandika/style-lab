/** Three nested boxes: a measured outline, an element, and the part you can change. */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 text-lesson font-semibold">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
        <rect
          x="1"
          y="1"
          width="20"
          height="20"
          className="stroke-measure"
          strokeDasharray="2.5 2.5"
        />
        <rect x="5" y="5" width="12" height="12" className="stroke-fg" strokeWidth="1.5" />
        <rect x="9" y="9" width="4" height="4" className="fill-accent" />
      </svg>
      StyleLab
    </span>
  )
}
