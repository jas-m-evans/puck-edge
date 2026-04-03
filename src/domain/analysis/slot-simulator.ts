import type { PlayerScheduleMap, LeagueSettings, SlotConflict, Position } from '@/types'

const SLOT_TO_POSITION: Record<string, Position | null> = {
  C: 'C',
  LW: 'LW',
  RW: 'RW',
  D: 'D',
  G: 'G',
  Util: null, // flexible
  BN: null,
  IR: null,
  NA: null,
}

/**
 * Detect nights where more skaters are available to play than you have active slots.
 * Returns a SlotConflict for each date/position combination with a conflict.
 */
export function detectSlotConflicts(
  maps: PlayerScheduleMap[],
  settings: LeagueSettings,
): SlotConflict[] {
  const { rosterSlots, format } = settings
  const conflicts: SlotConflict[] = []

  // Collect all dates any player has a game
  const allDates = new Set<string>()
  for (const m of maps) {
    if (m.isStartable) m.gameDates.forEach((d) => allDates.add(d))
  }

  // Per position, check each date
  const activePositions: Position[] = ['C', 'LW', 'RW', 'D', 'G']

  for (const date of [...allDates].sort()) {
    for (const pos of activePositions) {
      const available = maps.filter(
        (m) =>
          m.isStartable &&
          m.gameDates.includes(date) &&
          canFillPosition(m, pos),
      )

      // Slots available for this position (including Util for skaters)
      const dedicatedSlots = rosterSlots[pos as keyof typeof rosterSlots] ?? 0
      const utilSlots = pos !== 'G' ? rosterSlots.Util : 0
      const totalSlots = dedicatedSlots + utilSlots

      if (available.length > totalSlots) {
        conflicts.push({
          date,
          position: pos,
          players: available.map((m) => m.player),
          availableSlots: totalSlots,
          conflictCount: available.length - totalSlots,
        })
      }
    }
  }

  return conflicts
}

/** Check whether a player map can fill a given position slot. */
function canFillPosition(m: PlayerScheduleMap, pos: Position): boolean {
  const slotPos = SLOT_TO_POSITION[m.slot]

  // If the slot directly matches the position
  if (slotPos === pos) return true

  // Util-slotted skaters can fill any skater position
  if (m.slot === 'Util' && pos !== 'G') return true

  // Bench players can theoretically fill anything (for conflict simulation)
  if (m.slot === 'BN') return m.player.positions.includes(pos)

  return false
}
