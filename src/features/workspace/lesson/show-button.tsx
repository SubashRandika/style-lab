import { Button } from '@/components/ui/button'
import { useBench } from '../context'

/** Puts CSS from the lesson into the preview, as one step that can be undone. */
export function ShowButton({ css, title }: { css: string; title: string }) {
  const { store } = useBench()
  return (
    <Button onPress={() => store.getState().edit({ css })}>
      Show it in the preview<span className="sr-only"> for “{title}”</span>
    </Button>
  )
}
