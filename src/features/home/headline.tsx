'use client'

import { useEffect, useRef, useState } from 'react'
import { Picture } from '@/components/ui/picture'
import { ValueTiles, type Tile } from '@/components/ui/value-tiles'
import { distances, freeOnFirstLine } from './free-space'

const WORDS = ['See', 'what', 'CSS', 'really', 'does']
const MAX_GAP = 64

type Measured = { free: number; lines: { left: number; width: number; middle: number }[] }

const Value = ({ children }: { children: string }) => (
  <span className="rounded-control bg-accent px-1.5 py-0.5 text-on-accent">{children}</span>
)

/** The title of the home page is a real flex container. Every number comes from the browser. */
export function Headline({ values }: { values: readonly Tile[] }) {
  const box = useRef<HTMLHeadingElement>(null)
  const [justify, setJustify] = useState('space-between')
  // As typed, so that the field can be empty for a moment.
  const [typed, setTyped] = useState('16')
  const gap = Math.min(MAX_GAP, Math.max(0, Math.round(Number(typed)) || 0))
  const [measured, setMeasured] = useState<Measured>()

  useEffect(() => {
    const element = box.current!
    const measure = () => {
      const edge = element.getBoundingClientRect()
      const words = [...element.children].map((word) => word.getBoundingClientRect())
      setMeasured({
        free: freeOnFirstLine(edge, words, gap),
        lines: distances(edge, words).map(({ left, right, top }) => ({
          left: left - edge.left,
          width: right - left,
          middle: top - edge.top + words[0]!.height / 2,
        })),
      })
    }
    // It reports once at the start, and again when the window or the font changes a size.
    const observer = new ResizeObserver(measure)
    for (const one of [element, ...element.children]) observer.observe(one)
    return () => observer.disconnect()
  }, [justify, gap])

  return (
    <div className="flex flex-col gap-5">
      <div className="panel paper px-4 py-7 sm:px-10 sm:py-14">
        <div className="relative">
          <h1
            ref={box}
            style={{ justifyContent: justify, gap }}
            className="headline flex flex-wrap text-headline font-bold"
          >
            {WORDS.map((word, index) => (
              <span
                key={word}
                className={`rounded-paper px-[0.18em] pb-[0.1em] ${word === 'CSS' ? 'bg-accent text-on-accent' : 'bg-surface-2'}`}
              >
                {index > 0 && ' '}
                {word}
              </span>
            ))}
          </h1>
          <div aria-hidden className="pointer-events-none absolute inset-0 text-measure">
            {measured?.lines.map(({ left, width, middle }) => (
              <span
                key={`${left} ${middle}`}
                style={{ left, width, top: middle }}
                className="absolute flex h-3 -translate-y-1/2 items-center border-x-2 border-measure before:h-0.5 before:flex-1 before:bg-measure after:h-0.5 after:flex-1 after:bg-measure"
              >
                {width >= 44 && (
                  <span className="px-1 font-mono text-label font-medium">{Math.round(width)}</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="panel flex flex-col gap-4 rounded-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p role="group" aria-label="The rule of the headline" className="font-mono leading-8">
            .headline {'{ '}
            <span className="sm:whitespace-nowrap">
              justify-content: <Value>{justify}</Value>;
            </span>{' '}
            <span className="whitespace-nowrap">
              gap: <Value>{`${gap}px`}</Value>;
            </span>
            {' }'}
          </p>
          <p>
            <span data-testid="free" className="inline-block min-w-[7ch] font-mono text-measure">
              {measured && `${Math.round(measured.free * 10) / 10}px`}
            </span>{' '}
            is left over on the first line.
          </p>
        </div>
        <ValueTiles
          label="justify-content"
          options={values}
          value={justify}
          onChange={setJustify}
          picture={(value) => <Picture property="justify-content" value={value} layout="flex" />}
        />
        <div className="flex items-center gap-4">
          <code aria-hidden>gap</code>
          <input
            type="range"
            aria-label="gap"
            min={0}
            max={MAX_GAP}
            value={gap}
            onChange={(event) => setTyped(event.target.value)}
            className="h-8 min-w-0 max-w-md flex-1 cursor-pointer accent-fg pointer-coarse:h-11"
          />
          <span className="flex items-center gap-1.5 font-mono">
            <input
              type="number"
              aria-label="gap, exact value"
              min={0}
              max={MAX_GAP}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onBlur={() => setTyped(String(gap))}
              className="min-h-8 w-18 rounded-control border border-control bg-bg px-2 hover:border-fg-2 pointer-coarse:min-h-11"
            />
            px
          </span>
        </div>
      </div>
    </div>
  )
}
