import type { Metadata } from 'next'
import { lessonLinks } from '@/content/lessons'
import { Welcome } from '@/features/welcome/welcome'

export const metadata: Metadata = { title: 'Welcome' }

export default function WelcomePage() {
  return <Welcome firstLesson={lessonLinks[0]!.path} />
}
