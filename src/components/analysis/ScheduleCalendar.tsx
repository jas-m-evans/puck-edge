import type { PlayerScheduleMap, WeeklySchedule } from '@/types'
import { formatDayShort, formatDateLabel } from '@/lib/utils'
import { getLeagueDensityByDay } from '@/domain/schedule/engine'

interface ScheduleCalendarProps {
  maps: PlayerScheduleMap[]
  schedule: WeeklySchedule
}

export function ScheduleCalendar({ maps, schedule }: ScheduleCalendarProps) {
  const densityByDay = getLeagueDensityByDay(schedule)
  const dates = densityByDay.map((d) => d.date)

  const startableMaps = maps.filter((m) => m.slot !== 'IR' && m.slot !== 'NA')

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid var(--border)' }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}
      >
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
          Weekly Schedule Calendar
        </h3>
        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-1">
            <span
              className="inline-block w-3 h-3 rounded-sm"
              style={{ background: 'var(--accent)' }}
            />
            Game
          </span>
          <span className="flex items-center gap-1">
            <span
              className="inline-block w-3 h-3 rounded-sm"
              style={{ background: 'rgba(88,166,255,0.3)', border: '1px solid var(--accent)' }}
            />
            Off-night
          </span>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: '600px' }}>
          {/* Day headers */}
          <thead>
            <tr style={{ background: 'var(--bg-muted)', borderBottom: '1px solid var(--border)' }}>
              <th
                className="text-left px-3 py-2 text-xs font-medium sticky left-0"
                style={{ color: 'var(--text-muted)', background: 'var(--bg-muted)', minWidth: '160px' }}
              >
                Player
              </th>
              {densityByDay.map((day) => (
                <th
                  key={day.date}
                  className="text-center px-2 py-2 text-xs font-medium"
                  style={{
                    color: day.isOffNight ? 'var(--accent)' : 'var(--text-muted)',
                    minWidth: '64px',
                    background: day.isOffNight ? 'rgba(88,166,255,0.05)' : 'var(--bg-muted)',
                  }}
                >
                  <div>{formatDayShort(day.date)}</div>
                  {day.isOffNight && (
                    <div className="text-[9px] font-bold" style={{ color: 'var(--accent)', opacity: 0.7 }}>
                      OFF
                    </div>
                  )}
                </th>
              ))}
              <th
                className="text-center px-2 py-2 text-xs font-medium"
                style={{ color: 'var(--text-muted)', minWidth: '40px' }}
              >
                GP
              </th>
            </tr>
          </thead>

          {/* Player rows */}
          <tbody>
            {startableMaps.map((m, rowIdx) => (
              <tr
                key={m.player.id}
                style={{
                  background: rowIdx % 2 === 0 ? 'var(--bg-card)' : 'var(--bg)',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                {/* Player info cell */}
                <td
                  className="px-3 py-2 sticky left-0"
                  style={{
                    background: rowIdx % 2 === 0 ? 'var(--bg-card)' : 'var(--bg)',
                    borderRight: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <SlotBadge slot={m.slot} />
                    <div>
                      <div className="font-medium text-xs" style={{ color: 'var(--text)' }}>
                        {m.player.name}
                      </div>
                      <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {m.player.team} · {m.player.positions.join('/')}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Game cells */}
                {densityByDay.map((day) => {
                  const hasGame = m.gameDates.includes(day.date)
                  return (
                    <td
                      key={day.date}
                      className="text-center py-2"
                      style={{
                        background: day.isOffNight ? 'rgba(88,166,255,0.03)' : undefined,
                      }}
                    >
                      {hasGame ? (
                        <span
                          className="inline-block w-5 h-5 rounded-full text-[10px] font-bold leading-5 text-center"
                          style={{
                            background: day.isOffNight ? 'var(--accent)' : '#22c55e22',
                            color: day.isOffNight ? '#0d1117' : 'var(--success)',
                            border: day.isOffNight ? 'none' : '1px solid var(--success)',
                          }}
                          title={formatDateLabel(day.date)}
                        >
                          {day.isOffNight ? '★' : '●'}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--border)' }}>—</span>
                      )}
                    </td>
                  )
                })}

                {/* GP total */}
                <td className="text-center py-2">
                  <span
                    className="text-xs font-bold"
                    style={{ color: m.gamesInWindow >= 4 ? 'var(--success)' : m.gamesInWindow >= 2 ? 'var(--text)' : 'var(--danger)' }}
                  >
                    {m.gamesInWindow}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>

          {/* League density footer */}
          <tfoot>
            <tr style={{ background: 'var(--bg-muted)', borderTop: '1px solid var(--border)' }}>
              <td
                className="px-3 py-2 text-xs sticky left-0"
                style={{ color: 'var(--text-muted)', background: 'var(--bg-muted)' }}
              >
                League games
              </td>
              {densityByDay.map((day) => (
                <td key={day.date} className="text-center py-2">
                  <span
                    className="text-[10px] font-mono"
                    style={{
                      color: day.isOffNight ? 'var(--accent)' : 'var(--text-subtle)',
                    }}
                  >
                    {day.gameCount}
                  </span>
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

function SlotBadge({ slot }: { slot: string }) {
  const COLORS: Record<string, string> = {
    C: '#1d4ed8', LW: '#15803d', RW: '#0e7490',
    D: '#7c3aed', G: '#b45309', Util: '#0e7490', BN: '#374151',
  }
  return (
    <span
      className="text-[9px] font-bold px-1 py-0.5 rounded font-mono"
      style={{ background: COLORS[slot] ?? '#374151', color: '#fff', flexShrink: 0 }}
    >
      {slot}
    </span>
  )
}
