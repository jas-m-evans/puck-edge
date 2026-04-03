import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Puck Edge — Fantasy Hockey Lineup Optimizer',
}

const FEATURES = [
  {
    icon: '📅',
    title: 'Schedule Clustering',
    desc: 'See exactly when your players are active and spot off-nights worth exploiting.',
  },
  {
    icon: '🎯',
    title: 'Waiver Targeting',
    desc: 'Ranked add/drop recommendations based on real schedule fit, not just player tier.',
  },
  {
    icon: '⚡',
    title: 'Off-Night Advantage',
    desc: 'Identify nights when your players face less competition for active slots.',
  },
  {
    icon: '🔁',
    title: 'Hold vs Stream',
    desc: 'Know when to hold a hurt star vs stream a hot depth piece with a favorable run.',
  },
  {
    icon: '📋',
    title: 'Instant Roster Parse',
    desc: 'Just paste your Yahoo roster — no logins, no API keys, no setup.',
  },
  {
    icon: '📊',
    title: 'Expert Analysis',
    desc: 'Recommendations sound like a fantasy hockey strategist, not a spreadsheet.',
  },
]

const HOW_IT_WORKS = [
  { step: '1', title: 'Paste Your Roster', desc: 'Copy your team from Yahoo, paste it in. Multi-position slots, IR, bench — all handled.' },
  { step: '2', title: 'Set League Settings', desc: 'Pick your format (daily/weekly), scoring system, waiver day, and target window.' },
  { step: '3', title: 'Get Your Edge', desc: 'Receive a direct recommendation, ranked waiver targets, and a visual schedule calendar.' },
]

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20 md:py-28"
        style={{
          background: 'linear-gradient(160deg, var(--bg) 0%, #0f1d2e 60%, var(--bg) 100%)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <div
            className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-6"
            style={{ background: 'rgba(88,166,255,0.1)', color: 'var(--accent)', border: '1px solid rgba(88,166,255,0.3)' }}
          >
            Free · No login required · Works with Yahoo Fantasy
          </div>

          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight"
            style={{ color: 'var(--text)' }}
          >
            Fantasy Hockey
            <br />
            <span style={{ color: 'var(--accent)' }}>Schedule Intelligence.</span>
          </h1>

          <p
            className="text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            Paste your roster. Get expert add/drop advice, off-night windows, and ranked waiver
            targets — all from a single analysis engine built around how fantasy hockey actually works.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/analyzer"
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg text-base font-bold transition-all hover:scale-105"
              style={{ background: 'var(--accent)', color: '#0d1117' }}
            >
              Analyze My Roster →
            </Link>
            <Link
              href="/pricing"
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg text-base font-medium transition-colors"
              style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              See Premium Features
            </Link>
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 py-16" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-2xl font-bold text-center mb-10"
            style={{ color: 'var(--text)' }}
          >
            Three steps to your edge
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div
                key={step.step}
                className="rounded-xl p-6"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-4"
                  style={{ background: 'var(--accent)', color: '#0d1117' }}
                >
                  {step.step}
                </div>
                <h3 className="font-semibold mb-2" style={{ color: 'var(--text)' }}>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features grid ─────────────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 py-16" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-2xl font-bold text-center mb-3"
            style={{ color: 'var(--text)' }}
          >
            What Puck Edge analyzes
          </h2>
          <p className="text-center text-sm mb-10" style={{ color: 'var(--text-muted)' }}>
            Built around how fantasy hockey scoring actually works — not generic sports advice.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-xl p-5 flex items-start gap-4 transition-colors"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <span className="text-2xl flex-shrink-0">{f.icon}</span>
                <div>
                  <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--text)' }}>
                    {f.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Premium teaser ────────────────────────────────────────────────── */}
      <section
        className="px-4 sm:px-6 lg:px-8 py-16"
        style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <div
            className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-4"
            style={{ background: 'rgba(63,185,80,0.1)', color: 'var(--success)', border: '1px solid rgba(63,185,80,0.3)' }}
          >
            Coming soon: Premium
          </div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text)' }}>
            More power for serious managers
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            Custom scoring weights, opponent-aware strategy, goalie module, slot conflict simulator,
            saved leagues, archived reports, and no ads.
          </p>
          <Link
            href="/pricing"
            className="inline-flex px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            style={{ border: '1px solid var(--success)', color: 'var(--success)' }}
          >
            See what's planned →
          </Link>
        </div>
      </section>

      {/* ── Portfolio credibility ─────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-lg font-bold mb-3" style={{ color: 'var(--text)' }}>
            Built by a data engineer
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
            Puck Edge is an independent project by{' '}
            <a
              href="https://jas-m-evans.github.io"
              className="underline hover:opacity-80"
              style={{ color: 'var(--accent)' }}
              target="_blank"
              rel="noopener noreferrer"
            >
              Jason Evans, M.Sc.
            </a>
            {' '}— data engineer, ML researcher, and hockey fan.
            Domain logic, analysis engine, and UI are all original work,
            built with Next.js, TypeScript, and deployable as a real SaaS product.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs" style={{ color: 'var(--text-subtle)' }}>
            <span>Next.js 16</span>
            <span>·</span>
            <span>TypeScript strict</span>
            <span>·</span>
            <span>Tailwind CSS v4</span>
            <span>·</span>
            <span>Vercel</span>
          </div>
        </div>
      </section>
    </div>
  )
}
