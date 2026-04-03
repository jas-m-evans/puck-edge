import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: {
    template: '%s | Puck Edge',
    default: 'Puck Edge — Fantasy Hockey Lineup Optimizer',
  },
  description:
    'Analyze your fantasy hockey roster against the upcoming NHL schedule. Get expert add/drop recommendations, off-night advantages, and waiver targets — free.',
  keywords: ['fantasy hockey', 'NHL', 'roster analysis', 'waiver wire', 'lineup optimizer'],
  openGraph: {
    title: 'Puck Edge — Fantasy Hockey Lineup Optimizer',
    description: 'Smart waiver analysis and schedule optimization for fantasy hockey managers.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
