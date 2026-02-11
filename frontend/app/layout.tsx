/**
 * Root layout: fonts, providers, and global structure.
 * Uses Inter (Latin) and Cairo (Arabic) for bilingual support.
 */
import type { Metadata } from 'next'
import { Inter, Cairo } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { HtmlAttributes } from './components/HtmlAttributes'
import { Toaster } from './components/Toaster'

// Latin font for English
const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// Arabic font for RTL
const cairo = Cairo({
  subsets: ['latin', 'arabic'],
  variable: '--font-cairo',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Story Generator - AI Illustrated Stories',
  description: 'Create beautiful illustrated stories with AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${cairo.variable} font-sans`}>
        <Providers>
          <HtmlAttributes />
          {children}
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  )
}

