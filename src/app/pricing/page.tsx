import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Pricing',
}

const FREE_FEATURES = [
  'Unlimited roster analyses',
  'Yahoo-style roster paste',
  'Weekly schedule calendar',
  'Off-night advantage detection',
  'Basic waiver wire rankings',
  'Slot conflict detection',
  'Hold vs stream recommendations',
  'Copy / share analysis',
]

const PREMIUM_FEATURES = [
  { label: 'Custom scoring weights', status: 'planned' },
  { label: 'Opponent-aware strategy', status: 'planned' },
  { label: 'Slot conflict simulator', status: 'planned' },
  { label: 'Goalie decision module', status: 'planned' },
  { label: 'Saved leagues & rosters', status: 'planned' },
  { label: 'Schedule heatmaps', status: 'planned' },
  { label: 'Archived analysis reports', status: 'planned' },
  { label: 'Waiver alert notifications', status: 'planned' },
  { label: 'Lineup simulator', status: 'planned' },
  { label: 'No ads', status: 'planned' },
]

export default function PricingPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold mb-4" style={{ color: 'var(--text)' }}>
          Simple, transparent pricing
        </h1>
        <p className="text-base" style={{ color: 'var(--text-muted)' }}>
          The core analyzer is free — always. Premium unlocks deeper strategy tools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {/* Free tier */}
        <div
          className="rounded-xl p-6 flex flex-col"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <div className="mb-4">
            <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text)' }}>
              Free
            </h2>
            <div className="text-3xl font-extrabold" style={{ color: 'var(--text)' }}>
              $0
              <span className="text-sm font-normal ml-1" style={{ color: 'var(--text-muted)' }}>
                / forever
              </span>
            </div>
          </div>

          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            Everything you need for weekly lineup decisions. No account required.
          </p>

          <ul className="flex flex-col gap-2 mb-8 flex-1">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                <span style={{ color: 'var(--success)' }}>✓</span>
                {f}
              </li>
            ))}
          </ul>

          <Link
            href="/analyzer"
            className="w-full text-center py-3 rounded-lg font-semibold text-sm transition-colors"
            style={{ background: 'var(--bg-muted)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            Start Analyzing →
          </Link>
        </div>

        {/* Premium tier */}
        <div
          className="rounded-xl p-6 flex flex-col relative overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, #0f1d2e 0%, var(--bg-card) 100%)',
            border: '1px solid rgba(88,166,255,0.4)',
          }}
        >
          <div
            className="absolute top-4 right-4 text-xs font-bold px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(88,166,255,0.1)', color: 'var(--accent)', border: '1px solid rgba(88,166,255,0.3)' }}
          >
            Coming Soon
          </div>

          <div className="mb-4">
            <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text)' }}>
              Premium
            </h2>
            <div className="text-3xl font-extrabold" style={{ color: 'var(--accent)' }}>
              ~$8
              <span className="text-sm font-normal ml-1" style={{ color: 'var(--text-muted)' }}>
                / month
              </span>
            </div>
          </div>

          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            For serious managers who want every edge the schedule can offer.
          </p>

          <ul className="flex flex-col gap-2 mb-8 flex-1">
            <li className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--success)' }}>✓</span>
              Everything in Free
            </li>
            {PREMIUM_FEATURES.map((f) => (
              <li key={f.label} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                <span style={{ color: 'var(--accent)', opacity: 0.7 }}>◦</span>
                {f.label}
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                  style={{ background: 'rgba(88,166,255,0.1)', color: 'var(--accent)' }}
                >
                  PLANNED
                </span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled
            className="w-full text-center py-3 rounded-lg font-semibold text-sm cursor-not-allowed opacity-60"
            style={{ background: 'var(--accent)', color: '#0d1117' }}
          >
            Notify Me When Available
          </button>
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-center mb-6" style={{ color: 'var(--text)' }}>
          Common questions
        </h2>
        <div className="flex flex-col gap-4">
          {[
            {
              q: 'Does this scrape Yahoo or ESPN?',
              a: 'No. You paste your roster manually — Puck Edge never requests your account credentials or accesses any platform on your behalf. Your data stays local.',
            },
            {
              q: 'Is the schedule data real?',
              a: 'In the current version, analysis uses structured demo data for March–April 2026. A live NHL schedule feed (via the public NHL API) is being integrated and will be available soon.',
            },
            {
              q: 'What leagues does this support?',
              a: 'Any league where you can paste a roster with player name, team code, and slot. Yahoo Fantasy Hockey is the primary target, but any similar format works.',
            },
            {
              q: 'When will Premium be available?',
              a: "The free tier is fully functional now. Premium features are being designed and will launch in a future update. Sign up for updates when the feature ships.",
            },
          ].map((item) => (
            <div
              key={item.q}
              className="rounded-xl p-5"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--text)' }}>
                {item.q}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
