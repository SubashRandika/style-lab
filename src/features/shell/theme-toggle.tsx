'use client'

import { Contrast } from 'lucide-react'
import { toggleTheme } from '@/components/layout/theme'
import { frameIconClass } from '@/components/ui/button-class'

const label = 'Switch between light and dark'

export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={frameIconClass}
    >
      <Contrast size={16} aria-hidden />
    </button>
  )
}
