import { entries } from '@/features/search/entries'

export const dynamic = 'force-static'

/** Search data as a file of its own, fetched when search first opens. */
export const GET = () => Response.json(entries)
