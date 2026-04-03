import type { WaiverTarget } from '@/types'

interface WaiverRankingsProps {
  targets: WaiverTarget[]
}

const RISK_STYLES = {
  low: { color: 'var(--success)', label: 'Low risk' },
  medium: { color: 'var(--warning)', label: 'Medium risk' },
  high: { color: 'var(--danger)', label: 'High risk' },
}

export function WaiverRankings({ targets }: WaiverRankingsProps) {
  if (targets.length === 0) {
    return (
      <div
        className="rounded-xl p-6 text-center"
        style={{ border: '1px solid var(--border)', background: 'var(--bg-card)' }}
      >
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No waiver targets found for this window.
        </p>
      </div>
    )
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid var(--border)' }}
    >
      <div
        className="px-4 py-3"
        style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}
      >
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
          Waiver Wire Targets
        </h3>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Ranked by schedule fit score for the analysis window
        </p>
        <p className="text-[11px] mt-1" style={{ color: 'var(--warning)' }}>
          Availability caveat: verify each player in your league before making moves.
        </p>
      </div>

      <ul>
        {targets.map((target, i) => {
          const risk = RISK_STYLES[target.riskLevel]
          const isTop = i === 0

          return (
            <li
              key={target.player.id}
              style={{
                background: isTop ? 'rgba(88,166,255,0.04)' : i % 2 === 0 ? 'var(--bg-card)' : 'var(--bg)',
                borderBottom: '1px solid var(--border-subtle)',
                borderLeft: isTop ? '3px solid var(--accent)' : '3px solid transparent',
              }}
              className="px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                {/* Rank + player info */}
                <div className="flex items-start gap-3">
                  <span
                    className="text-lg font-bold leading-none mt-0.5 w-6 text-right flex-shrink-0"
                    style={{ color: isTop ? 'var(--accent)' : 'var(--text-subtle)' }}
                  >
                    {target.rank}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>
                        {target.player.name}
                      </span>
                      <span
                        className="text-xs font-mono px-1.5 py-0.5 rounded"
                        style={{ background: 'var(--bg-muted)', color: 'var(--accent)', border: '1px solid var(--border)' }}
                      >
                        {target.player.team}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                        {target.player.positions.join('/')}
                      </span>
                      {typeof target.player.publicOwnershipPct === 'number' && (
                        <AvailabilityChip ownershipPct={target.player.publicOwnershipPct} />
                      )}
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      {target.reason}
                    </p>
                    {target.suggestedDrop && (
                      <p className="text-xs mt-1">
                        <span style={{ color: 'var(--text-subtle)' }}>Consider dropping: </span>
                        <span style={{ color: 'var(--danger)' }}>{target.suggestedDrop.name}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <StatPill label="GP" value={String(target.gamesInWindow)} color="var(--text)" />
                    {target.offNightGames > 0 && (
                      <StatPill label="OFF" value={String(target.offNightGames)} color="var(--accent)" />
                    )}
                    {typeof target.player.publicOwnershipPct === 'number' && (
                      <StatPill label="OWN" value={`${target.player.publicOwnershipPct}%`} color="var(--text-muted)" />
                    )}
                    <StatPill label="Score" value={target.windowScore.toFixed(1)} color="var(--success)" />
                  </div>
                  <span className="text-[10px]" style={{ color: risk.color }}>
                    {risk.label}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <div
        className="px-4 py-2.5 text-xs"
        style={{
          background: 'var(--bg-muted)',
          borderTop: '1px solid var(--border)',
          color: 'var(--text-subtle)',
        }}
      >
        Score = games × tier weight × off-night bonus. OFF = off-night games. OWN = public Yahoo roster % (when available), not your league-specific availability.
      </div>
    </div>
  )
}

function StatPill({
  label,
  value,
  color,
}: {
  label: string
  value: string
  color: string
}) {
  return (
    <div
      className="flex flex-col items-center px-2 py-1 rounded"
      style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)', minWidth: '40px' }}
    >
      <span className="text-[9px] font-semibold uppercase" style={{ color: 'var(--text-subtle)' }}>
        {label}
      </span>
      <span className="text-xs font-bold" style={{ color }}>
        {value}
      </span>
    </div>
  )
}

function AvailabilityChip({ ownershipPct }: { ownershipPct: number }) {
  let label = 'Check league availability'
  let color = 'var(--warning)'
  let bg = 'rgba(210,153,34,0.12)'

  if (ownershipPct >= 80) {
    label = 'Likely unavailable'
    color = 'var(--danger)'
    bg = 'rgba(248,81,73,0.12)'
  } else if (ownershipPct <= 30) {
    label = 'Likely available'
    color = 'var(--success)'
    bg = 'rgba(63,185,80,0.12)'
  }

  return (
    <span
      className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
      style={{ color, background: bg, border: `1px solid ${color}33` }}
      title="Based on public roster % only; your league may differ."
    >
      {label}
    </span>
  )
}
