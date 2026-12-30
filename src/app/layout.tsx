import type { Metadata, Viewport } from 'next'
import { Barlow, Barlow_Semi_Condensed, Red_Hat_Mono } from 'next/font/google'
import type { ReactNode } from 'react'
import { headScript } from '@/stores/keys'
import '@/styles/globals.css'

// Only the font of the titles is fetched before the stylesheet. All five files delay the first paint
// by half a second on a slow phone, and with none the headline of the home page can wrap and jump.
const barlow = Barlow({
  subsets: ['latin'],
  preload: false,
  weight: ['400', '500', '600'],
  variable: '--font-barlow',
})
const condensed = Barlow_Semi_Condensed({
  subsets: ['latin'],
  weight: '700',
  variable: '--font-condensed',
})
const redHat = Red_Hat_Mono({
  subsets: ['latin'],
  preload: false,
  variable: '--font-red-hat',
})

export const metadata: Metadata = {
  title: { default: 'StyleLab', template: '%s, StyleLab' },
  description: 'Learn CSS by changing real styles and seeing what the browser does.',
}

export const viewport: Viewport = { colorScheme: 'light dark' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The head script sets data attributes before React loads, so they can differ here.
    <html
      lang="en"
      className={`${barlow.variable} ${condensed.variable} ${redHat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
