# Puck Edge — Fantasy Hockey Lineup Optimizer

A commercial-quality web app that analyzes your fantasy hockey roster and tells you the optimal move for any given week: hold, start, bench, or stream — taking full advantage of off-night schedule advantages.

**Live:** [puck-edge.vercel.app](https://puck-edge.vercel.app) | **Portfolio:** [jas-m-evans.github.io](https://jas-m-evans.github.io)

---

## Features

- **Roster paste** — paste your Yahoo/ESPN/Fantrax lineup and get instant parsing with fuzzy name matching
- **Off-night detection** — automatically identifies low-game-count nights where streaming pays off
- **Waiver ranker** — scores free agents by off-night schedule value, tier, and injury status
- **Slot conflict detection** — flags nights where you have more active players than roster slots
- **7-day schedule calendar** — visual grid showing each player's games with off-night highlights
- **NHL API integration** — live schedule data from the official NHL API; mock data available for development

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript strict) |
| Styling | Tailwind CSS v4 (CSS-based config) |
| Validation | Zod + t3-env |
| Fuzzy matching | fastest-levenshtein |
| Cache | Upstash Redis (optional) |
| Tests | Vitest 4 + Playwright |
| Deploy | Vercel |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages + API routes
│   ├── analyzer/           # Main analyzer page (client component)
│   ├── pricing/            # Pricing page
│   └── api/
│       ├── analyze/        # POST /api/analyze
│       ├── schedule/[team] # GET /api/schedule/[team]
│       └── players/search  # GET /api/players/search
├── components/
│   ├── analysis/           # AnalysisSummary, ScheduleCalendar, WaiverRankings
│   ├── layout/             # Header, Footer
│   ├── roster/             # RosterPasteBox, ParsedRosterTable
│   └── settings/           # LeagueSettingsForm
├── domain/
│   ├── analysis/           # Analysis engine, waiver ranker, slot simulator
│   ├── roster/             # Roster paste parser
│   └── schedule/           # Schedule engine (off-night detection, game counts)
├── lib/                    # Constants, utils, env validation
├── services/               # Schedule providers (NHL API + mock), Redis cache
└── types/                  # Shared TypeScript types
tests/
└── unit/                   # Vitest unit tests (24 tests)
```

## Local Development

### Prerequisites

- Node.js 20+ (`brew install node@20` on macOS)
- npm 10+

### Setup

```bash
git clone https://github.com/jas-m-evans/puck-edge.git
cd puck-edge
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

By default `USE_MOCK_PROVIDER=true` so no NHL API calls are made. The mock data covers a realistic week of NHL games including off-nights.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `USE_MOCK_PROVIDER` | No (default `true`) | Use static mock schedule data instead of the NHL API |
| `NHL_API_BASE_URL` | No | NHL API base URL (default: `https://api-web.nhle.com/v1`) |
| `UPSTASH_REDIS_REST_URL` | No | Upstash Redis URL for caching; app works without it |
| `UPSTASH_REDIS_REST_TOKEN` | No | Upstash Redis token |
| `NEXT_PUBLIC_APP_URL` | No | Full app URL, used for metadata |

### Scripts

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm test           # Run unit tests (Vitest)
npm run test:cov   # Unit tests with coverage
```

## Architecture Notes

### Schedule Analysis Pipeline

1. **Parse** — `parseRosterText()` converts a Yahoo-style paste into structured players using regex + Levenshtein fuzzy matching against a ~60-player database
2. **Fetch schedule** — `IScheduleProvider` abstraction (NHL API or mock) returns a `WeeklySchedule` for the analysis window
3. **Build maps** — `buildPlayerScheduleMap()` intersects each player's team schedule with the weekly schedule
4. **Detect off-nights** — nights with 10 or fewer teams playing are flagged; streaming on these nights carries a 1.25x score bonus
5. **Rank waivers** — `rankWaiverTargets()` scores free agents using `sum(game_bonus) * tier_weight * (1 - injury_penalty)`
6. **Generate recommendation** — `generateRecommendation()` produces a single `hold | start | bench | stream | drop` action with confidence, reasoning, and alternatives

### Adding a New Schedule Provider

Implement `IScheduleProvider` from `src/services/providers/types.ts` and register it in `src/services/index.ts`.

## Deployment (Vercel)

```bash
npx vercel --prod
```

Set environment variables in the Vercel dashboard:
- `USE_MOCK_PROVIDER=false` to use the live NHL API
- `NEXT_PUBLIC_APP_URL=https://your-domain.com`
- Optionally add Upstash Redis credentials for caching

## License

MIT
