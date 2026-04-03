// ─── NHL Team Codes (all 32 current franchises) ────────────────────────────

export type NHLTeamCode =
  | 'ANA' | 'BOS' | 'BUF' | 'CGY' | 'CAR' | 'CHI' | 'COL' | 'CBJ'
  | 'DAL' | 'DET' | 'EDM' | 'FLA' | 'LAK' | 'MIN' | 'MTL' | 'NSH'
  | 'NJD' | 'NYI' | 'NYR' | 'OTT' | 'PHI' | 'PIT' | 'SJS' | 'SEA'
  | 'STL' | 'TBL' | 'TOR' | 'UTA' | 'VAN' | 'VGK' | 'WSH' | 'WPG'

// ─── Player / Roster types ──────────────────────────────────────────────────

export type Position = 'C' | 'LW' | 'RW' | 'D' | 'G'

export type RosterSlot = 'C' | 'LW' | 'RW' | 'D' | 'Util' | 'G' | 'BN' | 'IR' | 'NA'

export type PlayerStatus = 'active' | 'dtd' | 'o' | 'ir' | 'ir-ltir'

export type PlayerTier = 'elite' | 'good' | 'average' | 'depth'

export interface Player {
  id: string
  name: string
  team: NHLTeamCode
  positions: Position[]
  status: PlayerStatus
  tier: PlayerTier
  /** Optional global ownership percentage (e.g., Yahoo % Ros), not league-specific availability. */
  publicOwnershipPct?: number
}

export interface RosteredPlayer {
  player: Player
  slot: RosterSlot
}

export interface Roster {
  players: RosteredPlayer[]
}

// ─── League Settings ────────────────────────────────────────────────────────

export type ScoringSystem = 'h2h-cats' | 'h2h-points' | 'roto-cats' | 'roto-points'

export interface RosterSlotConfig {
  C: number
  LW: number
  RW: number
  D: number
  G: number
  Util: number
  BN: number
  IR: number
}

export interface LeagueSettings {
  format: 'daily' | 'weekly'
  rosterSlots: RosterSlotConfig
  scoringSystem: ScoringSystem
  /** Day of week waivers process. 0 = Sunday, 1 = Monday, etc. null = FAAB/continuous */
  waiverDay: 0 | 1 | 2 | 3 | 4 | 5 | 6 | null
  targetWindow: { start: string; end: string } // 'YYYY-MM-DD'
}

// ─── Schedule types ─────────────────────────────────────────────────────────

export interface GameSlot {
  date: string // 'YYYY-MM-DD'
  homeTeam: NHLTeamCode
  awayTeam: NHLTeamCode
  gameId: string
  isOffNight: boolean // ≤ OFF_NIGHT_THRESHOLD teams playing that night
}

export interface WeeklySchedule {
  windowStart: string
  windowEnd: string
  gamesByDay: Record<string, GameSlot[]> // key = 'YYYY-MM-DD'
}

// ─── Analysis types ─────────────────────────────────────────────────────────

export type ConfidenceLevel = 'low' | 'medium' | 'high'

export type RecommendationAction = 'hold' | 'add-drop' | 'stream' | 'monitor' | 'sit'

export interface PlayerScheduleMap {
  player: Player
  slot: RosterSlot
  gameDates: string[]
  gamesInWindow: number
  offNightGames: number
  windowScore: number
  isStartable: boolean // has at least one game in window and is not on IR
  hasSlotConflict: boolean // on a crowded night where they may need to be benched
}

export interface SlotConflict {
  date: string
  position: Position
  players: Player[]
  availableSlots: number
  conflictCount: number
}

export interface ScheduleInsight {
  type: 'off-night' | 'crowded-night' | 'back-to-back' | 'soft-week' | 'hot-stretch' | 'waiver-window'
  date?: string
  message: string
  affectedTeams?: NHLTeamCode[]
  severity: 'info' | 'warning' | 'positive'
}

export interface WaiverTarget {
  player: Player
  rank: number
  gamesInWindow: number
  offNightGames: number
  windowScore: number
  riskLevel: ConfidenceLevel
  reason: string
  suggestedDrop: Player | null
}

export interface Recommendation {
  headline: string
  action: RecommendationAction
  confidence: ConfidenceLevel
  reasoning: string
  alternatives: string[]
  notes: string[]
  priority: 'urgent' | 'normal' | 'low'
}

export interface AnalysisResult {
  generatedAt: string // ISO timestamp
  windowStart: string
  windowEnd: string
  playerScheduleMaps: PlayerScheduleMap[]
  slotConflicts: SlotConflict[]
  insights: ScheduleInsight[]
  waiverTargets: WaiverTarget[]
  recommendation: Recommendation
  offNightDates: string[]
}
