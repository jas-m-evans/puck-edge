// NOTE: This page is fully client-interactive — metadata is set in the layout.
'use client'

import { useState, useEffect, useCallback } from 'react'
import type { LeagueSettings, AnalysisResult, WeeklySchedule, NHLTeamCode, PlayerScheduleMap } from '@/types'
import type { ParseResult } from '@/domain/roster/parser'
import { parseRosterText } from '@/domain/roster/parser'
import { RosterPasteBox } from '@/components/roster/RosterPasteBox'
import { ParsedRosterTable } from '@/components/roster/ParsedRosterTable'
import { LeagueSettingsForm } from '@/components/settings/LeagueSettingsForm'
import { AnalysisSummary } from '@/components/analysis/AnalysisSummary'
import { ScheduleCalendar } from '@/components/analysis/ScheduleCalendar'
import { WaiverRankings } from '@/components/analysis/WaiverRankings'
import { todayISO, addDaysToISO, formatWindowLabel, dateRange } from '@/lib/utils'
import { OFF_NIGHT_THRESHOLD } from '@/lib/constants'

const DEMO_ROSTER = `G  Connor Hellebuyck  WPG  Active
G  Andrei Vasilevskiy  TBL  Active
C  Nathan MacKinnon  COL  Active
C  Tage Thompson  BUF  Active
LW  Matthew Tkachuk  FLA  Active
LW  Kyle Connor  WPG  Active
RW  Nikita Kucherov  TBL  Active
RW  William Nylander  TOR  Active
D  Cale Makar  COL  Active
D  Victor Hedman  TBL  Active
D  John Carlson  WSH  Active
D  Dougie Hamilton  NJD  Active
Util  Sam Reinhart  FLA  Active
BN  Jack Hughes  NJD  Active
BN  Tim Stutzle  OTT  Active
BN  Alex DeBrincat  DET  Active
IR  Mitch Marner  TOR  Injured`

type ViewMode = 'input' | 'results'
type AnalyzeState = 'idle' | 'loading' | 'done' | 'error'

interface ApiResponse {
  parseWarnings: ParseResult['warnings']
  analysis: AnalysisResult & { _schedule?: WeeklySchedule }
}

export default function AnalyzerPage() {
  const [view, setView] = useState<ViewMode>('input')
  const [rosterText, setRosterText] = useState('')
  const [parseResult, setParseResult] = useState<ParseResult | null>(null)
  const [settings, setSettings] = useState<Partial<LeagueSettings>>({
    format: 'daily',
    scoringSystem: 'h2h-cats',
    waiverDay: 2,
    targetWindow: { start: todayISO(), end: addDaysToISO(todayISO(), 6) },
  })
  const [analyzeState, setAnalyzeState] = useState<AnalyzeState>('idle')
  const [apiResult, setApiResult] = useState<ApiResponse | null>(null)
  const [scheduleData, setScheduleData] = useState<WeeklySchedule | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)

  // Live parse on text change
  useEffect(() => {
    if (!rosterText.trim()) {
      setParseResult(null)
      return
    }
    const result = parseRosterText(rosterText)
    setParseResult(result)
  }, [rosterText])

  const handleLoadDemo = useCallback(() => {
    setRosterText(DEMO_ROSTER)
  }, [])

  const handleAnalyze = async () => {
    if (!rosterText.trim()) return

    setAnalyzeState('loading')
    setErrorMsg('')

    try {
      const body = {
        rosterText,
        leagueSettings: {
          format: settings.format ?? 'daily',
          scoringSystem: settings.scoringSystem ?? 'h2h-cats',
          waiverDay: settings.waiverDay ?? 2,
          rosterSlots: settings.rosterSlots,
          targetWindow: settings.targetWindow ?? {
            start: todayISO(),
            end: addDaysToISO(todayISO(), 6),
          },
        },
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Analysis failed.')
      }

      const data = (await res.json()) as ApiResponse
      setApiResult(data)

      // Fetch the schedule separately for the calendar component
      const schedRes = await fetch(
        `/api/schedule/WPG?start=${body.leagueSettings.targetWindow!.start}&end=${body.leagueSettings.targetWindow!.end}`,
      )

      // We'll construct a minimal WeeklySchedule from the analysis result's offNightDates
      // The calendar uses the schedule to show density — we'll build a synthetic one
      // In a future iteration, the API can return the schedule directly
      setScheduleData(null) // handled via useScheduleFromResult below

      setAnalyzeState('done')
      setView('results')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error')
      setAnalyzeState('error')
    }
  }

  const handleCopy = async () => {
    if (!apiResult) return
    const rec = apiResult.analysis.recommendation
    const text = [
      `Puck Edge Analysis — ${formatWindowLabel(apiResult.analysis.windowStart, apiResult.analysis.windowEnd)}`,
      '',
      `Recommendation: ${rec.headline}`,
      `Confidence: ${rec.confidence.toUpperCase()}`,
      '',
      rec.reasoning,
      '',
      rec.alternatives.length > 0 ? 'Alternatives:\n' + rec.alternatives.map((a, i) => `${i + 1}. ${a}`).join('\n') : '',
      rec.notes.length > 0 ? '\nNotes:\n' + rec.notes.map((n) => `• ${n}`).join('\n') : '',
    ]
      .filter(Boolean)
      .join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API not available
    }
  }

  const windowLabel = settings.targetWindow
    ? formatWindowLabel(settings.targetWindow.start, settings.targetWindow.end)
    : ''

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
          Lineup Analyzer
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Paste your roster, set your league, and get expert advice in seconds.
        </p>
      </div>

      {view === 'input' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left column: roster + parsed table */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <RosterPasteBox
              value={rosterText}
              onChange={setRosterText}
              parseResult={parseResult}
              onLoadDemo={handleLoadDemo}
            />
            {parseResult && parseResult.parsedLines > 0 && (
              <ParsedRosterTable parseResult={parseResult} />
            )}
          </div>

          {/* Right column: settings + analyze button */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div
              className="rounded-xl p-5"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <LeagueSettingsForm value={settings} onChange={setSettings} />
            </div>

            {/* Analyze button */}
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!rosterText.trim() || analyzeState === 'loading'}
              className="w-full py-3.5 rounded-lg font-bold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: rosterText.trim() ? 'var(--accent)' : 'var(--bg-muted)',
                color: rosterText.trim() ? '#0d1117' : 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
            >
              {analyzeState === 'loading' ? (
                <span className="flex items-center justify-center gap-2">
                  <SpinnerIcon />
                  Analyzing…
                </span>
              ) : (
                'Analyze Lineup →'
              )}
            </button>

            {analyzeState === 'error' && (
              <div
                className="rounded-lg px-4 py-3 text-sm"
                style={{ background: 'rgba(248,81,73,0.1)', color: 'var(--danger)', border: '1px solid rgba(248,81,73,0.3)' }}
              >
                {errorMsg}
              </div>
            )}

            {windowLabel && (
              <p className="text-xs text-center" style={{ color: 'var(--text-subtle)' }}>
                Analysis window: {windowLabel}
              </p>
            )}
          </div>
        </div>
      )}

      {view === 'results' && apiResult && (
        <div className="flex flex-col gap-6">
          {/* Results header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
                Analysis Results
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {apiResult.analysis.playerScheduleMaps.length} players analyzed ·{' '}
                {windowLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView('input')}
              className="text-sm px-4 py-2 rounded-lg transition-colors"
              style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              ← Edit Roster
            </button>
          </div>

          {/* Off-night callout */}
          {apiResult.analysis.offNightDates.length > 0 && (
            <div
              className="rounded-lg px-4 py-3 text-sm flex items-start gap-3"
              style={{
                background: 'rgba(88,166,255,0.07)',
                border: '1px solid rgba(88,166,255,0.25)',
                color: 'var(--text-muted)',
              }}
            >
              <span style={{ color: 'var(--accent)', fontSize: '16px' }}>★</span>
              <span>
                <strong style={{ color: 'var(--accent)' }}>Off-night advantage detected</strong> on{' '}
                {apiResult.analysis.offNightDates.join(', ')} — keep your lineup active on these dates to pull ahead.
              </span>
            </div>
          )}

          {/* Recommendation */}
          <AnalysisSummary
            result={apiResult.analysis}
            onCopy={handleCopy}
            copied={copied}
          />

          {/* Schedule Calendar */}
          <ScheduleCalendarWithSchedule
            maps={apiResult.analysis.playerScheduleMaps}
            windowStart={apiResult.analysis.windowStart}
            windowEnd={apiResult.analysis.windowEnd}
            offNightDates={apiResult.analysis.offNightDates}
          />

          {/* Waiver Rankings */}
          <WaiverRankings targets={apiResult.analysis.waiverTargets} />

          {/* Slot conflicts */}
          {apiResult.analysis.slotConflicts.length > 0 && (
            <div
              className="rounded-xl overflow-hidden"
              style={{ border: '1px solid var(--border)' }}
            >
              <div
                className="px-4 py-3"
                style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}
              >
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                  ⚠ Slot Conflicts ({apiResult.analysis.slotConflicts.length})
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Nights where more players are available than active slots allow.
                </p>
              </div>
              <ul>
                {apiResult.analysis.slotConflicts.map((c, i) => (
                  <li
                    key={`${c.date}-${c.position}-${i}`}
                    className="px-4 py-3 text-sm"
                    style={{
                      background: i % 2 === 0 ? 'var(--bg-card)' : 'var(--bg)',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span style={{ color: 'var(--warning)' }}>{c.date}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {' '}— {c.position} slot: {c.players.length} eligible, {c.availableSlots} slot{c.availableSlots !== 1 ? 's' : ''}.{' '}
                      Bench {c.conflictCount} player{c.conflictCount !== 1 ? 's' : ''}.
                    </span>
                    <div className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
                      {c.players.map((p) => p.name).join(' · ')}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Calendar shim: build schedule from analysis maps data ────────────────────

function buildScheduleFromMaps(
  maps: PlayerScheduleMap[],
  windowStart: string,
  windowEnd: string,
): WeeklySchedule {
  const gamesByDay: WeeklySchedule['gamesByDay'] = {}

  for (const date of dateRange(windowStart, windowEnd)) {
    gamesByDay[date] = []
  }

  // Collect teams per day
  const teamsOnDay = new Map<string, Set<string>>()
  for (const m of maps) {
    for (const d of m.gameDates) {
      if (!teamsOnDay.has(d)) teamsOnDay.set(d, new Set())
      teamsOnDay.get(d)!.add(m.player.team)
    }
  }

  for (const [date, teams] of teamsOnDay) {
    if (!gamesByDay[date]) gamesByDay[date] = []
    const teamsArr = [...teams]
    const isOffNight = teamsArr.length <= OFF_NIGHT_THRESHOLD
    // Create one synthetic game slot per team pair so density shows correctly
    for (let i = 0; i < teamsArr.length - 1; i += 2) {
      gamesByDay[date].push({
        date,
        homeTeam: teamsArr[i] as NHLTeamCode,
        awayTeam: (teamsArr[i + 1] ?? teamsArr[i]) as NHLTeamCode,
        gameId: `synthetic-${date}-${i}`,
        isOffNight,
      })
    }
  }

  return { windowStart, windowEnd, gamesByDay }
}

function ScheduleCalendarWithSchedule({
  maps,
  windowStart,
  windowEnd,
  offNightDates,
}: {
  maps: PlayerScheduleMap[]
  windowStart: string
  windowEnd: string
  offNightDates: string[]
}) {
  const schedule = buildScheduleFromMaps(maps, windowStart, windowEnd)

  // Mark off-night dates correctly using analysis result data
  for (const date of offNightDates) {
    if (schedule.gamesByDay[date]) {
      schedule.gamesByDay[date] = schedule.gamesByDay[date].map((g) => ({
        ...g,
        isOffNight: true,
      }))
    }
  }

  return <ScheduleCalendar maps={maps} schedule={schedule} />
}

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  )
}
