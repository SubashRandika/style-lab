/** A selection around the part you can change. */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-[1.3125rem] font-bold">
      <svg width="24" height="24" viewBox="0 0 26 26" fill="none" aria-hidden>
        <path
          d="M1.5 1.5h23v23h-23z"
          className="stroke-current"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <path d="M8 8h10v10H8z" className="fill-accent" />
      </svg>
      StyleLab
    </span>
  )
}
