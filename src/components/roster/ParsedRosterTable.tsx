import type { ParseResult } from '@/domain/roster/parser'
import { ROSTER_SLOT_LABELS } from '@/lib/constants'
import type { RosterSlot } from '@/types'

interface ParsedRosterTableProps {
  parseResult: ParseResult
}

const STATUS_STYLES: Record<string, { color: string; label: string }> = {
  active: { color: 'var(--success)', label: 'Active' },
  dtd: { color: 'var(--warning)', label: 'DTD' },
  o: { color: 'var(--danger)', label: 'Out' },
  ir: { color: 'var(--danger)', label: 'IR' },
  'ir-ltir': { color: 'var(--danger)', label: 'LTIR' },
}

const SLOT_BADGE_STYLES: Partial<Record<RosterSlot, string>> = {
  C: '#1d4ed8',
  LW: '#15803d',
  RW: '#0e7490',
  D: '#7c3aed',
  G: '#b45309',
  Util: '#0e7490',
  BN: '#374151',
  IR: '#991b1b',
  NA: '#374151',
}

export function ParsedRosterTable({ parseResult }: ParsedRosterTableProps) {
  if (parseResult.parsedLines === 0) return null

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ border: '1px solid var(--border)' }}
    >
      <div
        className="px-3 py-2 text-xs font-semibold"
        style={{
          background: 'var(--bg-muted)',
          borderBottom: '1px solid var(--border)',
          color: 'var(--text-muted)',
        }}
      >
        PARSED ROSTER — {parseResult.parsedLines} PLAYER{parseResult.parsedLines !== 1 ? 'S' : ''}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}>
              <th
                className="text-left px-3 py-2 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Slot
              </th>
              <th
                className="text-left px-3 py-2 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Player
              </th>
              <th
                className="text-left px-3 py-2 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Team
              </th>
              <th
                className="text-left px-3 py-2 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Pos
              </th>
              <th
                className="text-left px-3 py-2 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {parseResult.players.map((rp, i) => {
              const statusStyle = STATUS_STYLES[rp.player.status] ?? STATUS_STYLES.active
              const slotBg = SLOT_BADGE_STYLES[rp.slot] ?? '#374151'
              return (
                <tr
                  key={`${rp.player.id}-${i}`}
                  style={{
                    background: i % 2 === 0 ? 'var(--bg-card)' : 'var(--bg)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <td className="px-3 py-2">
                    <span
                      className="inline-block px-1.5 py-0.5 rounded text-xs font-bold font-mono"
                      style={{ background: slotBg, color: '#fff' }}
                    >
                      {rp.slot}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className="font-medium"
                      style={{ color: 'var(--text)' }}
                    >
                      {rp.player.name}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className="font-mono text-xs"
                      style={{ color: 'var(--accent)' }}
                    >
                      {rp.player.team}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {rp.player.positions.join('/')}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-xs font-medium" style={{ color: statusStyle.color }}>
                      {statusStyle.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
