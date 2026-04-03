import type {
  Player,
  RosteredPlayer,
  LeagueSettings,
  WeeklySchedule,
  PlayerScheduleMap,
  SlotConflict,
  ScheduleInsight,
  AnalysisResult,
  Position,
  RosterSlot,
} from '@/types'
import {
  getTeamGameDates,
  getOffNightDates,
  getTeamGames,
  getLeagueDensityByDay,
} from '@/domain/schedule/engine'
import { rankWaiverTargets } from '@/domain/analysis/waiver-ranker'
import { detectSlotConflicts } from '@/domain/analysis/slot-simulator'
import { TIER_WEIGHTS, OFF_NIGHT_BONUS, ACTIVE_ROSTER_SLOTS } from '@/lib/constants'

// ─── Analysis engine ──────────────────────────────────────────────────────────

/**
 * Core orchestration: given a parsed roster, league settings, and schedule,
 * produce a complete AnalysisResult.
 */
export function runAnalysis(
  rosterPlayers: RosteredPlayer[],
  settings: LeagueSettings,
  schedule: WeeklySchedule,
  availablePlayers: Player[],
): AnalysisResult {
  const { windowStart, windowEnd } = schedule
  const offNightDates = getOffNightDates(schedule)
  const density = getLeagueDensityByDay(schedule)

  // Build per-player schedule maps
  const playerScheduleMaps = rosterPlayers.map((rp) =>
    buildPlayerScheduleMap(rp, schedule, offNightDates),
  )

  // Detect slot conflicts
  const slotConflicts = detectSlotConflicts(playerScheduleMaps, settings)

  // Mark players with conflicts
  const conflictedDates = new Set(slotConflicts.map((c) => c.date))
  for (const psm of playerScheduleMaps) {
    if (psm.gameDates.some((d) => conflictedDates.has(d))) {
      psm.hasSlotConflict = true
    }
  }

  // Generate insights
  const insights = generateInsights(playerScheduleMaps, schedule, density, offNightDates, settings)

  // Rank waiver targets from available players not already rostered
  const rosteredIds = new Set(rosterPlayers.map((rp) => rp.player.id))
  const freeAgents = availablePlayers.filter((p) => !rosteredIds.has(p.id))
  const waiverTargets = rankWaiverTargets(freeAgents, schedule, offNightDates, playerScheduleMaps, settings)

  // Build top-level recommendation
  const recommendation = generateRecommendation(playerScheduleMaps, waiverTargets, slotConflicts, insights, settings)

  return {
    generatedAt: new Date().toISOString(),
    windowStart,
    windowEnd,
    playerScheduleMaps,
    slotConflicts,
    insights,
    waiverTargets,
    recommendation,
    offNightDates,
  }
}

// ─── Player schedule map builder ──────────────────────────────────────────────

export function buildPlayerScheduleMap(
  rp: RosteredPlayer,
  schedule: WeeklySchedule,
  offNightDates: string[],
): PlayerScheduleMap {
  const { player, slot } = rp
  const gameDates = getTeamGameDates(schedule, player.team)
  const games = getTeamGames(schedule, player.team)

  const offNightSet = new Set(offNightDates)
  const offNightGames = gameDates.filter((d) => offNightSet.has(d)).length

  const isOnBench = slot === 'BN' || slot === 'IR' || slot === 'NA'
  const isStartable = gameDates.length > 0 && !['ir', 'ir-ltir', 'o'].includes(player.status)

  // Window score: sum game values, bonus for off-nights, weighted by player tier
  const tierWeight = TIER_WEIGHTS[player.tier]
  let rawScore = 0
  for (const game of games) {
    const bonus = offNightSet.has(game.date) ? OFF_NIGHT_BONUS : 1.0
    rawScore += bonus
  }
  const windowScore = Math.round(rawScore * tierWeight * 10) / 10

  return {
    player,
    slot,
    gameDates,
    gamesInWindow: gameDates.length,
    offNightGames,
    windowScore,
    isStartable,
    hasSlotConflict: false, // populated later
  }
}

// ─── Insight generation ───────────────────────────────────────────────────────

function generateInsights(
  maps: PlayerScheduleMap[],
  schedule: WeeklySchedule,
  density: ReturnType<typeof getLeagueDensityByDay>,
  offNightDates: string[],
  settings: LeagueSettings,
): ScheduleInsight[] {
  const insights: ScheduleInsight[] = []

  // Off-night insights
  for (const date of offNightDates) {
    const playersOnOffNight = maps.filter(
      (m) => m.gameDates.includes(date) && m.isStartable,
    )
    if (playersOnOffNight.length > 0) {
      const names = playersOnOffNight.slice(0, 3).map((m) => m.player.name).join(', ')
      const extra = playersOnOffNight.length > 3 ? ` +${playersOnOffNight.length - 3} more` : ''
      insights.push({
        type: 'off-night',
        date,
        message: `Off-night advantage — ${names}${extra} play while most of the league is dark.`,
        affectedTeams: playersOnOffNight.map((m) => m.player.team),
        severity: 'positive',
      })
    }
  }

  // Crowded nights (≥ 24 teams playing → tough to slot everyone)
  for (const day of density) {
    if (day.teamCount >= 24) {
      const playersOnNight = maps.filter(
        (m) => m.gameDates.includes(day.date) && m.isStartable,
      )
      const startableSlots = countStartableSlots(settings)
      if (playersOnNight.length > startableSlots) {
        insights.push({
          type: 'crowded-night',
          date: day.date,
          message: `Crowded night — ${playersOnNight.length} rostered players have games but you only have ${startableSlots} active slots. Lineup decisions required.`,
          severity: 'warning',
        })
      }
    }
  }

  // Back-to-back detection (team plays consecutive days)
  const teamGameDatesCache = new Map<string, string[]>()
  for (const m of maps) {
    const key = m.player.team
    if (!teamGameDatesCache.has(key)) {
      teamGameDatesCache.set(key, m.gameDates)
    }
  }
  for (const [team, dates] of teamGameDatesCache) {
    for (let i = 0; i < dates.length - 1; i++) {
      const d1 = dates[i]
      const d2 = dates[i + 1]
      const diff = (new Date(d2).getTime() - new Date(d1).getTime()) / 86400000
      if (diff === 1) {
        insights.push({
          type: 'back-to-back',
          date: d1,
          message: `${team} plays back-to-back (${d1} / ${d2}). Goalie decisions may be affected.`,
          affectedTeams: [team as import('@/types').NHLTeamCode],
          severity: 'info',
        })
        break // only flag once per team
      }
    }
  }

  // Soft week: any player with 0 games
  const zeroGames = maps.filter(
    (m) => m.gamesInWindow === 0 && m.slot !== 'IR' && m.slot !== 'NA',
  )
  for (const m of zeroGames) {
    insights.push({
      type: 'soft-week',
      message: `${m.player.name} (${m.player.team}) has NO games this week — consider streaming from waivers.`,
      severity: 'warning',
    })
  }

  return insights
}

// ─── Recommendation generator ─────────────────────────────────────────────────

function generateRecommendation(
  maps: PlayerScheduleMap[],
  waiverTargets: AnalysisResult['waiverTargets'],
  slotConflicts: SlotConflict[],
  insights: ScheduleInsight[],
  settings: LeagueSettings,
): AnalysisResult['recommendation'] {
  const { start: windowStart, end: windowEnd } = settings.targetWindow

  // Find the bench player with the worst schedule
  const benchPlayers = maps.filter((m) => m.slot === 'BN' && m.player.status === 'active')
  benchPlayers.sort((a, b) => a.windowScore - b.windowScore)
  const worstBench = benchPlayers[0]

  // Top waiver target
  const topWaiver = waiverTargets[0]

  const warnings = insights.filter((i) => i.severity === 'warning')
  const positives = insights.filter((i) => i.severity === 'positive')

  // Case 1: injured starter — strong add/drop recommendation
  const injuredStarters = maps.filter(
    (m) => ACTIVE_ROSTER_SLOTS.includes(m.slot as RosterSlot) && (m.player.status === 'ir' || m.player.status === 'ir-ltir'),
  )
  if (injuredStarters.length > 0 && topWaiver) {
    const injured = injuredStarters[0]
    return {
      headline: `Add ${topWaiver.player.name} while ${injured.player.name} is sidelined.`,
      action: 'add-drop',
      confidence: 'high',
      reasoning: `${injured.player.name} is on IR and contributing nothing this week. ${topWaiver.player.name} (${topWaiver.player.team}) has ${topWaiver.gamesInWindow} games in the window with a schedule score of ${topWaiver.windowScore.toFixed(1)} — a clear improvement.`,
      alternatives: waiverTargets.slice(1, 3).map(
        (t) => `${t.player.name} (${t.player.team}, ${t.gamesInWindow} GP, score ${t.windowScore.toFixed(1)})`,
      ),
      notes: [
        `${injured.player.name} is IR-eligible — move them to IR to free the roster spot.`,
        warnings.length > 0 ? warnings[0].message : '',
      ].filter(Boolean),
      priority: 'urgent',
    }
  }

  // Case 2: player with 0 games — streaming play
  const zeroGameBench = benchPlayers.find((m) => m.gamesInWindow === 0)
  if (zeroGameBench && topWaiver && topWaiver.gamesInWindow >= 3) {
    return {
      headline: `Stream ${topWaiver.player.name} over ${zeroGameBench.player.name} this week.`,
      action: 'stream',
      confidence: 'high',
      reasoning: `${zeroGameBench.player.name} (${zeroGameBench.player.team}) has zero games in your target window. ${topWaiver.player.name} has ${topWaiver.gamesInWindow} games including ${topWaiver.offNightGames} off-night${topWaiver.offNightGames !== 1 ? 's' : ''}, giving you clear value.`,
      alternatives: waiverTargets.slice(1, 3).map(
        (t) => `${t.player.name} — ${t.gamesInWindow} GP, ${t.reason}`,
      ),
      notes: positives.slice(0, 2).map((p) => p.message),
      priority: 'normal',
    }
  }

  // Case 3: streaming candidate vs weak bench player
  if (worstBench && topWaiver && topWaiver.windowScore > worstBench.windowScore * 0.8) {
    return {
      headline: `Consider adding ${topWaiver.player.name} over ${worstBench.player.name}.`,
      action: 'stream',
      confidence: 'medium',
      reasoning: `${topWaiver.player.name} scores ${topWaiver.windowScore.toFixed(1)} for the week vs ${worstBench.player.name}'s ${worstBench.windowScore.toFixed(1)}. The schedule edge tips the decision toward streaming.`,
      alternatives: waiverTargets.slice(1, 3).map(
        (t) => `${t.player.name} — ${t.gamesInWindow} GP, ${t.reason}`,
      ),
      notes: positives.slice(0, 2).map((p) => p.message),
      priority: 'normal',
    }
  }

  // Case 4: hold — roster in good shape
  const bestPlayer = [...maps].sort((a, b) => b.windowScore - a.windowScore)[0]
  return {
    headline: `Your roster is in solid shape — ride ${bestPlayer?.player.name ?? 'your core'} this week.`,
    action: 'hold',
    confidence: slotConflicts.length === 0 ? 'high' : 'medium',
    reasoning: `Your schedule maps out well. ${positives.length > 0 ? positives[0].message : 'No major issues detected.'}`,
    alternatives: topWaiver
      ? [`Monitor ${topWaiver.player.name} on waivers (${topWaiver.gamesInWindow} GP, ${topWaiver.reason})`]
      : [],
    notes: [
      slotConflicts.length > 0
        ? `Watch for ${slotConflicts.length} slot conflict${slotConflicts.length !== 1 ? 's' : ''} this week.`
        : '',
      warnings.length > 0 ? warnings[0].message : '',
    ].filter(Boolean),
    priority: 'low',
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function countStartableSlots(settings: LeagueSettings): number {
  const s = settings.rosterSlots
  return s.C + s.LW + s.RW + s.D + s.G + s.Util
}
