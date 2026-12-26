export type FactRow = { name: string; value: string; code?: boolean }

/** Facts from the registry. The values are the sources' own words. */
export function FactList({ rows }: { rows: FactRow[] }) {
  return (
    <dl className="flex flex-col gap-3">
      {rows.map(({ name, value, code }) => (
        <div key={name}>
          <dt className="font-medium">{name}</dt>
          <dd className={`wrap-anywhere text-fg-2 ${code ? 'font-mono' : ''}`}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
