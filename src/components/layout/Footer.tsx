import Link from 'next/link'

export function Footer() {
  return (
    <footer
      style={{
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border)',
        color: 'var(--text-muted)',
      }}
      className="mt-auto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold" style={{ color: 'var(--text)' }}>
              Puck<span style={{ color: 'var(--accent)' }}>Edge</span>
            </span>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
              — Fantasy Hockey Lineup Intelligence
            </span>
          </div>

          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/analyzer"
              className="hover:text-[var(--text)] transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              Analyzer
            </Link>
            <Link
              href="/pricing"
              className="hover:text-[var(--text)] transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              Pricing
            </Link>
            <a
              href="https://jas-m-evans.github.io"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text)] transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              Built by Jason Evans
            </a>
          </nav>
        </div>

        <div
          className="mt-6 pt-6 text-xs text-center"
          style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-subtle)' }}
        >
          <p>
            Puck Edge is an independent tool and is not affiliated with or endorsed by the NHL,
            Yahoo Sports, ESPN, or any other fantasy sports platform. Player names, team names,
            and schedule data are used for informational purposes only. All fantasy advice is
            provided as-is with no guarantees of accuracy.
          </p>
          <p className="mt-2">© {new Date().getFullYear()} Puck Edge. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
