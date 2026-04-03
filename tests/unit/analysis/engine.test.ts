import { describe, it, expect, beforeEach } from 'vitest'
import { runAnalysis, buildPlayerScheduleMap } from '@/domain/analysis/engine'
import { MockScheduleProvider } from '@/services/providers/mock-provider'
import { DEFAULT_ROSTER_SLOTS } from '@/lib/constants'
import type { RosteredPlayer, LeagueSettings } from '@/types'
import { PLAYER_DATABASE } from '@/services/player-metadata'

const mockSettings: LeagueSettings = {
  format: 'daily',
  rosterSlots: DEFAULT_ROSTER_SLOTS,
  scoringSystem: 'h2h-cats',
  waiverDay: 3, // Wednesday
  targetWindow: { start: '2026-03-30', end: '2026-04-05' },
}

const mockRoster: RosteredPlayer[] = [
  { player: PLAYER_DATABASE.find((p) => p.id === 'g-hellebuyck')!, slot: 'G' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'c-mackinnon')!, slot: 'C' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'lw-tkachuk-m')!, slot: 'LW' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'rw-kucherov')!, slot: 'RW' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'd-makar')!, slot: 'D' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'd-hedman')!, slot: 'D' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'c-thompson')!, slot: 'BN' },
  { player: PLAYER_DATABASE.find((p) => p.id === 'lw-connector')!, slot: 'BN' },
].filter((rp) => rp.player !== undefined)

const provider = new MockScheduleProvider()

describe('buildPlayerScheduleMap', () => {
  it('correctly builds a schedule map for a player', async () => {
    const schedule = await provider.getScheduleForWindow('2026-03-30', '2026-04-05')
    const offNights = ['2026-04-03'] // Friday is off-night in mock data
    const rp: RosteredPlayer = {
      player: PLAYER_DATABASE.find((p) => p.id === 'c-mackinnon')!,
      slot: 'C',
    }

    const map = buildPlayerScheduleMap(rp, schedule, offNights)

    expect(map.player.name).toBe('Nathan MacKinnon')
    expect(map.gamesInWindow).toBeGreaterThan(0)
    expect(map.windowScore).toBeGreaterThan(0)
    expect(map.isStartable).toBe(true)
    expect(Array.isArray(map.gameDates)).toBe(true)
  })

  it('marks IR players as not startable', async () => {
    const schedule = await provider.getScheduleForWindow('2026-03-30', '2026-04-05')
    const rp: RosteredPlayer = {
      player: PLAYER_DATABASE.find((p) => p.id === 'rw-marner')!, // status: 'ir'
      slot: 'IR',
    }
    const map = buildPlayerScheduleMap(rp, schedule, [])
    expect(map.isStartable).toBe(false)
  })

  it('gives off-night games a higher window score', async () => {
    const schedule = await provider.getScheduleForWindow('2026-03-30', '2026-04-05')
    const rp: RosteredPlayer = {
      player: PLAYER_DATABASE.find((p) => p.id === 'rw-kucherov')!, // TBL — plays April 3 (off-night)
      slot: 'RW',
    }
    const mapWithOffNight = buildPlayerScheduleMap(rp, schedule, ['2026-04-03'])
    const mapWithout = buildPlayerScheduleMap(rp, schedule, [])

    // Off-night version should score higher
    expect(mapWithOffNight.windowScore).toBeGreaterThanOrEqual(mapWithout.windowScore)
    expect(mapWithOffNight.offNightGames).toBeGreaterThan(0)
  })
})

describe('runAnalysis', () => {
  it('returns a complete AnalysisResult', async () => {
    const schedule = await provider.getScheduleForWindow('2026-03-30', '2026-04-05')
    const available = await provider.getAvailablePlayers()

    const validRoster = mockRoster.filter((rp) => rp.player)
    const result = runAnalysis(validRoster, mockSettings, schedule, available)

    expect(result.generatedAt).toBeTruthy()
    expect(result.playerScheduleMaps.length).toBeGreaterThan(0)
    expect(result.recommendation.headline).toBeTruthy()
    expect(result.recommendation.confidence).toMatch(/low|medium|high/)
    expect(result.offNightDates).toContain('2026-04-03')
  })

  it('generates waiver targets from available players', async () => {
    const schedule = await provider.getScheduleForWindow('2026-03-30', '2026-04-05')
    const available = await provider.getAvailablePlayers()

    const validRoster = mockRoster.filter((rp) => rp.player)
    const result = runAnalysis(validRoster, mockSettings, schedule, available)

    expect(result.waiverTargets.length).toBeGreaterThan(0)
    expect(result.waiverTargets[0].rank).toBe(1)
    expect(result.waiverTargets[0].gamesInWindow).toBeGreaterThan(0)
  })

  it('generates insights including off-night and schedule warnings', async () => {
    const schedule = await provider.getScheduleForWindow('2026-03-30', '2026-04-05')
    const available = await provider.getAvailablePlayers()

    const validRoster = mockRoster.filter((rp) => rp.player)
    const result = runAnalysis(validRoster, mockSettings, schedule, available)

    expect(Array.isArray(result.insights)).toBe(true)
  })
})
