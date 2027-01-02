'use client'

import { Button } from '@/components/ui/button'
import type { Lesson } from '@/content/lessons'
import { useBench, useSource } from '../context'

/** Changes to try with one press. What is said is always about the one in the preview now. */
export function Tries({ tries }: { tries: NonNullable<Lesson['tries']> }) {
  const { store } = useBench()
  const { css } = useSource()
  const shown = tries.find((one) => one.css === css)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {tries.map((one) => (
          <Button key={one.title} onPress={() => store.getState().edit({ css: one.css })}>
            {one.title}
          </Button>
        ))}
      </div>
      <p role="status">{shown ? shown.text : 'Each button puts other CSS into the preview.'}</p>
    </div>
  )
}
