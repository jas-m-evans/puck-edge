import { NextRequest, NextResponse } from 'next/server'
import { getScheduleProvider } from '@/services'
import { todayISO, addDaysToISO } from '@/lib/utils'
import type { NHLTeamCode } from '@/types'
import { NHL_TEAM_CODES } from '@/lib/constants'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ team: string }> },
) {
  const { team: rawTeam } = await params
  const team = rawTeam.toUpperCase() as NHLTeamCode

  if (!NHL_TEAM_CODES.includes(team)) {
    return NextResponse.json({ error: `Unknown team code: ${rawTeam}` }, { status: 400 })
  }

  const { searchParams } = new URL(req.url)
  const start = searchParams.get('start') ?? todayISO()
  const end = searchParams.get('end') ?? addDaysToISO(todayISO(), 6)

  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    return NextResponse.json({ error: 'start and end must be YYYY-MM-DD' }, { status: 400 })
  }

  if (start > end) {
    return NextResponse.json({ error: 'start must be before end' }, { status: 400 })
  }

  const provider = getScheduleProvider()
  const games = await provider.getTeamSchedule(team, start, end)

  return NextResponse.json({ team, start, end, games })
}
