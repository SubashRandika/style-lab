import type { Metadata } from 'next'
import { lessonLinks } from '@/content/lessons'
import { Welcome } from '@/features/welcome/welcome'

export const metadata: Metadata = { title: 'Welcome' }

export default function WelcomePage() {
  const first = (slug: string) => lessonLinks.find(({ module }) => module === slug)!.path
  return <Welcome boxModel={first('box-model')} flexbox={first('flexbox')} grid={first('grid')} />
}
