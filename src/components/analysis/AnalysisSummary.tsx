import type { AnalysisResult } from '@/types'
import { formatWindowLabel } from '@/lib/utils'

const CONFIDENCE_COLORS = {
  high: 'var(--success)',
  medium: 'var(--warning)',
  low: 'var(--danger)',
}

const ACTION_LABELS: Record<string, string> = {
  'add-drop': 'ADD / DROP',
  stream: 'STREAM',
  hold: 'HOLD',
  monitor: 'MONITOR',
  sit: 'SIT',
}

interface AnalysisSummaryProps {
  result: AnalysisResult
  onCopy: () => void
  copied: boolean
}

export function AnalysisSummary({ result, onCopy, copied }: AnalysisSummaryProps) {
  const { recommendation: rec, windowStart, windowEnd, insights } = result
  const windowLabel = formatWindowLabel(windowStart, windowEnd)
  const actionLabel = ACTION_LABELS[rec.action] ?? rec.action.toUpperCase()
  const confidenceColor = CONFIDENCE_COLORS[rec.confidence]

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid var(--border)' }}
    >
      {/* Header bar */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="text-xs font-bold px-2 py-0.5 rounded"
            style={{ background: confidenceColor, color: '#0d1117' }}
          >
            {rec.confidence.toUpperCase()} CONFIDENCE
          </span>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded font-mono"
            style={{ background: 'var(--bg-muted)', color: 'var(--accent)', border: '1px solid var(--border)' }}
          >
            {actionLabel}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {windowLabel}
          </span>
          <button
            onClick={onCopy}
            className="text-xs px-2 py-1 rounded transition-colors"
            style={{
              background: copied ? 'var(--success)' : 'var(--bg-muted)',
              color: copied ? '#0d1117' : 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Priority indicator */}
      {rec.priority === 'urgent' && (
        <div
          className="px-4 py-2 text-xs font-semibold flex items-center gap-2"
          style={{ background: 'rgba(248,81,73,0.1)', color: 'var(--danger)', borderBottom: '1px solid rgba(248,81,73,0.2)' }}
        >
          ⚡ Urgent action recommended
        </div>
      )}

      {/* Main recommendation */}
      <div className="p-4 pb-3" style={{ background: 'var(--bg-card)' }}>
        <h2
          className="text-lg font-bold leading-snug mb-3"
          style={{ color: 'var(--text)' }}
        >
          {rec.headline}
        </h2>

        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {rec.reasoning}
        </p>
      </div>

      {/* Alternatives */}
      {rec.alternatives.length > 0 && (
        <div
          className="px-4 py-3"
          style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg)' }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
            ALTERNATIVES
          </p>
          <ul className="space-y-1">
            {rec.alternatives.map((alt, i) => (
              <li key={i} className="text-sm flex items-start gap-2">
                <span style={{ color: 'var(--text-subtle)' }}>{i + 1}.</span>
                <span style={{ color: 'var(--text-muted)' }}>{alt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Notes */}
      {rec.notes.length > 0 && (
        <div
          className="px-4 py-3"
          style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg)' }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
            NOTES
          </p>
          <ul className="space-y-1">
            {rec.notes.map((note, i) => (
              <li key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--text-muted)' }}>
                <span style={{ color: 'var(--text-subtle)' }}>•</span>
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Key insights */}
      {insights.length > 0 && (
        <div
          className="px-4 py-3"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
            SCHEDULE INSIGHTS
          </p>
          <ul className="space-y-2">
            {insights.slice(0, 5).map((ins, i) => {
              const color = ins.severity === 'positive' ? 'var(--success)' : ins.severity === 'warning' ? 'var(--warning)' : 'var(--info)'
              return (
                <li key={i} className="text-xs flex items-start gap-2">
                  <span style={{ color, flexShrink: 0 }}>
                    {ins.severity === 'positive' ? '✦' : ins.severity === 'warning' ? '⚠' : 'ℹ'}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>{ins.message}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
