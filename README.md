# Albion East Codex

A comprehensive web tool for **Albion Online** players on the **East (Asia) server** — market prices, player & guild stats, build planning, and an interactive zone map.

> **Disclaimer:** Data is community-sourced and may be stale or missing. This tool is not affiliated with or endorsed by Sandbox Interactive GmbH.

## Features

| Feature | Description |
|---|---|
| **Market Prices** | Real-time sell/buy prices across all cities, price history charts, crafting profit estimates |
| **Builds & Loadouts** | Visual loadout builder, localStorage save/load, share-by-URL |
| **Players & Guilds** | Search, fame breakdowns, recent kills/deaths with gear icons |
| **Kill Feed** | Global kill events with full loadout display, refreshes every 30s |
| **Zone Map** | Placeholder world map with zone type/tier metadata from world.json |

## Setup

```bash
# Prerequisites: Node 20+, pnpm

# 1. Install dependencies
pnpm install

# 2. Download static metadata (items.json + world.json) — run once
pnpm --filter web fetch:meta

# 3. Start dev server
pnpm --filter web dev
# App runs at http://localhost:3000
```

## Commands

```bash
pnpm --filter web dev          # Dev server
pnpm --filter web build        # Production build
pnpm --filter web typecheck    # TypeScript check
pnpm --filter web lint         # ESLint
pnpm --filter web test         # Unit + component tests (Vitest)
pnpm --filter web test:e2e     # E2E smoke test (Playwright)
pnpm --filter web fetch:meta   # Re-download items.json + world.json
```

## Tech Stack

- **Next.js 16** (App Router, Server Components, Route Handlers)
- **TypeScript** strict mode
- **Tailwind CSS v4** + **shadcn/ui** — Albion-themed dark design
- **TanStack Query v5** — client-side caching and polling
- **Zod v4** — runtime API validation
- **Recharts** — price history charts (dynamic import)
- **Vitest** + **Testing Library** — unit and component tests
- **Playwright** — E2E smoke test
- **lz-string** — loadout URL compression

## API Attribution

Market price and gold data is sourced from the **[Albion Online Data Project (AODP)](https://www.albion-online-data.com/)**, a community-maintained project approved by Sandbox Interactive for passive data collection.

Player, guild, and kill data is sourced from the **official Albion Online Gameinfo API** (`gameinfo-sgp.albiononline.com`).

Item and spell icons are served from the **official Albion Online Render service** (`render.albiononline.com`).

This tool is **not affiliated with or endorsed by Sandbox Interactive GmbH**, the developer of Albion Online.

## Data Disclaimer

- Market data is contributed by players who run the AODP client while browsing in-game markets. It may be incomplete, stale (hours or days old), or missing for low-traffic items or cities.
- The app displays data age on every price row (green < 1h, yellow < 24h, red = older).
- Player and guild stats reflect what the Gameinfo API returns and may lag behind the live game state.

## World Map

The map page uses a placeholder SVG (`public/map/albion-map.svg`). To enable interactive zone detection, replace it with a real map SVG where each zone has `data-zone-id="<UniqueName>"` matching entries in `data/world.json`. No real game map is included in this repository to avoid embedding copyrighted Albion Online assets.

## License

MIT — see [LICENSE](LICENSE).
