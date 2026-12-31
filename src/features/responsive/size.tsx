'use client'

import { RotateCw } from 'lucide-react'
import { createContext, use, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'

export type Size = { width: number; height: number }
/** Smaller than this nobody can read a phone. What is too high for the space scrolls instead. */
const READABLE = 0.75
export const LIMITS = { least: 240, width: 2560, height: 2000 }

/** Common sizes of a page in CSS pixels, not of one product. */
const devices = [
  { value: '360x640', label: 'Small phone, 360 × 640' },
  { value: '390x844', label: 'Phone, 390 × 844' },
  { value: '768x1024', label: 'Tablet, 768 × 1024' },
  { value: '1280x800', label: 'Laptop, 1280 × 800' },
  { value: '1920x1080', label: 'Desktop, 1920 × 1080' },
]

type Sized = {
  size: Size
  setSize: (size: Size) => void
  /** How large it is drawn, compared with its real size. */
  scale: number
  setScale: (scale: number) => void
}
export const SizeContext = createContext<Sized | null>(null)
export const useSize = () => use(SizeContext)!

/** The page has its real size, so the browser answers its queries, and is then drawn to fit. */
export function Around({ children }: { children: ReactNode }) {
  const { size, setScale } = useSize()
  const { width, height } = size
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<Size>()
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      setRoom({ width, height })
    })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  const scale = room ? Math.min(1, room.width / width, Math.max(room.height / height, READABLE)) : 1
  const scrolls = room !== undefined && height * scale > room.height + 1
  useLayoutEffect(() => setScale(scale), [scale, setScale])
  return (
    // The room is measured outside of what scrolls, or its scrollbar would change it.
    <div ref={box} className="absolute inset-0">
      <div
        role={scrolls ? 'group' : undefined}
        aria-label={scrolls ? 'The page, scrolls' : undefined}
        tabIndex={scrolls ? 0 : undefined}
        className="size-full overflow-x-clip overflow-y-auto"
      >
        <div
          className="mx-auto overflow-clip"
          style={{ width: width * scale, height: height * scale }}
        >
          <div className="origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export function SizeBar() {
  const { size, setSize, scale } = useSize()
  const { width, height } = size
  const now = `${width}x${height}`
  const turned = `${height}x${width}`
  const device = devices.find(({ value }) => value === now || value === turned)
  return (
    <>
      <Select
        label="Page size"
        hideLabel
        value={device?.value ?? 'own'}
        options={[
          ...devices,
          ...(device ? [] : [{ value: 'own', label: `Your own, ${width} × ${height}` }]),
        ]}
        onChange={(value) => {
          const [width, height] = value.split('x').map(Number)
          if (height) setSize({ width: width!, height })
        }}
      />
      <Button
        onPress={() =>
          setSize({
            width: Math.min(height, LIMITS.width),
            height: Math.min(width, LIMITS.height),
          })
        }
      >
        <RotateCw size={16} aria-hidden />
        Turn
      </Button>
      <p className="whitespace-nowrap text-fg-2">
        {width > height ? 'Landscape' : 'Portrait'}
        {scale < 1 && `, drawn at ${Math.round(scale * 100)}%`}
      </p>
    </>
  )
}
