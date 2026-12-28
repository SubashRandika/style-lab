import { lens } from '@/engines/preview/scripts'

// The second script for the preview frame, as text. The app fetches it when a view first needs it
// and hands it to the frame, whose policy allows exactly this text.
export const dynamic = 'force-static'

export const GET = () =>
  new Response(lens(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
