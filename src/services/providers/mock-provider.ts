import type { IScheduleProvider } from './types'
import type { GameSlot, WeeklySchedule, Player, NHLTeamCode } from '@/types'
import { annotateOffNights, buildWeeklySchedule } from '@/domain/schedule/engine'
import { PLAYER_DATABASE } from '@/services/player-metadata'

// ─── Static mock schedule data ────────────────────────────────────────────────
// Covers the week of March 30 – April 5, 2026 (late regular season).
// Each entry is a raw game without isOffNight — that's computed by annotateOffNights().

const RAW_GAMES: Omit<GameSlot, 'isOffNight'>[] = [
  // Monday March 30 — moderate night (12 teams)
  { date: '2026-03-30', homeTeam: 'TBL', awayTeam: 'FLA', gameId: 'g-20260330-1' },
  { date: '2026-03-30', homeTeam: 'BOS', awayTeam: 'PHI', gameId: 'g-20260330-2' },
  { date: '2026-03-30', homeTeam: 'WSH', awayTeam: 'PIT', gameId: 'g-20260330-3' },
  { date: '2026-03-30', homeTeam: 'WPG', awayTeam: 'EDM', gameId: 'g-20260330-4' },
  { date: '2026-03-30', homeTeam: 'MIN', awayTeam: 'COL', gameId: 'g-20260330-5' },
  { date: '2026-03-30', homeTeam: 'VGK', awayTeam: 'ANA', gameId: 'g-20260330-6' },

  // Tuesday March 31 — busy night (14 teams)
  { date: '2026-03-31', homeTeam: 'OTT', awayTeam: 'BUF', gameId: 'g-20260331-1' },
  { date: '2026-03-31', homeTeam: 'DET', awayTeam: 'TOR', gameId: 'g-20260331-2' },
  { date: '2026-03-31', homeTeam: 'CAR', awayTeam: 'PHI', gameId: 'g-20260331-3' },
  { date: '2026-03-31', homeTeam: 'DAL', awayTeam: 'STL', gameId: 'g-20260331-4' },
  { date: '2026-03-31', homeTeam: 'LAK', awayTeam: 'SJS', gameId: 'g-20260331-5' },
  { date: '2026-03-31', homeTeam: 'CGY', awayTeam: 'VAN', gameId: 'g-20260331-6' },
  { date: '2026-03-31', homeTeam: 'CBJ', awayTeam: 'NSH', gameId: 'g-20260331-7' },

  // Wednesday April 1 — league-wide night (20+ teams — crowded)
  { date: '2026-04-01', homeTeam: 'NYR', awayTeam: 'NYI', gameId: 'g-20260401-1' },
  { date: '2026-04-01', homeTeam: 'BOS', awayTeam: 'OTT', gameId: 'g-20260401-2' },
  { date: '2026-04-01', homeTeam: 'PIT', awayTeam: 'WSH', gameId: 'g-20260401-3' },
  { date: '2026-04-01', homeTeam: 'WPG', awayTeam: 'CGY', gameId: 'g-20260401-4' },
  { date: '2026-04-01', homeTeam: 'SEA', awayTeam: 'EDM', gameId: 'g-20260401-5' },
  { date: '2026-04-01', homeTeam: 'MIN', awayTeam: 'DAL', gameId: 'g-20260401-6' },
  { date: '2026-04-01', homeTeam: 'ANA', awayTeam: 'VGK', gameId: 'g-20260401-7' },
  { date: '2026-04-01', homeTeam: 'FLA', awayTeam: 'TBL', gameId: 'g-20260401-8' },
  { date: '2026-04-01', homeTeam: 'COL', awayTeam: 'MTL', gameId: 'g-20260401-9' },
  { date: '2026-04-01', homeTeam: 'NJD', awayTeam: 'PHI', gameId: 'g-20260401-10' },

  // Thursday April 2 — moderate (14 teams)
  { date: '2026-04-02', homeTeam: 'EDM', awayTeam: 'CGY', gameId: 'g-20260402-1' },
  { date: '2026-04-02', homeTeam: 'BUF', awayTeam: 'DET', gameId: 'g-20260402-2' },
  { date: '2026-04-02', homeTeam: 'TBL', awayTeam: 'CAR', gameId: 'g-20260402-3' },
  { date: '2026-04-02', homeTeam: 'OTT', awayTeam: 'STL', gameId: 'g-20260402-4' },
  { date: '2026-04-02', homeTeam: 'LAK', awayTeam: 'ANA', gameId: 'g-20260402-5' },
  { date: '2026-04-02', homeTeam: 'NSH', awayTeam: 'CHI', gameId: 'g-20260402-6' },
  { date: '2026-04-02', homeTeam: 'TOR', awayTeam: 'MTL', gameId: 'g-20260402-7' },

  // Friday April 3 — off-night (only 6 teams playing!)
  { date: '2026-04-03', homeTeam: 'FLA', awayTeam: 'TBL', gameId: 'g-20260403-1' },
  { date: '2026-04-03', homeTeam: 'NYR', awayTeam: 'NJD', gameId: 'g-20260403-2' },
  { date: '2026-04-03', homeTeam: 'BOS', awayTeam: 'CBJ', gameId: 'g-20260403-3' },

  // Saturday April 4 — big Saturday (20+ teams)
  { date: '2026-04-04', homeTeam: 'MTL', awayTeam: 'OTT', gameId: 'g-20260404-1' },
  { date: '2026-04-04', homeTeam: 'DET', awayTeam: 'BUF', gameId: 'g-20260404-2' },
  { date: '2026-04-04', homeTeam: 'WSH', awayTeam: 'CAR', gameId: 'g-20260404-3' },
  { date: '2026-04-04', homeTeam: 'PIT', awayTeam: 'PHI', gameId: 'g-20260404-4' },
  { date: '2026-04-04', homeTeam: 'NSH', awayTeam: 'STL', gameId: 'g-20260404-5' },
  { date: '2026-04-04', homeTeam: 'DAL', awayTeam: 'MIN', gameId: 'g-20260404-6' },
  { date: '2026-04-04', homeTeam: 'WPG', awayTeam: 'UTA', gameId: 'g-20260404-7' },
  { date: '2026-04-04', homeTeam: 'CGY', awayTeam: 'EDM', gameId: 'g-20260404-8' },
  { date: '2026-04-04', homeTeam: 'VAN', awayTeam: 'SEA', gameId: 'g-20260404-9' },
  { date: '2026-04-04', homeTeam: 'VGK', awayTeam: 'LAK', gameId: 'g-20260404-10' },

  // Sunday April 5 — light close-out (8 teams)
  { date: '2026-04-05', homeTeam: 'TOR', awayTeam: 'DET', gameId: 'g-20260405-1' },
  { date: '2026-04-05', homeTeam: 'FLA', awayTeam: 'BOS', gameId: 'g-20260405-2' },
  { date: '2026-04-05', homeTeam: 'COL', awayTeam: 'CHI', gameId: 'g-20260405-3' },
  { date: '2026-04-05', homeTeam: 'NJD', awayTeam: 'NYR', gameId: 'g-20260405-4' },
]

const ANNOTATED_GAMES: GameSlot[] = annotateOffNights(RAW_GAMES)

// ─── Mock free-agent pool ─────────────────────────────────────────────────────
// Players likely available in a typical mid-size fantasy league

const MOCK_FREE_AGENTS: Player[] = PLAYER_DATABASE.filter((p) =>
  [
    'lw-hagel', 'c-cozens', 'c-nelson', 'rw-ehlers', 'c-compher',
    'lw-rakell', 'lw-fiala', 'lw-tatar', 'c-farabee', 'g-ullmark',
    'g-markstrom', 'g-husso', 'g-sorokin', 'd-morrissey', 'd-burns',
    'd-werenski', 'd-josi', 'd-klefbom', 'g-gibson', 'rw-heinen',
  ].includes(p.id),
)

const MOCK_PUBLIC_OWNERSHIP: Record<string, number> = {
  'g-ullmark': 77,
  'g-markstrom': 93,
  'g-husso': 31,
  'g-sorokin': 88,
  'g-gibson': 22,
  'd-morrissey': 90,
  'd-burns': 62,
  'd-werenski': 71,
  'd-josi': 95,
  'rw-ehlers': 88,
  'c-cozens': 41,
  'c-nelson': 39,
  'lw-rakell': 28,
  'lw-fiala': 64,
  'c-compher': 16,
}

// ─── Provider implementation ──────────────────────────────────────────────────

export class MockScheduleProvider implements IScheduleProvider {
  async getScheduleForWindow(start: string, end: string): Promise<WeeklySchedule> {
    const filtered = ANNOTATED_GAMES.filter((g) => g.date >= start && g.date <= end)
    return buildWeeklySchedule(filtered, start, end)
  }

  async getTeamSchedule(team: NHLTeamCode, start: string, end: string): Promise<GameSlot[]> {
    return ANNOTATED_GAMES.filter(
      (g) => (g.homeTeam === team || g.awayTeam === team) && g.date >= start && g.date <= end,
    )
  }

  async getAvailablePlayers(): Promise<Player[]> {
    return MOCK_FREE_AGENTS.map((p) => ({
      ...p,
      publicOwnershipPct: MOCK_PUBLIC_OWNERSHIP[p.id],
    }))
  }
}
