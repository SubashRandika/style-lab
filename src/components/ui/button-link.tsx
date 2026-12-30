import Link from 'next/link'
import type { ReactNode } from 'react'
import { buttonClass } from './button-class'

/** Goes somewhere, so it is a link. Use Button for actions. */
export function ButtonLink({
  variant = 'secondary',
  large,
  ...props
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'secondary'
  /** For the one main action of a page. */
  large?: boolean
  onClick?: () => void
}) {
  return <Link {...props} className={buttonClass(variant, large ? 'large' : 'text')} />
}
