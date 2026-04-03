import type { IScheduleProvider } from './types'
import type { GameSlot, WeeklySchedule, Player, NHLTeamCode } from '@/types'
import { annotateOffNights, buildWeeklySchedule } from '@/domain/schedule/engine'
import { PLAYER_DATABASE } from '@/services/player-metadata'

// ─── NHL Public API types ─────────────────────────────────────────────────────

interface NHLApiGame {
  id: number
  gameDate: string
  homeTeam: { abbrev: string }
  awayTeam: { abbrev: string }
}

interface NHLApiScheduleResponse {
  gameWeek?: Array<{
    date: string
    games: NHLApiGame[]
  }>
  games?: NHLApiGame[]
}

// ─── NHL API Provider ─────────────────────────────────────────────────────────

/**
 * Calls the unofficial NHL public API at api-web.nhle.com/v1.
 * This API has no official SLA — always have MockScheduleProvider as fallback.
 *
 * Note: player availability (free agent pool) cannot be determined from the
 * public NHL API alone — it requires league-specific API access. This provider
 * returns the full player database as a proxy.
 */
export class NHLApiProvider implements IScheduleProvider {
  private baseUrl: string

  constructor(baseUrl = 'https://api-web.nhle.com/v1') {
    this.baseUrl = baseUrl
  }

  async getScheduleForWindow(start: string, end: string): Promise<WeeklySchedule> {
    const games = await this.fetchGamesForRange(start, end)
    const annotated = annotateOffNights(games)
    return buildWeeklySchedule(annotated, start, end)
  }

  async getTeamSchedule(team: NHLTeamCode, start: string, end: string): Promise<GameSlot[]> {
    const schedule = await this.getScheduleForWindow(start, end)
    const allGames = Object.values(schedule.gamesByDay).flat()
    return allGames.filter((g) => g.homeTeam === team || g.awayTeam === team)
  }

  async getAvailablePlayers(): Promise<Player[]> {
    // The public NHL API doesn't expose fantasy free-agent data.
    // Return full database — caller should filter out owned players.
    return PLAYER_DATABASE
  }

  // ─── Private helpers ────────────────────────────────────────────────────────

  private async fetchGamesForRange(
    start: string,
    end: string,
  ): Promise<Omit<GameSlot, 'isOffNight'>[]> {
    const games: Omit<GameSlot, 'isOffNight'>[] = []

    // NHL API supports schedule by date range via /schedule/YYYY-MM-DD
    let current = start
    while (current <= end) {
      try {
        const fetched = await this.fetchDay(current)
        games.push(...fetched)
      } catch {
        // Silently skip days that fail — log in production
      }
      // Advance by 1 day
      const d = new Date(current + 'T12:00:00')
      d.setDate(d.getDate() + 1)
      current = d.toISOString().slice(0, 10)
    }

    return games
  }

  private async fetchDay(date: string): Promise<Omit<GameSlot, 'isOffNight'>[]> {
    const res = await fetch(`${this.baseUrl}/schedule/${date}`, {
      next: { revalidate: 3600 }, // Next.js fetch cache: 1 hour
    })

    if (!res.ok) return []

    const data = (await res.json()) as NHLApiScheduleResponse

    const rawGames: NHLApiGame[] = []
    if (data.gameWeek) {
      for (const week of data.gameWeek) {
        rawGames.push(...week.games)
      }
    } else if (data.games) {
      rawGames.push(...data.games)
    }

    return rawGames
      .filter((g) => g.gameDate?.slice(0, 10) === date)
      .map((g) => ({
        date,
        homeTeam: this.normalizeTeam(g.homeTeam.abbrev),
        awayTeam: this.normalizeTeam(g.awayTeam.abbrev),
        gameId: `nhl-${g.id}`,
      }))
  }

  private normalizeTeam(abbrev: string): NHLTeamCode {
    // Utah Hockey Club was previously ARI
    if (abbrev === 'ARI' || abbrev === 'UTAH') return 'UTA'
    return abbrev as NHLTeamCode
  }
}
