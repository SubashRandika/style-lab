import type { Measurement, View } from '@/engines/preview/messages'

/** What there is to draw: each view, and flex and grid on their own. */
export type Drawing = Exclude<View, 'items'> | 'flex' | 'grid'

/** Apart from the lists of what is in them, because every preview needs this and few need those. */
export const drawingOf = (view: View, layout: Measurement['layout'] | undefined): Drawing =>
  view === 'items' ? (layout ?? 'box') : view
