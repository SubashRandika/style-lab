/** A sample of a pattern in the preview, so that nobody has to tell the parts apart by colour. */
export const Swatch = ({ color, pattern }: { color: string; pattern?: string }) => (
  <span
    aria-hidden
    className={`mr-2 inline-block size-3 border border-current align-[-1px] ${color}`}
    style={{ background: pattern }}
  />
)

export const Value = ({ children }: { children: string | number }) => (
  <span className="font-mono text-measure">{children}</span>
)
