import { NextRequest, NextResponse } from 'next/server'
import { searchPlayers } from '@/services/player-metadata'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim() ?? ''

  if (!q || q.length < 2) {
    return NextResponse.json({ error: 'Query must be at least 2 characters.' }, { status: 400 })
  }

  if (q.length > 100) {
    return NextResponse.json({ error: 'Query too long.' }, { status: 400 })
  }

  const players = searchPlayers(q, 10)
  return NextResponse.json({ query: q, players })
}
