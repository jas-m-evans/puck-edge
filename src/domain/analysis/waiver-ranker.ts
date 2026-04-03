import type { Player, WeeklySchedule, PlayerScheduleMap, LeagueSettings, WaiverTarget } from '@/types'
import { getTeamGameDates, getTeamGames } from '@/domain/schedule/engine'
import { TIER_WEIGHTS, OFF_NIGHT_BONUS } from '@/lib/constants'

/**
 * Score and rank free-agent players as waiver targets for the target window.
 *
 * Scoring formula:
 *   raw = Σ(1 + OFF_NIGHT_BONUS if off-night) over all games in window
 *   score = raw × TIER_WEIGHT × (1 - injury_risk)
 *
 * Drop suggestion: the rostered bench player with the lowest window score
 * whose positions overlap with the target.
 */
export function rankWaiverTargets(
  freeAgents: Player[],
  schedule: WeeklySchedule,
  offNightDates: string[],
  rosteredMaps: PlayerScheduleMap[],
  settings: LeagueSettings,
  limit = 8,
): WaiverTarget[] {
  const offNightSet = new Set(offNightDates)

  // Pre-compute bench player maps for drop suggestions
  const benchMaps = rosteredMaps.filter(
    (m) => m.slot === 'BN' && m.player.status !== 'ir' && m.player.status !== 'ir-ltir',
  )

  const scored: (WaiverTarget & { _score: number })[] = []

  for (const player of freeAgents) {
    const gameDates = getTeamGameDates(schedule, player.team)
    const games = getTeamGames(schedule, player.team)

    if (gameDates.length === 0) continue // no games this week — skip

    const offNightGames = gameDates.filter((d) => offNightSet.has(d)).length

    // Raw score
    let raw = 0
    for (const g of games) {
      raw += offNightSet.has(g.date) ? OFF_NIGHT_BONUS : 1.0
    }

    const injuryPenalty = player.status === 'dtd' ? 0.15 : player.status === 'o' ? 0.5 : 0
    const windowScore = Math.round(raw * TIER_WEIGHTS[player.tier] * (1 - injuryPenalty) * 10) / 10

    // Find the best drop candidate: bench player with overlapping positions and lowest score
    const suggestedDrop = findDropCandidate(player, benchMaps, windowScore) ?? null

    const reason = buildReason(player, gameDates, offNightGames, schedule)
    const riskLevel = player.status === 'active' ? 'low' : player.status === 'dtd' ? 'medium' : 'high'

    scored.push({
      player,
      rank: 0, // filled below
      gamesInWindow: gameDates.length,
      offNightGames,
      windowScore,
      riskLevel,
      reason,
      suggestedDrop,
      _score: windowScore,
    })
  }

  // Sort descending by score
  scored.sort((a, b) => b._score - a._score)

  return scored.slice(0, limit).map((t, i) => {
    const { _score: _, ...rest } = t
    return { ...rest, rank: i + 1 }
  })
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function findDropCandidate(
  target: Player,
  benchMaps: PlayerScheduleMap[],
  targetScore: number,
): Player | undefined {
  // Filter bench players whose positions overlap with target
  const eligible = benchMaps.filter((m) =>
    m.player.positions.some((pos) => target.positions.includes(pos)),
  )

  if (eligible.length === 0) return undefined

  // Among those with lower window score than target, pick the worst
  const inferior = eligible.filter((m) => m.windowScore < targetScore)
  if (inferior.length === 0) return undefined

  inferior.sort((a, b) => a.windowScore - b.windowScore)
  return inferior[0].player
}

function buildReason(
  player: Player,
  gameDates: string[],
  offNightGames: number,
  schedule: WeeklySchedule,
): string {
  const parts: string[] = []

  parts.push(`${gameDates.length} game${gameDates.length !== 1 ? 's' : ''} in window`)

  if (offNightGames > 0) {
    parts.push(`${offNightGames} off-night${offNightGames !== 1 ? 's' : ''}`)
  }

  if (player.status === 'dtd') {
    parts.push('Day-to-day — monitor')
  }

  if (typeof player.publicOwnershipPct === 'number') {
    parts.push(`~${player.publicOwnershipPct}% Yahoo rostered`)
  }

  const tierLabels: Record<string, string> = {
    elite: 'elite producer',
    good: 'solid contributor',
    average: 'streaming option',
    depth: 'streamable depth',
  }
  parts.push(tierLabels[player.tier] ?? 'available')

  return parts.join(' · ')
}
