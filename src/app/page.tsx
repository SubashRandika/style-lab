import { redirect } from 'next/navigation'

// Until the learning home arrives in Phase 2, the design system is the only screen.
export default function Home() {
  redirect('/design-system')
}
