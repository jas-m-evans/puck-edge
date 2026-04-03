import { distance, closest } from 'fastest-levenshtein'
import type { Player, Position, RosterSlot, PlayerStatus, NHLTeamCode } from '@/types'
import { NHL_TEAM_CODES, TEAM_ALIASES } from '@/lib/constants'
import { PLAYER_DATABASE } from '@/services/player-metadata'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ParsedLine {
  raw: string
  slot: RosterSlot
  playerName: string
  teamCode: NHLTeamCode | null
  status: PlayerStatus
  confidence: number // 0–1
}

export interface ParseWarning {
  line: string
  issue: string
}

export interface ParseResult {
  players: Array<{ player: Player; slot: RosterSlot }>
  warnings: ParseWarning[]
  rawLines: number
  parsedLines: number
}

// ─── Known patterns ───────────────────────────────────────────────────────────

const SLOT_PATTERNS: Record<string, RosterSlot> = {
  C: 'C', LW: 'LW', RW: 'RW', D: 'D', G: 'G',
  UTIL: 'Util', UTILITY: 'Util',
  BN: 'BN', BENCH: 'BN',
  IR: 'IR', 'IR+': 'IR', LTIR: 'IR',
  NA: 'NA', 'N/A': 'NA', INJ: 'IR',
  // Multi-position combos map to first position
  'LW/RW': 'LW', 'RW/LW': 'RW', 'C/LW': 'C', 'C/RW': 'C',
  'LW/C': 'LW', 'RW/C': 'RW', 'C/D': 'C', 'D/LW': 'D',
}

const STATUS_MAP: Record<string, PlayerStatus> = {
  ACTIVE: 'active',
  HEALTHY: 'active',
  OK: 'active',
  DTD: 'dtd',
  'DAY-TO-DAY': 'dtd',
  OUT: 'o',
  O: 'o',
  INJURED: 'ir',
  IR: 'ir',
  'IR+': 'ir',
  LTIR: 'ir-ltir',
  'IR-LTIR': 'ir-ltir',
  MINORS: 'o',
  RECALLED: 'active',
  SCRATCH: 'active',
  'HEALTHY SCRATCH': 'active',
}

// ─── Normalizers ─────────────────────────────────────────────────────────────

function normalizeTeamCode(raw: string): NHLTeamCode | null {
  const upper = raw.toUpperCase().trim()
  if (NHL_TEAM_CODES.includes(upper as NHLTeamCode)) return upper as NHLTeamCode
  if (upper in TEAM_ALIASES) return TEAM_ALIASES[upper]
  return null
}

function normalizeStatus(raw: string): PlayerStatus {
  const key = raw.toUpperCase().trim()
  return STATUS_MAP[key] ?? 'active'
}

function normalizeSlot(raw: string): RosterSlot | null {
  const key = raw.toUpperCase().trim()
  return SLOT_PATTERNS[key] ?? null
}

/** Levenshtein-based player name match. Returns null if best match distance is too high. */
function fuzzyMatchPlayer(name: string): Player | null {
  if (PLAYER_DATABASE.length === 0) return null

  const names = PLAYER_DATABASE.map((p) => p.name.toLowerCase())
  const bestMatch = closest(name.toLowerCase(), names)
  const d = distance(name.toLowerCase(), bestMatch)

  // Accept if within ~20% edit distance of the name length
  const threshold = Math.max(3, Math.floor(name.length * 0.3))
  if (d > threshold) return null

  return PLAYER_DATABASE.find((p) => p.name.toLowerCase() === bestMatch) ?? null
}

// ─── Main parser ─────────────────────────────────────────────────────────────

/**
 * Parse a raw Yahoo-style roster paste into structured player records.
 *
 * Supported formats (all whitespace-separated):
 *   [slot]  [Player Name]  [TEAM]  [Status]
 *   [slot]  [Player Name]  [TEAM]
 *   [slot]  [Player Name]
 *
 * Slot may be multi-position like "LW/RW" or "C/LW".
 */
export function parseRosterText(raw: string): ParseResult {
  const warnings: ParseWarning[] = []
  const players: ParseResult['players'] = []

  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))

  if (lines.length === 0) {
    return { players: [], warnings: [{ line: '(empty)', issue: 'No roster text provided.' }], rawLines: 0, parsedLines: 0 }
  }

  for (const line of lines) {
    const result = parseLine(line)
    if (!result) {
      warnings.push({ line, issue: 'Could not parse line format — skipped.' })
      continue
    }

    const { slot, playerName, teamCode, status, confidence } = result

    if (!slot) {
      warnings.push({ line, issue: `Unknown roster slot in: "${line.split(/\s+/)[0]}"` })
      continue
    }

    // Try exact match first, then fuzzy
    const exactMatch = teamCode
      ? PLAYER_DATABASE.find((p) => p.name.toLowerCase() === playerName.toLowerCase() && p.team === teamCode)
      : null

    const fuzzyMatch = exactMatch ?? fuzzyMatchPlayer(playerName)

    if (fuzzyMatch) {
      players.push({ player: fuzzyMatch, slot })
      if (confidence < 1.0 && fuzzyMatch.name.toLowerCase() !== playerName.toLowerCase()) {
        warnings.push({ line, issue: `Matched "${playerName}" → "${fuzzyMatch.name}" (${fuzzyMatch.team})` })
      }
      continue
    }

    // Player not in database — create a synthetic record from line data
    if (!teamCode) {
      warnings.push({ line, issue: `"${playerName}" not found in player database and no team code detected.` })
      continue
    }

    const syntheticPlayer: Player = {
      id: `unknown-${playerName.toLowerCase().replace(/\s+/g, '-')}`,
      name: playerName,
      team: teamCode,
      positions: slotToPositions(slot),
      status,
      tier: 'average',
    }
    players.push({ player: syntheticPlayer, slot })
    warnings.push({ line, issue: `"${playerName}" not in database — using pasted data. Schedule may be unavailable.` })
  }

  return {
    players,
    warnings,
    rawLines: lines.length,
    parsedLines: players.length,
  }
}

// ─── Internal line parser ─────────────────────────────────────────────────────

function parseLine(line: string): ParsedLine | null {
  // Tokenize: split on 2+ spaces first (Yahoo format), fall back to single space
  const tokens = line.split(/\s{2,}/).map((t) => t.trim()).filter(Boolean)

  if (tokens.length >= 3) {
    return parseTokenized(line, tokens)
  }

  // Fall back to single-space split
  const parts = line.split(/\s+/)
  return parseTokenized(line, parts)
}

function parseTokenized(raw: string, tokens: string[]): ParsedLine | null {
  if (tokens.length < 2) return null

  const [rawSlot, ...rest] = tokens
  const slot = normalizeSlot(rawSlot)

  if (!slot) return null

  // Last token might be status (known keywords)
  let status: PlayerStatus = 'active'
  let nameEnd = rest.length
  const lastToken = rest[rest.length - 1]?.toUpperCase()
  if (lastToken && lastToken in STATUS_MAP) {
    status = STATUS_MAP[lastToken]
    nameEnd -= 1
  }

  // Second-to-last might be team code (2–3 uppercase letters)
  let teamCode: NHLTeamCode | null = null
  const maybeTeam = rest[nameEnd - 1]
  if (maybeTeam && /^[A-Z]{2,3}$/.test(maybeTeam)) {
    const code = normalizeTeamCode(maybeTeam)
    if (code) {
      teamCode = code
      nameEnd -= 1
    }
  }

  const playerName = rest.slice(0, nameEnd).join(' ').trim()

  if (!playerName) return null

  return {
    raw,
    slot,
    playerName,
    teamCode,
    status,
    confidence: teamCode ? 1.0 : 0.7,
  }
}

function slotToPositions(slot: RosterSlot): Position[] {
  const map: Partial<Record<RosterSlot, Position[]>> = {
    C: ['C'],
    LW: ['LW'],
    RW: ['RW'],
    D: ['D'],
    G: ['G'],
    Util: ['C', 'LW', 'RW'],
    BN: [],
    IR: [],
    NA: [],
  }
  return map[slot] ?? []
}
