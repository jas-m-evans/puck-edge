import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseRosterText } from '@/domain/roster/parser'
import { runAnalysis } from '@/domain/analysis/engine'
import { getScheduleProvider } from '@/services'
import { cacheGet, cacheSet, scheduleCacheKey } from '@/services/cache'
import type { LeagueSettings, WeeklySchedule } from '@/types'
import { DEFAULT_ROSTER_SLOTS } from '@/lib/constants'
import { todayISO, addDaysToISO } from '@/lib/utils'

// ─── Request schema ───────────────────────────────────────────────────────────

const RosterSlotConfigSchema = z.object({
  C: z.number().int().min(0).max(6).default(2),
  LW: z.number().int().min(0).max(6).default(2),
  RW: z.number().int().min(0).max(6).default(2),
  D: z.number().int().min(0).max(8).default(4),
  G: z.number().int().min(0).max(4).default(2),
  Util: z.number().int().min(0).max(4).default(1),
  BN: z.number().int().min(0).max(10).default(5),
  IR: z.number().int().min(0).max(4).default(2),
})

const AnalyzeRequestSchema = z.object({
  rosterText: z.string().min(1).max(10000),
  opponentRosterText: z.string().max(10000).optional(),
  leagueSettings: z
    .object({
      format: z.enum(['daily', 'weekly']).default('daily'),
      rosterSlots: RosterSlotConfigSchema.optional(),
      scoringSystem: z
        .enum(['h2h-cats', 'h2h-points', 'roto-cats', 'roto-points'])
        .default('h2h-cats'),
      waiverDay: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6), z.null()]).default(2),
      targetWindow: z
        .object({
          start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        })
        .optional(),
    })
    .optional(),
})

// ─── POST /api/analyze ────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // Parse and validate request body
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }

  const parsed = AnalyzeRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request.', details: parsed.error.flatten() }, { status: 400 })
  }

  const { rosterText, leagueSettings: rawSettings } = parsed.data

  // Build fully-resolved LeagueSettings
  const today = todayISO()
  const settings: LeagueSettings = {
    format: rawSettings?.format ?? 'daily',
    rosterSlots: { ...DEFAULT_ROSTER_SLOTS, ...(rawSettings?.rosterSlots ?? {}) },
    scoringSystem: rawSettings?.scoringSystem ?? 'h2h-cats',
    waiverDay: rawSettings?.waiverDay ?? 2,
    targetWindow: rawSettings?.targetWindow ?? { start: today, end: addDaysToISO(today, 6) },
  }

  // Parse roster text
  const parseResult = parseRosterText(rosterText)

  if (parseResult.parsedLines === 0) {
    return NextResponse.json(
      {
        error: 'Could not parse any players from the roster text.',
        warnings: parseResult.warnings,
      },
      { status: 422 },
    )
  }

  const { start, end } = settings.targetWindow

  // Try schedule cache
  const cacheKey = scheduleCacheKey(start, end)
  let schedule: WeeklySchedule | null = await cacheGet<WeeklySchedule>(cacheKey)

  if (!schedule) {
    const provider = getScheduleProvider()
    schedule = await provider.getScheduleForWindow(start, end)
    await cacheSet(cacheKey, schedule, 3600) // 1-hour TTL
  }

  // Get available (free agent) players
  const provider = getScheduleProvider()
  const available = await provider.getAvailablePlayers()

  // Run analysis
  const result = runAnalysis(parseResult.players, settings, schedule, available)

  return NextResponse.json({
    parseWarnings: parseResult.warnings,
    analysis: result,
  })
}
