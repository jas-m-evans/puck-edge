import type { Player } from '@/types'

/**
 * Static player database used for roster parsing (fuzzy name matching)
 * and as the free-agent waiver pool in mock mode.
 *
 * In production, this would be hydrated from a database or external API.
 * Tier assignments are approximate for the 2025-26 season.
 */
export const PLAYER_DATABASE: Player[] = [
  // ── Goalies ──────────────────────────────────────────────────────────────
  { id: 'g-hellebuyck', name: 'Connor Hellebuyck', team: 'WPG', positions: ['G'], status: 'active', tier: 'elite' },
  { id: 'g-vasilevskiy', name: 'Andrei Vasilevskiy', team: 'TBL', positions: ['G'], status: 'active', tier: 'elite' },
  { id: 'g-shesterkin', name: 'Igor Shesterkin', team: 'NYR', positions: ['G'], status: 'active', tier: 'elite' },
  { id: 'g-oettinger', name: 'Jake Oettinger', team: 'DAL', positions: ['G'], status: 'active', tier: 'good' },
  { id: 'g-saros', name: 'Juuse Saros', team: 'NSH', positions: ['G'], status: 'active', tier: 'good' },
  { id: 'g-demko', name: 'Thatcher Demko', team: 'VAN', positions: ['G'], status: 'active', tier: 'good' },
  { id: 'g-binnington', name: 'Jordan Binnington', team: 'STL', positions: ['G'], status: 'active', tier: 'good' },
  { id: 'g-knight', name: 'Spencer Knight', team: 'FLA', positions: ['G'], status: 'active', tier: 'average' },
  { id: 'g-french', name: 'Cayden Primeau', team: 'MTL', positions: ['G'], status: 'active', tier: 'average' },
  { id: 'g-gibson', name: 'John Gibson', team: 'ANA', positions: ['G'], status: 'active', tier: 'average' },
  { id: 'g-ullmark', name: 'Linus Ullmark', team: 'OTT', positions: ['G'], status: 'active', tier: 'good' },
  { id: 'g-sorokin', name: 'Ilya Sorokin', team: 'NYI', positions: ['G'], status: 'active', tier: 'good' },
  { id: 'g-merzlikins', name: 'Elvis Merzlikins', team: 'CBJ', positions: ['G'], status: 'active', tier: 'average' },
  { id: 'g-markstrom', name: 'Jacob Markstrom', team: 'NJD', positions: ['G'], status: 'active', tier: 'average' },
  { id: 'g-husso', name: 'Ville Husso', team: 'DET', positions: ['G'], status: 'active', tier: 'average' },
  { id: 'g-kuemper', name: 'Darcy Kuemper', team: 'LAK', positions: ['G'], status: 'active', tier: 'average' },

  // ── Centres ───────────────────────────────────────────────────────────────
  { id: 'c-mcdavid', name: 'Connor McDavid', team: 'EDM', positions: ['C'], status: 'active', tier: 'elite' },
  { id: 'c-mackinnon', name: 'Nathan MacKinnon', team: 'COL', positions: ['C'], status: 'active', tier: 'elite' },
  { id: 'c-matthews', name: 'Auston Matthews', team: 'TOR', positions: ['C'], status: 'active', tier: 'elite' },
  { id: 'c-draisaitl', name: 'Leon Draisaitl', team: 'EDM', positions: ['C', 'LW'], status: 'active', tier: 'elite' },
  { id: 'c-point', name: 'Brayden Point', team: 'TBL', positions: ['C'], status: 'active', tier: 'elite' },
  { id: 'c-thompson', name: 'Tage Thompson', team: 'BUF', positions: ['C'], status: 'active', tier: 'good' },
  { id: 'c-hughes', name: 'Jack Hughes', team: 'NJD', positions: ['C'], status: 'active', tier: 'good' },
  { id: 'c-reinhart', name: 'Sam Reinhart', team: 'FLA', positions: ['C', 'RW'], status: 'active', tier: 'good' },
  { id: 'c-pettersson', name: 'Elias Pettersson', team: 'VAN', positions: ['C'], status: 'active', tier: 'good' },
  { id: 'c-stutzle', name: 'Tim Stutzle', team: 'OTT', positions: ['C', 'LW'], status: 'active', tier: 'good' },
  { id: 'c-farabee', name: 'Joel Farabee', team: 'PHI', positions: ['C', 'LW'], status: 'active', tier: 'average' },
  { id: 'c-cozens', name: 'Dylan Cozens', team: 'BUF', positions: ['C', 'LW', 'RW'], status: 'active', tier: 'average' },
  { id: 'c-nelson', name: 'Brock Nelson', team: 'NYI', positions: ['C'], status: 'active', tier: 'average' },
  { id: 'c-compher', name: 'JT Compher', team: 'COL', positions: ['C', 'LW'], status: 'active', tier: 'average' },
  { id: 'c-staal', name: 'Eric Staal', team: 'STL', positions: ['C'], status: 'active', tier: 'depth' },

  // ── Left Wings ────────────────────────────────────────────────────────────
  { id: 'lw-tkachuk-m', name: 'Matthew Tkachuk', team: 'FLA', positions: ['LW'], status: 'active', tier: 'elite' },
  { id: 'lw-kaprizov', name: 'Kirill Kaprizov', team: 'MIN', positions: ['LW'], status: 'active', tier: 'elite' },
  { id: 'lw-panarin', name: 'Artemi Panarin', team: 'NYR', positions: ['LW', 'RW'], status: 'active', tier: 'elite' },
  { id: 'lw-tkachuk-b', name: 'Brady Tkachuk', team: 'OTT', positions: ['LW'], status: 'active', tier: 'good' },
  { id: 'lw-connor', name: 'Kyle Connor', team: 'WPG', positions: ['LW'], status: 'active', tier: 'good' },
  { id: 'lw-robertson', name: 'Jason Robertson', team: 'DAL', positions: ['LW', 'RW'], status: 'active', tier: 'good' },
  { id: 'lw-debrinccat', name: 'Alex DeBrincat', team: 'DET', positions: ['LW', 'RW'], status: 'active', tier: 'good' },
  { id: 'lw-guentzel', name: 'Jake Guentzel', team: 'WSH', positions: ['LW'], status: 'active', tier: 'good' },
  { id: 'lw-hagel', name: 'Brandon Hagel', team: 'TBL', positions: ['LW', 'RW'], status: 'active', tier: 'average' },
  { id: 'lw-rakell', name: 'Rickard Rakell', team: 'PIT', positions: ['LW', 'RW'], status: 'active', tier: 'average' },
  { id: 'lw-fiala', name: 'Kevin Fiala', team: 'LAK', positions: ['LW', 'RW'], status: 'active', tier: 'average' },
  { id: 'lw-tatar', name: 'Tomas Tatar', team: 'NJD', positions: ['LW', 'RW'], status: 'active', tier: 'depth' },

  // ── Right Wings ───────────────────────────────────────────────────────────
  { id: 'rw-kucherov', name: 'Nikita Kucherov', team: 'TBL', positions: ['RW'], status: 'active', tier: 'elite' },
  { id: 'rw-pastrnak', name: 'David Pastrnak', team: 'BOS', positions: ['RW'], status: 'active', tier: 'elite' },
  { id: 'rw-marner', name: 'Mitch Marner', team: 'TOR', positions: ['RW'], status: 'ir', tier: 'elite' },
  { id: 'rw-nylander', name: 'William Nylander', team: 'TOR', positions: ['RW'], status: 'active', tier: 'good' },
  { id: 'rw-rantanen', name: 'Mikko Rantanen', team: 'CAR', positions: ['RW', 'LW'], status: 'active', tier: 'elite' },
  { id: 'rw-heinen', name: 'Dillon Heinen', team: 'BOS', positions: ['RW', 'LW'], status: 'active', tier: 'depth' },
  { id: 'rw-gaudreau', name: 'Johnny Gaudreau', team: 'CBJ', positions: ['LW', 'RW'], status: 'active', tier: 'good' },
  { id: 'rw-ehlers', name: 'Nikolaj Ehlers', team: 'WPG', positions: ['LW', 'RW'], status: 'active', tier: 'good' },
  { id: 'rw-rasmussen', name: 'Michael Rasmussen', team: 'DET', positions: ['C', 'RW'], status: 'active', tier: 'average' },

  // ── Defence ───────────────────────────────────────────────────────────────
  { id: 'd-makar', name: 'Cale Makar', team: 'COL', positions: ['D'], status: 'active', tier: 'elite' },
  { id: 'd-hedman', name: 'Victor Hedman', team: 'TBL', positions: ['D'], status: 'active', tier: 'elite' },
  { id: 'd-fox', name: 'Adam Fox', team: 'NYR', positions: ['D'], status: 'active', tier: 'elite' },
  { id: 'd-slavin', name: 'Jaccob Slavin', team: 'CAR', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-carlson', name: 'John Carlson', team: 'WSH', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-hamilton', name: 'Dougie Hamilton', team: 'NJD', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-morrissey', name: 'Josh Morrissey', team: 'WPG', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-burns', name: 'Brent Burns', team: 'CAR', positions: ['D'], status: 'active', tier: 'average' },
  { id: 'd-ekblad', name: 'Aaron Ekblad', team: 'FLA', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-heiskanen', name: 'Miro Heiskanen', team: 'DAL', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-josi', name: 'Roman Josi', team: 'NSH', positions: ['D'], status: 'active', tier: 'good' },
  { id: 'd-klefbom', name: 'Oscar Klefbom', team: 'EDM', positions: ['D'], status: 'active', tier: 'average' },
  { id: 'd-werenski', name: 'Zach Werenski', team: 'CBJ', positions: ['D'], status: 'active', tier: 'average' },
  { id: 'd-peeke', name: 'Andrew Peeke', team: 'CBJ', positions: ['D'], status: 'active', tier: 'depth' },
]

/** Look up a player by ID. */
export function getPlayerById(id: string): Player | undefined {
  return PLAYER_DATABASE.find((p) => p.id === id)
}

/** Get all players for a given team. */
export function getPlayersByTeam(team: string): Player[] {
  return PLAYER_DATABASE.filter((p) => p.team === team)
}

/** Search players by name fragment (case-insensitive substring). */
export function searchPlayers(query: string, limit = 10): Player[] {
  const q = query.toLowerCase().trim()
  if (!q) return []
  return PLAYER_DATABASE.filter((p) => p.name.toLowerCase().includes(q)).slice(0, limit)
}
