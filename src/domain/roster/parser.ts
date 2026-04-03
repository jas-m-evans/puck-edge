import { distance, closest } from 'fastest-levenshtein'
import type { Player, Position, RosterSlot, PlayerStatus, NHLTeamCode } from '@/types'
import { NHL_TEAM_CODES, TEAM_ALIASES, TEAM_NAMES } from '@/lib/constants'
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
  
  // Check for full team names (e.g., "Toronto Maple Leafs" -> "TOR")
  for (const [code, name] of Object.entries(TEAM_NAMES)) {
    if (upper.includes(name.toUpperCase())) return code as NHLTeamCode
  }
  
  return null
}

function normalizeSlot(raw: string): RosterSlot | null {
  const key = raw.toUpperCase().trim()
  return SLOT_PATTERNS[key] ?? null
}

function shouldIgnoreLine(line: string): boolean {
  const compact = line.trim()
  if (!compact) return true

  // Common table headers and boilerplate from Yahoo exports.
  if (
    /^(Pos|Opp|Fan Pts|% Start|% Ros|Pre-Season|G|A|PPG|PPA|SHG|SHA|GWG|SOG|HIT|BLK|Fantasy|Rank|Goaltending|Goaltenders|Details)$/i.test(compact)
  ) {
    return true
  }

  if (
    /(Forwards\/Defensemen|Starting Lineup Totals|roster for\s+\d{4}-\d{2}-\d{2})/i.test(compact)
  ) {
    return true
  }

  // Rows that are only separators/numbers/placeholders should be ignored.
  if (/^[\-–—\s\t\.:%]+$/.test(compact)) return true
  if (/^(\d+|\d+%|\d+:\d+\s*(am|pm)|vs\s+[A-Z]{2,3})$/i.test(compact)) return true

  return false
}

function looksLikePlayerName(line: string): boolean {
  const cleaned = line
    .replace(/New\s*Player\s*Note/gi, '')
    .replace(/Player\s*Note/gi, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()

  // "J.T. Miller", "Nathan MacKinnon", etc.
  return /^[A-Za-z][A-Za-z.'\-\s]{2,}$/.test(cleaned)
}

function parseTeamPositionLine(line: string): { teamCode: NHLTeamCode | null; slot: RosterSlot | null } {
  const compact = line.trim().toUpperCase().replace(/\s+/g, ' ')
  // Common Yahoo shape: "NJD - C,W" or "NYR - W"
  const match = compact.match(/^([A-Z]{2,4})\s*-\s*([A-Z,\/\+\s]+)$/)
  if (!match) return { teamCode: null, slot: null }

  const teamCode = normalizeTeamCode(match[1])
  const rawPos = match[2]
  const firstPos = rawPos.split(/[\/,\s]+/).find(Boolean) ?? ''
  const slot = normalizeSlot(firstPos)

  return { teamCode, slot }
}

/** Levenshtein-based player name match. Returns null if best match distance is too high. */
function fuzzyMatchPlayer(name: string): Player | null {
  if (PLAYER_DATABASE.length === 0) return null

  // Normalize name for matching (remove extra spaces, accents, etc.)
  const normalized = name.toLowerCase().trim().replace(/\s+/g, ' ')

  const names = PLAYER_DATABASE.map((p) => p.name.toLowerCase().replace(/\s+/g, ' '))
  const bestMatch = closest(normalized, names)
  const d = distance(normalized, bestMatch)

  // More lenient than strict mode, but still guarded against random table text.
  const threshold = Math.max(4, Math.floor(normalized.length * 0.35))
  if (d > threshold) return null

  return PLAYER_DATABASE.find((p) => p.name.toLowerCase().replace(/\s+/g, ' ') === bestMatch) ?? null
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
  const seen = new Set<string>()

  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#') && !shouldIgnoreLine(l))

  if (lines.length === 0) {
    return { players: [], warnings: [{ line: '(empty)', issue: 'No roster text provided.' }], rawLines: 0, parsedLines: 0 }
  }

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const result = parseLine(line)
    if (!result) {
      // Yahoo table fallback: name on one line, team/position on a nearby line.
      if (looksLikePlayerName(line)) {
        const nextA = lines[i + 1] ?? ''
        const nextB = lines[i + 2] ?? ''
        const meta = parseTeamPositionLine(nextA).teamCode ? parseTeamPositionLine(nextA) : parseTeamPositionLine(nextB)

        if (meta.teamCode) {
          const cleanedName = line
            .replace(/New\s*Player\s*Note/gi, '')
            .replace(/Player\s*Note/gi, '')
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .trim()

          const fuzzy = fuzzyMatchPlayer(cleanedName)
          if (fuzzy) {
            const resolvedSlot = meta.slot ?? inferSlotFromPlayer(fuzzy)
            const dedupeKey = `${fuzzy.id}:${resolvedSlot}`
            if (!seen.has(dedupeKey)) {
              seen.add(dedupeKey)
              players.push({
                player: { ...fuzzy, team: meta.teamCode ?? fuzzy.team },
                slot: resolvedSlot,
              })
            }
            continue
          }

          const syntheticSlot = meta.slot ?? 'Util'
          const synthetic: Player = {
            id: `unknown-${cleanedName.toLowerCase().replace(/\s+/g, '-')}`,
            name: cleanedName,
            team: meta.teamCode,
            positions: slotToPositions(syntheticSlot),
            status: 'active',
            tier: 'average',
          }
          const dedupeKey = `${synthetic.id}:${syntheticSlot}`
          if (!seen.has(dedupeKey)) {
            seen.add(dedupeKey)
            players.push({ player: synthetic, slot: syntheticSlot })
          }
          continue
        }
      }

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
      const resolvedTeam = teamCode ?? fuzzyMatch.team
      const resolvedStatus = status !== 'active' ? status : fuzzyMatch.status
      const resolvedSlot = slot ?? inferSlotFromPlayer(fuzzyMatch)
      const resolvedPlayer: Player = {
        ...fuzzyMatch,
        team: resolvedTeam,
        status: resolvedStatus,
      }

      const dedupeKey = `${resolvedPlayer.id}:${resolvedSlot}`
      if (seen.has(dedupeKey)) continue
      seen.add(dedupeKey)

      players.push({ player: resolvedPlayer, slot: resolvedSlot })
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
    const dedupeKey = `${syntheticPlayer.id}:${slot}`
    if (seen.has(dedupeKey)) continue
    seen.add(dedupeKey)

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

/**
 * Enhanced line parser that handles messy input.
 * Tries multiple strategies:
 *  1. Fuzzy-match the player name first (most reliable)
 *  2. Extract team code/status/slot from the rest
 *  3. Infer slot if not found
 */
function parseLine(line: string): ParsedLine | null {
  // Strip leading numbers, bullets, dashes, etc.
  let cleaned = line.replace(/^[\d\.\-\*\+\s]+/, '').trim()

  // Normalize common Yahoo note artifacts: "NamePlayer Note", "New Player Note", etc.
  cleaned = cleaned
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/New\s*Player\s*Note/gi, ' ')
    .replace(/Player\s*Note/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  let teamCode: NHLTeamCode | null = null
  let status: PlayerStatus = 'active'
  let slot: RosterSlot | null = null

  // Extract status from anywhere in the line (use word boundaries to avoid substring matches)
  // Sort status map by key length (longest first) to match more specific codes first
  const sortedStatusEntries = Object.entries(STATUS_MAP).sort((a, b) => b[0].length - a[0].length)
  for (const [statusKey, statusVal] of sortedStatusEntries) {
    // Use word boundary matching to avoid substring matches like "O" matching in "MARNER"
    if (new RegExp(`\\b${statusKey}\\b`, 'i').test(cleaned)) {
      status = statusVal
      // Remove the status keyword from the line so it doesn't interfere with name matching
      cleaned = cleaned.replace(new RegExp(`\\b${statusKey}\\b`, 'gi'), '').trim()
      break
    }
  }

  // Extract team code from the line (also use word boundaries)
  for (const code of NHL_TEAM_CODES) {
    if (new RegExp(`\\b${code}\\b`, 'i').test(cleaned)) {
      teamCode = code
      // Remove team code from cleaned line
      cleaned = cleaned.replace(new RegExp(`\\b${code}\\b`, 'gi'), '').trim()
      break
    }
  }

  // Check for team aliases and full team names
  if (!teamCode) {
    for (const [alias, code] of Object.entries(TEAM_ALIASES)) {
      if (new RegExp(`\\b${alias}\\b`, 'i').test(cleaned)) {
        teamCode = code
        cleaned = cleaned.replace(new RegExp(`\\b${alias}\\b`, 'gi'), '').trim()
        break
      }
    }
  }

  if (!teamCode) {
    for (const [code, name] of Object.entries(TEAM_NAMES)) {
      if (new RegExp(name, 'i').test(cleaned)) {
        teamCode = code as NHLTeamCode
        cleaned = cleaned.replace(new RegExp(name, 'gi'), '').trim()
        break
      }
    }
  }

  // Extract slot/position from the line
  const slotTokens = cleaned.match(/\b(C|LW|RW|D|G|Util|BN|IR|NA|Centre|Center|Wing|Defense|Defenseman|Goalie|Goaltender|Bench|Injured|Reserve)\b/gi) || []
  for (const token of slotTokens) {
    const normalized = normalizeSlot(token)
    if (normalized) {
      slot = normalized
      cleaned = cleaned.replace(new RegExp(`\\b${token}\\b`, 'gi'), '').trim()
      break
    }
  }

  // If line indicates IR/LTIR status, force IR slot.
  if (status === 'ir' || status === 'ir-ltir') {
    slot = 'IR'
  }

  // Remove parentheticals and extra punctuation
  cleaned = cleaned.replace(/\([^)]*\)/g, '').replace(/[,\-–—\/]/g, ' ').trim()
  cleaned = cleaned.replace(/\s+/g, ' ')

  if (!cleaned) return null

  // Fuzzy match the player name
  const fuzzyMatch = fuzzyMatchPlayer(cleaned)
  
  if (fuzzyMatch) {
    // Use the matched player's team if we didn't extract one
    if (!teamCode) teamCode = fuzzyMatch.team
    
    // Infer slot from the player's position if we didn't extract one
    if (!slot) slot = inferSlotFromPlayer(fuzzyMatch)

    // Default to Util if still no slot
    if (!slot) slot = 'Util'

    return {
      raw: line,
      slot,
      playerName: fuzzyMatch.name,
      teamCode,
      status,
      confidence: 1.0,
    }
  }

  // No fuzzy match — try extracting tokens manually as fallback
  const tokens = cleaned.split(/\s+/)
  
  // If we have a team code but no player match, create synthetic
  if (teamCode && tokens.length > 0) {
    // Remove team code from tokens if present (just in case)
    const playerName = tokens.filter((t) => t.toUpperCase() !== teamCode).join(' ')
    
    if (!playerName || playerName.length < 2) return null

    // Default to Util if no slot found
    if (!slot) slot = 'Util'

    return {
      raw: line,
      slot,
      playerName,
      teamCode,
      status,
      confidence: 0.5,
    }
  }

  return null
}

function parseTokenized(raw: string, tokens: string[]): ParsedLine | null {
  // Fallback strict parser for backward compat; not used if parseLine succeeds
  if (tokens.length < 2) return null

  const [rawSlot, ...rest] = tokens
  const slot = normalizeSlot(rawSlot)

  if (!slot) return null

  let status: PlayerStatus = 'active'
  let nameEnd = rest.length
  const lastToken = rest[rest.length - 1]?.toUpperCase()
  if (lastToken && lastToken in STATUS_MAP) {
    status = STATUS_MAP[lastToken]
    nameEnd -= 1
  }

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

function inferSlotFromPlayer(player: Player): RosterSlot {
  if (player.positions.includes('G')) return 'G'
  if (player.positions.includes('D')) return 'D'
  if (player.positions.includes('C')) return 'C'
  if (player.positions.includes('LW')) return 'LW'
  if (player.positions.includes('RW')) return 'RW'
  return 'Util'
}
