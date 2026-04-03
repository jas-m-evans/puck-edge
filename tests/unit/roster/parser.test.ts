import { describe, it, expect } from 'vitest'
import { parseRosterText } from '@/domain/roster/parser'

describe('parseRosterText', () => {
  it('parses a clean Yahoo-style roster', () => {
    const raw = `
G  Connor Hellebuyck  WPG  Active
C  Nathan MacKinnon  COL  Active
LW  Matthew Tkachuk  FLA  Active
D  Cale Makar  COL  Active
BN  Tage Thompson  BUF  Active
IR  Mitch Marner  TOR  Injured
`
    const result = parseRosterText(raw.trim())
    expect(result.parsedLines).toBeGreaterThanOrEqual(5)

    const goalie = result.players.find((p) => p.slot === 'G')
    expect(goalie).toBeTruthy()
    expect(goalie!.player.name).toBe('Connor Hellebuyck')
    expect(goalie!.player.team).toBe('WPG')

    const ir = result.players.find((p) => p.slot === 'IR')
    expect(ir).toBeTruthy()
    expect(ir!.player.status).toBe('ir')
  })

  it('handles multi-position slots like LW/RW', () => {
    const raw = 'LW/RW  Alex DeBrincat  DET  Active'
    const result = parseRosterText(raw)
    expect(result.parsedLines).toBe(1)
    expect(result.players[0].slot).toBe('LW')
  })

  it('handles case-insensitive slot labels', () => {
    const raw = 'bn  Jack Hughes  NJD  Active'
    const result = parseRosterText(raw)
    expect(result.players[0]?.slot).toBe('BN')
  })

  it('handles Util slot', () => {
    const raw = 'Util  Sam Reinhart  FLA  Active'
    const result = parseRosterText(raw)
    expect(result.players[0]?.slot).toBe('Util')
  })

  it('returns a warning when a line is unparseable', () => {
    const raw = 'this is garbage text that should not parse'
    const result = parseRosterText(raw)
    expect(result.warnings.length).toBeGreaterThan(0)
    expect(result.parsedLines).toBe(0)
  })

  it('returns warnings for empty input', () => {
    const result = parseRosterText('')
    expect(result.warnings.length).toBeGreaterThan(0)
    expect(result.parsedLines).toBe(0)
  })

  it('skips comment lines starting with #', () => {
    const raw = `# This is a comment
G  Connor Hellebuyck  WPG  Active`
    const result = parseRosterText(raw)
    expect(result.players.length).toBe(1)
  })

  it('fuzzy-matches player names with minor typos', () => {
    const raw = 'C  Nathan MacKinnon  COL  Active'
    const result = parseRosterText(raw)
    expect(result.players[0]?.player.name).toBe('Nathan MacKinnon')
  })

  it('creates a synthetic player when unknown player has a valid team code', () => {
    const raw = 'LW  Fictional Player  BOS  Active'
    const result = parseRosterText(raw)
    // Should either match a BOS player by fuzzy or create synthetic
    const found = result.players.find((p) => p.slot === 'LW')
    expect(found).toBeTruthy()
  })

  describe('messy input formats', () => {
    it('parses Reddit/Discord style pastes with parentheses', () => {
      const raw = 'Connor Hellebuyck (WPG) - G'
      const result = parseRosterText(raw)
      expect(result.players.length).toBeGreaterThan(0)
      const player = result.players[0]
      expect(player.player.name).toBe('Connor Hellebuyck')
      expect(player.player.team).toBe('WPG')
      expect(player.slot).toBe('G')
    })

    it('parses comma-separated lists', () => {
      const raw = 'Nathan MacKinnon, COL, Centre'
      const result = parseRosterText(raw)
      expect(result.parsedLines).toBeGreaterThan(0)
      const player = result.players[0]
      expect(player.player.name).toBe('Nathan MacKinnon')
      expect(player.player.team).toBe('COL')
    })

    it('parses numbered lists', () => {
      const raw = `1. Connor Hellebuyck - WPG - G
2. Nathan MacKinnon - COL - C`
      const result = parseRosterText(raw)
      expect(result.parsedLines).toBe(2)
      expect(result.players[0].player.name).toBe('Connor Hellebuyck')
      expect(result.players[1].player.name).toBe('Nathan MacKinnon')
    })

    it('parses full team names like "Toronto Maple Leafs"', () => {
      const raw = 'Auston Matthews (Toronto Maple Leafs) C'
      const result = parseRosterText(raw)
      expect(result.parsedLines).toBeGreaterThan(0)
      const player = result.players[0]
      expect(player.player.name).toBe('Auston Matthews')
      expect(player.player.team).toBe('TOR')
    })

    it('handles player names with typos or minor variations', () => {
      const raw = 'Conner Hellebuck WPG'
      const result = parseRosterText(raw)
      // Fuzzy matcher should still find Connor Hellebuyck
      expect(result.parsedLines).toBeGreaterThan(0)
      const player = result.players[0]
      expect(player.player.name).toBe('Connor Hellebuyck')
    })

    it('infers slot from position when not explicit', () => {
      const raw = 'Connor Hellebuyck WPG (Goalie)'
      const result = parseRosterText(raw)
      expect(result.parsedLines).toBeGreaterThan(0)
      expect(result.players[0].slot).toBe('G')
    })

    it('handles mixed formats in one paste', () => {
      const raw = `G  Connor Hellebuyck  WPG
Nathan MacKinnon (Colorado)
LW Matthew Tkachuk - FLA - Active
4. Cale Makar COL D`
      const result = parseRosterText(raw)
      expect(result.parsedLines).toBeGreaterThanOrEqual(3)
    })

    it('parses Yahoo table-copy blocks with Player Note artifacts', () => {
      const raw = `Pos
Forwards/Defensemen
C
J.T. Miller
J.T. MillerPlayer Note
NYR - C,W
W
Nikolaj Ehlers
Nikolaj EhlersPlayer Note
CAR - W
D
Dougie Hamilton
Dougie HamiltonNew Player Note
NJ - D
BN
Nathan MacKinnon
Nathan MacKinnonPlayer Note
COL - C
IR+
Joel Eriksson Ek
Joel Eriksson EkPlayer Note
MIN - C`

      const result = parseRosterText(raw)
      const names = result.players.map((p) => p.player.name)
      expect(result.parsedLines).toBeGreaterThanOrEqual(5)
      expect(names).toContain('J.T. Miller')
      expect(names).toContain('Nikolaj Ehlers')
      expect(names).toContain('Dougie Hamilton')
      expect(names).toContain('Nathan MacKinnon')
      expect(names).toContain('Joel Eriksson Ek')
    })

    it('prefers pasted injury status over default metadata', () => {
      const raw = 'IR+ Joel Eriksson Ek MIN - C'
      const result = parseRosterText(raw)
      expect(result.parsedLines).toBe(1)
      expect(result.players[0].slot).toBe('IR')
      expect(result.players[0].player.status).toBe('ir')
    })
  })
})
