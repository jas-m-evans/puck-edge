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
        background: 'linear-gradient(180deg, rgba(15,33,51,0.95), rgba(10,24,37,0.94))',
        borderBottom: '1px solid var(--border)',
        boxShadow: 'inset 0 -1px 0 rgba(105,184,255,0.2)',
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
          <span
            className="hidden md:inline-flex text-[10px] px-1.5 py-0.5 rounded font-semibold"
            style={{ color: 'var(--accent)', background: 'rgba(105,184,255,0.12)', border: '1px solid rgba(105,184,255,0.35)' }}
          >
            FAN SITE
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
      <path d="M2 6.5h18" stroke="rgba(105,184,255,0.35)" strokeWidth="1" />
      <path d="M2 15.5h18" stroke="rgba(105,184,255,0.35)" strokeWidth="1" />
      <ellipse cx="11" cy="11" rx="9.5" ry="5.6" fill="var(--accent)" opacity="0.15" />
      <ellipse cx="11" cy="11" rx="9.5" ry="5.6" stroke="var(--accent)" strokeWidth="1.2" />
      <ellipse cx="11" cy="11" rx="4.8" ry="2.2" fill="var(--accent)" />
      <rect x="1.7" y="10.6" width="4.2" height="0.8" rx="0.4" fill="rgba(233,244,255,0.7)" transform="rotate(-25 1.7 10.6)" />
    </svg>
  )
}
