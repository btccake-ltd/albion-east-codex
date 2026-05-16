# Albion East Codex — CLAUDE.md

## Project Overview

**Albion East Codex** is a Next.js 16 web application for Albion Online players on the **East (Asia) server**.
It provides real-time market prices, player/guild stats, build planning, and a zone map.

## CRITICAL: East Server Only

All external API calls MUST use the East (Asia) base URLs. They are hard-coded in
`apps/web/lib/api/endpoints.ts`. Do NOT add server selection or use west/europe endpoints.

| Constant | Value |
|---|---|
| `AODP_BASE` | `https://east.albion-online-data.com` |
| `GAMEINFO_BASE` | `https://gameinfo-sgp.albiononline.com/api/gameinfo` |
| `GAMEINFO_FALLBACK` | `https://gameinfo.albiononline.com/api/gameinfo` |
| `RENDER_BASE` | `https://render.albiononline.com/v1` |

## Key Endpoints

### AODP (market data)
- `GET /api/v2/stats/prices/{itemIds}.json?locations=…&qualities=…`
- `GET /api/v2/stats/history/{itemIds}.json?date=MM-DD-YYYY&end_date=…&time-scale=1|6|24`
- `GET /api/v2/stats/gold.json?count=N`

### Gameinfo (players/guilds/kills)
- `GET /search?q={query}` — players + guilds
- `GET /players/{id}` / `/players/{id}/kills` / `/players/{id}/deaths`
- `GET /guilds/{id}` / `/guilds/{id}/members` / `/guilds/{id}/top`
- `GET /events?limit=N&offset=N`

## Architecture

```
albion-east-codex/
├── apps/web/                   # Next.js 16 app (App Router)
│   ├── app/
│   │   ├── market/             # Market price lookup
│   │   ├── builds/             # Loadout builder
│   │   ├── players/[id]/       # Player profile
│   │   ├── players/            # Search results
│   │   ├── guilds/[id]/        # Guild profile
│   │   ├── kills/              # Kill feed (30s polling)
│   │   ├── map/                # Zone map
│   │   └── api/                # BFF route handlers (all external calls go here)
│   ├── components/
│   │   ├── ui/                 # shadcn primitives
│   │   ├── market/             # Market feature components
│   │   ├── builds/             # Builds feature components
│   │   ├── kills/              # Kill feed + loadout display
│   │   └── shared/             # Nav, providers, global search
│   ├── lib/
│   │   ├── api/                # Typed clients: aodp.ts, gameinfo.ts, render.ts, endpoints.ts
│   │   ├── schemas/            # Zod schemas for AODP and Gameinfo responses
│   │   └── albion/             # Helpers: items.ts, price-age.ts, loadout-url.ts, search.ts
│   ├── data/                   # Generated items.json, world.json (not fetched at runtime)
│   └── tests/                  # unit/, components/, e2e/
└── scripts/
    └── fetch-metadata.ts       # Downloads items.json + world.json from ao-bin-dumps
```

## API Strategy

**Never call AODP or Gameinfo directly from the browser.**

All external calls go through Next.js Route Handlers in `app/api/*` which:
1. Validate params with Zod
2. Forward to East upstream with `Accept-Encoding: gzip` + `User-Agent` header
3. Validate response with Zod
4. Cache with `unstable_cache` (prices: 60s, history/gold/players/guilds: 300s, kills: 30s)
5. Return `{ ok: true, data } | { ok: false, error: { code, message } }` envelope

Client components use TanStack Query against `/api/*` only.

## Commands

```bash
# From apps/web/
pnpm dev          # Start dev server at http://localhost:3000
pnpm build        # Production build
pnpm typecheck    # tsc --noEmit (must be clean before merging)
pnpm lint         # ESLint
pnpm test         # Vitest unit + component tests
pnpm test:e2e     # Playwright smoke test (requires dev server or pnpm build && pnpm start)
pnpm fetch:meta   # Download items.json + world.json from ao-bin-dumps (run once or when data updates)
```

## How to Add a New Feature

1. Add a route handler under `app/api/your-feature/route.ts`
   - Validate params with Zod
   - Call the typed client in `lib/api/`
   - Validate response with Zod schema from `lib/schemas/`
   - Cache with `unstable_cache` + appropriate tags
   - Return the standard envelope

2. Add a page under `app/your-feature/page.tsx`
   - Use `useQuery` from TanStack Query against `/api/your-feature`
   - Handle loading (Skeleton), error (Alert), empty states
   - Never call East APIs directly

3. Add a Zod schema in `lib/schemas/` for any new response type

4. Write unit tests in `tests/unit/` for pure helpers and schemas

5. Run `pnpm typecheck && pnpm lint && pnpm test` before committing

## Out of Scope

- West / Europe server support
- User accounts, auth, server-side persistence
- Real-time WebSocket kill feed (polling at 30s is used)
- Embedding copyrighted Albion game maps or assets
- Mobile app
