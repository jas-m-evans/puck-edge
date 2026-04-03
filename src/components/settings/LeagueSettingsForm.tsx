'use client'

import { useState } from 'react'
import type { LeagueSettings, RosterSlotConfig, ScoringSystem } from '@/types'
import { DEFAULT_ROSTER_SLOTS } from '@/lib/constants'
import { todayISO, addDaysToISO } from '@/lib/utils'

interface LeagueSettingsFormProps {
  value: Partial<LeagueSettings>
  onChange: (settings: Partial<LeagueSettings>) => void
}

const SCORING_OPTIONS: Array<{ value: ScoringSystem; label: string }> = [
  { value: 'h2h-cats', label: 'H2H Categories' },
  { value: 'h2h-points', label: 'H2H Points' },
  { value: 'roto-cats', label: 'Rotisserie Categories' },
  { value: 'roto-points', label: 'Rotisserie Points' },
]

const WAIVER_DAY_OPTIONS = [
  { value: null, label: 'Continuous / FAAB' },
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Wednesday (common)' },
  { value: 3, label: 'Thursday' },
  { value: 4, label: 'Friday' },
]

const SLOT_KEYS: Array<keyof RosterSlotConfig> = ['C', 'LW', 'RW', 'D', 'G', 'Util', 'BN', 'IR']
const SLOT_LABELS: Record<keyof RosterSlotConfig, string> = {
  C: 'Centre', LW: 'Left Wing', RW: 'Right Wing', D: 'Defence',
  G: 'Goalie', Util: 'Utility', BN: 'Bench', IR: 'Injured Reserve',
}

export function LeagueSettingsForm({ value, onChange }: LeagueSettingsFormProps) {
  const [showSlots, setShowSlots] = useState(false)

  const today = todayISO()
  const defaultStart = today
  const defaultEnd = addDaysToISO(today, 6)

  const slots: RosterSlotConfig = { ...DEFAULT_ROSTER_SLOTS, ...(value.rosterSlots ?? {}) }
  const windowStart = value.targetWindow?.start ?? defaultStart
  const windowEnd = value.targetWindow?.end ?? defaultEnd

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-muted)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text)',
    padding: '6px 10px',
    fontSize: '13px',
    width: '100%',
    outline: 'none',
  }

  const labelStyle: React.CSSProperties = {
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    display: 'block',
    marginBottom: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
          League Settings
        </h3>
        <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
          All optional — defaults work for most Yahoo leagues
        </span>
      </div>

      {/* Format */}
      <div>
        <label style={labelStyle}>Lineup Format</label>
        <div className="flex gap-2">
          {(['daily', 'weekly'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onChange({ ...value, format: fmt })}
              className="flex-1 py-1.5 rounded text-sm font-medium transition-colors"
              style={{
                background: (value.format ?? 'daily') === fmt ? 'var(--accent)' : 'var(--bg-muted)',
                color: (value.format ?? 'daily') === fmt ? '#0d1117' : 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
            >
              {fmt === 'daily' ? 'Daily Lineups' : 'Weekly Lineups'}
            </button>
          ))}
        </div>
      </div>

      {/* Scoring */}
      <div>
        <label style={labelStyle}>Scoring System</label>
        <select
          value={value.scoringSystem ?? 'h2h-cats'}
          onChange={(e) => onChange({ ...value, scoringSystem: e.target.value as ScoringSystem })}
          style={inputStyle}
        >
          {SCORING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Waiver day */}
      <div>
        <label style={labelStyle}>Waiver Processing Day</label>
        <select
          value={value.waiverDay === null ? 'null' : String(value.waiverDay ?? 2)}
          onChange={(e) => {
            const v = e.target.value === 'null' ? null : (parseInt(e.target.value, 10) as 0|1|2|3|4|5|6)
            onChange({ ...value, waiverDay: v })
          }}
          style={inputStyle}
        >
          {WAIVER_DAY_OPTIONS.map((o) => (
            <option key={String(o.value)} value={String(o.value)}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Target window */}
      <div>
        <label style={labelStyle}>Analysis Window</label>
        <div className="flex gap-2 items-center">
          <input
            type="date"
            value={windowStart}
            max={windowEnd}
            onChange={(e) =>
              onChange({ ...value, targetWindow: { start: e.target.value, end: windowEnd } })
            }
            style={{ ...inputStyle, flex: 1 }}
          />
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>to</span>
          <input
            type="date"
            value={windowEnd}
            min={windowStart}
            onChange={(e) =>
              onChange({ ...value, targetWindow: { start: windowStart, end: e.target.value } })
            }
            style={{ ...inputStyle, flex: 1 }}
          />
        </div>
      </div>

      {/* Roster slot counts (collapsible) */}
      <div>
        <button
          type="button"
          onClick={() => setShowSlots((s) => !s)}
          className="flex items-center gap-1.5 text-xs transition-colors"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>{showSlots ? '▾' : '▸'}</span>
          <span>Customize roster slots</span>
        </button>

        {showSlots && (
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SLOT_KEYS.map((key) => (
              <div key={key}>
                <label style={{ ...labelStyle, marginBottom: '2px' }}>
                  {SLOT_LABELS[key]}
                </label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={slots[key]}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(12, parseInt(e.target.value, 10) || 0))
                    onChange({
                      ...value,
                      rosterSlots: { ...slots, [key]: n },
                    })
                  }}
                  style={{ ...inputStyle, textAlign: 'center' }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
