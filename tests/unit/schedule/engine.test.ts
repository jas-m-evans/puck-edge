import { describe, it, expect } from 'vitest'
import {
  annotateOffNights,
  buildWeeklySchedule,
  getTeamGames,
  getTeamGameDates,
  getOffNightDates,
  countGamesByTeam,
} from '@/domain/schedule/engine'
import type { GameSlot } from '@/types'

const SAMPLE_GAMES: Omit<GameSlot, 'isOffNight'>[] = [
  // Off-night: only 2 games = 4 teams
  { date: '2026-04-03', homeTeam: 'TBL', awayTeam: 'FLA', gameId: 'g1' },
  { date: '2026-04-03', homeTeam: 'BOS', awayTeam: 'CBJ', gameId: 'g2' },

  // Busy night: 6 games = 12 teams (above OFF_NIGHT_THRESHOLD of 10)
  { date: '2026-04-04', homeTeam: 'NYR', awayTeam: 'NJD', gameId: 'g3' },
  { date: '2026-04-04', homeTeam: 'WSH', awayTeam: 'PIT', gameId: 'g4' },
  { date: '2026-04-04', homeTeam: 'DAL', awayTeam: 'MIN', gameId: 'g5' },
  { date: '2026-04-04', homeTeam: 'EDM', awayTeam: 'CGY', gameId: 'g6' },
  { date: '2026-04-04', homeTeam: 'VAN', awayTeam: 'SEA', gameId: 'g7' },
  { date: '2026-04-04', homeTeam: 'STL', awayTeam: 'CHI', gameId: 'g8' },
]

describe('annotateOffNights', () => {
  it('marks dates with ≤10 teams as off-nights', () => {
    const annotated = annotateOffNights(SAMPLE_GAMES)
    const april3 = annotated.filter((g) => g.date === '2026-04-03')
    expect(april3.every((g) => g.isOffNight)).toBe(true)
  })

  it('marks dates with >10 teams as regular nights', () => {
    const annotated = annotateOffNights(SAMPLE_GAMES)
    const april4 = annotated.filter((g) => g.date === '2026-04-04')
    expect(april4.every((g) => !g.isOffNight)).toBe(true)
  })
})

describe('buildWeeklySchedule', () => {
  it('includes all days in the window even if no games', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-05')
    expect(Object.keys(schedule.gamesByDay)).toContain('2026-04-05')
    expect(schedule.gamesByDay['2026-04-05']).toHaveLength(0)
  })

  it('places games on correct dates', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-04')
    expect(schedule.gamesByDay['2026-04-03']).toHaveLength(2)
    expect(schedule.gamesByDay['2026-04-04']).toHaveLength(6)
  })
})

describe('getTeamGames', () => {
  it('returns games for a team as home and away', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-04')
    const tblGames = getTeamGames(schedule, 'TBL')
    expect(tblGames).toHaveLength(1)
    expect(tblGames[0].date).toBe('2026-04-03')
  })

  it('returns empty array for teams with no games', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-04')
    expect(getTeamGames(schedule, 'WPG')).toHaveLength(0)
  })
})

describe('getTeamGameDates', () => {
  it('returns sorted date strings', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-05')
    const dates = getTeamGameDates(schedule, 'TBL')
    expect(dates).toEqual(['2026-04-03'])
  })
})

describe('getOffNightDates', () => {
  it('identifies off-night dates', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-04')
    const offNights = getOffNightDates(schedule)
    expect(offNights).toContain('2026-04-03')
    expect(offNights).not.toContain('2026-04-04')
  })
})

describe('countGamesByTeam', () => {
  it('correctly counts games per team', () => {
    const games = annotateOffNights(SAMPLE_GAMES)
    const schedule = buildWeeklySchedule(games, '2026-04-03', '2026-04-04')
    const counts = countGamesByTeam(schedule)
    expect(counts.get('TBL')).toBe(1)
    expect(counts.get('NYR')).toBe(1)
    expect(counts.get('WPG')).toBeUndefined()
  })
})
