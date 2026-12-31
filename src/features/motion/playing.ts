import { createContext, use } from 'react'

type Playing = {
  speed: number
  setSpeed: (speed: number) => void
  loop: boolean
  setLoop: (loop: boolean) => void
  /** Whether the preview is shown as to somebody who asks for less motion. */
  less: boolean
  setLess: (less: boolean) => void
  /** The property of the example. Its movement is chosen first, or the browser's order would decide. */
  about: string
  chosen: string | undefined
  setChosen: (key: string) => void
}
export const MotionContext = createContext<Playing | null>(null)
export const usePlaying = () => use(MotionContext)!
