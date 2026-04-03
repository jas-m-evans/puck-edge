'use client'

import { useState } from 'react'
import type { ParseResult } from '@/domain/roster/parser'
import { cn } from '@/lib/utils'

interface RosterPasteBoxProps {
  value: string
  onChange: (text: string) => void
  parseResult: ParseResult | null
  onLoadDemo: () => void
}

const PLACEHOLDER = `Paste your roster here in Yahoo-style format, e.g.:

G  Connor Hellebuyck  WPG  Active
C  Nathan MacKinnon  COL  Active
LW  Matthew Tkachuk  FLA  Active
RW  Nikita Kucherov  TBL  Active
D  Cale Makar  COL  Active
D  Victor Hedman  TBL  Active
Util  Sam Reinhart  FLA  Active
BN  Tage Thompson  BUF  Active
IR  Mitch Marner  TOR  Injured`

export function RosterPasteBox({ value, onChange, parseResult, onLoadDemo }: RosterPasteBoxProps) {
  const [focused, setFocused] = useState(false)

  const hasContent = value.trim().length > 0
  const parsedCount = parseResult?.parsedLines ?? 0
  const warningCount = parseResult?.warnings.length ?? 0

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor="roster-paste"
          className="text-sm font-semibold"
          style={{ color: 'var(--text)' }}
        >
          Your Roster
        </label>
        <button
          type="button"
          onClick={onLoadDemo}
          className="text-xs px-2 py-1 rounded transition-colors"
          style={{
            color: 'var(--accent)',
            border: '1px solid var(--border)',
            background: 'transparent',
          }}
        >
          Load demo roster
        </button>
      </div>

      <div
        className="relative rounded-lg overflow-hidden"
        style={{ border: `1px solid ${focused ? 'var(--accent)' : 'var(--border)'}` }}
      >
        <textarea
          id="roster-paste"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={PLACEHOLDER}
          rows={12}
          spellCheck={false}
          className={cn(
            'w-full resize-y p-3 text-sm font-mono leading-relaxed outline-none transition-colors',
            'placeholder:text-[var(--text-subtle)]',
          )}
          style={{
            background: 'var(--bg-muted)',
            color: 'var(--text)',
            minHeight: '240px',
          }}
        />

        {hasContent && (
          <div
            className="flex items-center justify-between px-3 py-2 text-xs"
            style={{
              background: 'var(--bg-card)',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            {parseResult ? (
              <>
                <span style={{ color: parsedCount > 0 ? 'var(--success)' : 'var(--danger)' }}>
                  {parsedCount > 0 ? `✓ ${parsedCount} player${parsedCount !== 1 ? 's' : ''} parsed` : '⚠ No players parsed'}
                </span>
                {warningCount > 0 && (
                  <span style={{ color: 'var(--warning)' }}>
                    {warningCount} warning{warningCount !== 1 ? 's' : ''}
                  </span>
                )}
              </>
            ) : (
              <span style={{ color: 'var(--text-subtle)' }}>Parsing…</span>
            )}
          </div>
        )}
      </div>

      {/* Parse warnings */}
      {parseResult && parseResult.warnings.length > 0 && (
        <div
          className="rounded-lg p-3"
          style={{
            background: 'var(--bg-muted)',
            border: '1px solid var(--border)',
          }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: 'var(--warning)' }}>
            Parse notes:
          </p>
          <ul className="space-y-1">
            {parseResult.warnings.slice(0, 10).map((w, i) => (
              <li key={i} className="text-xs" style={{ color: 'var(--text-muted)' }}>
                • {w.issue}
              </li>
            ))}
            {parseResult.warnings.length > 10 && (
              <li className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                + {parseResult.warnings.length - 10} more
              </li>
            )}
          </ul>
        </div>
      )}

      <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
        Format: <code className="font-mono">[slot] [Player Name] [TEAM] [Status]</code>.
        Supports Yahoo export, any 2-space-separated format, multi-position slots like LW/RW.
      </p>
    </div>
  )
}
