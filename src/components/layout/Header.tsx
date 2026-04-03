'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/analyzer', label: 'Analyzer' },
  { href: '/pricing', label: 'Pricing' },
]

export function Header() {
  const pathname = usePathname()

  return (
    <header
      style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border)',
      }}
      className="sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <PuckIcon />
          <span
            className="text-base font-bold tracking-tight"
            style={{ color: 'var(--text)' }}
          >
            Puck<span style={{ color: 'var(--accent)' }}>Edge</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden sm:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'px-3 py-1.5 rounded text-sm font-medium transition-colors',
                pathname === href
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-muted)]',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <Link
          href="/analyzer"
          className="hidden sm:inline-flex items-center px-3 py-1.5 rounded text-sm font-semibold transition-colors"
          style={{ background: 'var(--accent)', color: '#0d1117' }}
        >
          Try Free →
        </Link>
      </div>
    </header>
  )
}

function PuckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <ellipse cx="11" cy="11" rx="10" ry="6" fill="var(--accent)" opacity="0.15" />
      <ellipse cx="11" cy="11" rx="10" ry="6" stroke="var(--accent)" strokeWidth="1.5" />
      <ellipse cx="11" cy="11" rx="5" ry="2.5" fill="var(--accent)" />
    </svg>
  )
}
