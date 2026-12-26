import Link from 'next/link'
import type { ReactNode } from 'react'
import { buttonClass } from './button-class'

/** Goes somewhere, so it is a link. Use Button for actions. */
export function ButtonLink({
  variant = 'secondary',
  ...props
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'secondary'
  onClick?: () => void
}) {
  return <Link {...props} className={buttonClass(variant)} />
}
