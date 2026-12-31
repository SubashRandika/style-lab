import { isReachable, readMove, removeMove, writeMove } from '@/engines/css/moves'
import type { Move, Play } from '@/engines/preview/messages'
import { useBench, useExperiment } from '@/features/workspace/context'
import { usePlaying } from './playing'

/** Tells the preview what changes. Everything else stays as it is. */
export function usePlay() {
  const { store } = useBench()
  const { speed, loop } = usePlaying()
  return (next: Partial<Play>) => {
    const { frame, motion } = store.getState()
    frame?.move({ playing: motion?.playing ?? false, speed, loop, ...next })
  }
}

export const keyOf = ({ path, pseudo, kind, name }: Move) => [path, pseudo, kind, name].join('|')

/** The movement that the controls change: one of the selected element, and the chosen one if it can be. */
export function useMove(): Move | undefined {
  const { chosen, about } = usePlaying()
  return useExperiment(({ motion, measurement }) => {
    const path = measurement?.selected?.path ?? measurement?.target?.path
    const own = motion?.moves.filter((one) => one.path === path) ?? []
    return (
      own.find((one) => keyOf(one) === chosen) ?? own.find((one) => one.name === about) ?? own[0]
    )
  })
}

/** Reads and writes the entry of one movement in the lists that it is in. */
export function useMoveValues(move: Move) {
  const { store } = useBench()
  const css = useExperiment((state) => state.history.present.css)
  const change = (next: string | undefined, key?: string) => {
    if (next !== undefined) store.getState().edit({ css: next }, key)
  }
  // Read again when it is written, because a drag can be ahead of what is drawn.
  const now = () => store.getState().history.present.css
  return {
    css,
    reachable: isReachable(css, move),
    valueOf: (property: string) => readMove(css, move, property),
    write: (property: string, value: string) => {
      change(writeMove(now(), move, property, value))
      store.getState().settle()
    },
    drag: (property: string, value: string) =>
      change(writeMove(now(), move, property, value), `${keyOf(move)}|${property}`),
    settle: () => store.getState().settle(),
    remove: () => {
      change(removeMove(now(), move))
      store.getState().settle()
    },
  }
}

/** The name of an element, as in the preview, with the pseudo-element that moves. */
export function useMoveName() {
  const elements = useExperiment((state) => state.measurement?.elements)
  return ({ path, pseudo }: Move) => {
    const element = elements?.find((one) => one.path === path)
    if (!element) return `the page${pseudo}`
    const [name] = element.className.split(/\s+/)
    return (name ? `.${name}` : element.tag) + pseudo
  }
}
