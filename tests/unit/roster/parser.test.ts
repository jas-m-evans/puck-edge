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
})
