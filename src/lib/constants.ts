import type { NHLTeamCode, RosterSlot, RosterSlotConfig } from '@/types'

// ─── NHL Teams ───────────────────────────────────────────────────────────────

export const NHL_TEAM_CODES: NHLTeamCode[] = [
  'ANA', 'BOS', 'BUF', 'CGY', 'CAR', 'CHI', 'COL', 'CBJ',
  'DAL', 'DET', 'EDM', 'FLA', 'LAK', 'MIN', 'MTL', 'NSH',
  'NJD', 'NYI', 'NYR', 'OTT', 'PHI', 'PIT', 'SJS', 'SEA',
  'STL', 'TBL', 'TOR', 'UTA', 'VAN', 'VGK', 'WSH', 'WPG',
]

export const TEAM_NAMES: Record<NHLTeamCode, string> = {
  ANA: 'Anaheim Ducks',
  BOS: 'Boston Bruins',
  BUF: 'Buffalo Sabres',
  CGY: 'Calgary Flames',
  CAR: 'Carolina Hurricanes',
  CHI: 'Chicago Blackhawks',
  COL: 'Colorado Avalanche',
  CBJ: 'Columbus Blue Jackets',
  DAL: 'Dallas Stars',
  DET: 'Detroit Red Wings',
  EDM: 'Edmonton Oilers',
  FLA: 'Florida Panthers',
  LAK: 'Los Angeles Kings',
  MIN: 'Minnesota Wild',
  MTL: 'Montreal Canadiens',
  NSH: 'Nashville Predators',
  NJD: 'New Jersey Devils',
  NYI: 'New York Islanders',
  NYR: 'New York Rangers',
  OTT: 'Ottawa Senators',
  PHI: 'Philadelphia Flyers',
  PIT: 'Pittsburgh Penguins',
  SJS: 'San Jose Sharks',
  SEA: 'Seattle Kraken',
  STL: 'St. Louis Blues',
  TBL: 'Tampa Bay Lightning',
  TOR: 'Toronto Maple Leafs',
  UTA: 'Utah Hockey Club',
  VAN: 'Vancouver Canucks',
  VGK: 'Vegas Golden Knights',
  WSH: 'Washington Capitals',
  WPG: 'Winnipeg Jets',
}

// Alternative team code aliases (for parsing tolerance)
export const TEAM_ALIASES: Record<string, NHLTeamCode> = {
  // Full names / common names
  TB: 'TBL', TAM: 'TBL',
  LA: 'LAK', LOS: 'LAK',
  NJ: 'NJD',
  NY: 'NYR',
  NYI: 'NYI',
  VGS: 'VGK', VEG: 'VGK',
  CLB: 'CBJ',
  CLS: 'CBJ',
  CAL: 'CGY',
  MON: 'MTL',
  WAS: 'WSH',
  WIN: 'WPG',
  EDM: 'EDM',
  ARI: 'UTA', // Arizona Coyotes became Utah HC
  UTAH: 'UTA',
}

// ─── Roster slots & positions ────────────────────────────────────────────────

export const ACTIVE_ROSTER_SLOTS: RosterSlot[] = ['C', 'LW', 'RW', 'D', 'Util', 'G']
export const BENCH_SLOTS: RosterSlot[] = ['BN', 'IR', 'NA']

export const DEFAULT_ROSTER_SLOTS: RosterSlotConfig = {
  C: 2,
  LW: 2,
  RW: 2,
  D: 4,
  G: 2,
  Util: 1,
  BN: 5,
  IR: 2,
}

export const ROSTER_SLOT_LABELS: Record<RosterSlot, string> = {
  C: 'Centre',
  LW: 'Left Wing',
  RW: 'Right Wing',
  D: 'Defence',
  Util: 'Utility',
  G: 'Goalie',
  BN: 'Bench',
  IR: 'Injured Reserve',
  NA: 'Not Active',
}

// ─── Schedule analysis constants ─────────────────────────────────────────────

/** Nights with this many or fewer teams playing are considered "off-nights" (high value). */
export const OFF_NIGHT_THRESHOLD = 10

/** Tier weights used in waiver scoring. */
export const TIER_WEIGHTS = {
  elite: 1.0,
  good: 0.85,
  average: 0.70,
  depth: 0.55,
} as const

/** Off-night score bonus multiplier. */
export const OFF_NIGHT_BONUS = 1.25

/** Hold-vs-stream threshold: recommend streaming if streamer score ≥ this fraction of incumbent. */
export const STREAM_THRESHOLD = 0.80
