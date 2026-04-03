import type { GameSlot, WeeklySchedule, Player, NHLTeamCode } from '@/types'

/**
 * IScheduleProvider — abstraction over any NHL schedule data source.
 *
 * Implementations:
 *  - MockScheduleProvider: returns static data (MVP/dev/test)
 *  - NHLApiProvider: calls api-web.nhle.com/v1 (production)
 */
export interface IScheduleProvider {
  /**
   * Get all games in a date window.
   * Returns annotated GameSlots (isOffNight already computed).
   */
  getScheduleForWindow(start: string, end: string): Promise<WeeklySchedule>

  /**
   * Get games for a specific team in a date window.
   */
  getTeamSchedule(team: NHLTeamCode, start: string, end: string): Promise<GameSlot[]>

  /**
   * Get a list of players available to add (free agents).
   * In mock mode returns a curated subset of PLAYER_DATABASE.
   * In production this would require league API access.
   */
  getAvailablePlayers(): Promise<Player[]>
}
