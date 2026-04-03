import type { GameSlot, WeeklySchedule, NHLTeamCode } from '@/types'
import { OFF_NIGHT_THRESHOLD } from '@/lib/constants'
import { dateRange } from '@/lib/utils'

// ─── Schedule engine ──────────────────────────────────────────────────────────

/**
 * Given a flat list of game slots, annotate each with isOffNight based on
 * how many teams are playing that day across all games.
 */
export function annotateOffNights(games: Omit<GameSlot, 'isOffNight'>[]): GameSlot[] {
  // Build a map of date → set of teams playing
  const teamsByDate = new Map<string, Set<NHLTeamCode>>()

  for (const g of games) {
    if (!teamsByDate.has(g.date)) teamsByDate.set(g.date, new Set())
    teamsByDate.get(g.date)!.add(g.homeTeam)
    teamsByDate.get(g.date)!.add(g.awayTeam)
  }

  return games.map((g) => ({
    ...g,
    isOffNight: (teamsByDate.get(g.date)?.size ?? 0) <= OFF_NIGHT_THRESHOLD,
  }))
}

/**
 * Organize an array of GameSlots into a WeeklySchedule keyed by date.
 * Ensures every date in the window appears (even if no games).
 */
export function buildWeeklySchedule(
  games: GameSlot[],
  windowStart: string,
  windowEnd: string,
): WeeklySchedule {
  const gamesByDay: Record<string, GameSlot[]> = {}

  // Initialize all days in window
  for (const date of dateRange(windowStart, windowEnd)) {
    gamesByDay[date] = []
  }

  // Place games
  for (const game of games) {
    if (game.date >= windowStart && game.date <= windowEnd) {
      if (!gamesByDay[game.date]) gamesByDay[game.date] = []
      gamesByDay[game.date].push(game)
    }
  }

  return { windowStart, windowEnd, gamesByDay }
}

/**
 * Find all games for a specific team in a WeeklySchedule.
 */
export function getTeamGames(schedule: WeeklySchedule, team: NHLTeamCode): GameSlot[] {
  const result: GameSlot[] = []
  for (const games of Object.values(schedule.gamesByDay)) {
    for (const g of games) {
      if (g.homeTeam === team || g.awayTeam === team) {
        result.push(g)
      }
    }
  }
  return result.sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Get dates (YYYY-MM-DD) on which a specific team plays.
 */
export function getTeamGameDates(schedule: WeeklySchedule, team: NHLTeamCode): string[] {
  return getTeamGames(schedule, team).map((g) => g.date)
}

/**
 * Returns dates classified as off-nights within the schedule.
 */
export function getOffNightDates(schedule: WeeklySchedule): string[] {
  const offNightSet = new Set<string>()
  for (const [date, games] of Object.entries(schedule.gamesByDay)) {
    if (games.some((g) => g.isOffNight)) offNightSet.add(date)
  }
  return [...offNightSet].sort()
}

/**
 * Count games per team across a schedule window.
 * Returns a map of team → game count.
 */
export function countGamesByTeam(schedule: WeeklySchedule): Map<NHLTeamCode, number> {
  const counts = new Map<NHLTeamCode, number>()
  for (const games of Object.values(schedule.gamesByDay)) {
    for (const g of games) {
      counts.set(g.homeTeam, (counts.get(g.homeTeam) ?? 0) + 1)
      counts.set(g.awayTeam, (counts.get(g.awayTeam) ?? 0) + 1)
    }
  }
  return counts
}

/**
 * Get a simple 7-value schedule density array  (games per day across the league).
 */
export function getLeagueDensityByDay(schedule: WeeklySchedule): Array<{ date: string; gameCount: number; teamCount: number; isOffNight: boolean }> {
  return Object.entries(schedule.gamesByDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, games]) => {
      const teams = new Set<NHLTeamCode>()
      for (const g of games) {
        teams.add(g.homeTeam)
        teams.add(g.awayTeam)
      }
      return {
        date,
        gameCount: games.length,
        teamCount: teams.size,
        isOffNight: teams.size <= OFF_NIGHT_THRESHOLD,
      }
    })
}
