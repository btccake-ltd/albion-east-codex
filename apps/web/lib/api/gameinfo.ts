/**
 * Gameinfo API client — Asia/SGP shard with global fallback.
 *
 * Primary:  https://gameinfo-sgp.albiononline.com/api/gameinfo
 * Fallback: https://gameinfo.albiononline.com/api/gameinfo
 *
 * Sample curl:
 *   curl "https://gameinfo-sgp.albiononline.com/api/gameinfo/search?q=SomePlayer"
 */

import { GAMEINFO_BASE, GAMEINFO_FALLBACK, USER_AGENT } from "./endpoints";
import {
  SearchResponseSchema,
  PlayerStatsSchema,
  KillEventsResponseSchema,
  GuildSchema,
  type SearchResponse,
  type PlayerStats,
  type KillEvent,
  type Guild,
  type GuildMember,
} from "@/lib/schemas/gameinfo";
import { z } from "zod";

async function gameinfoFetch<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const primaryUrl = `${GAMEINFO_BASE}${path}`;
  let res = await fetch(primaryUrl, {
    headers: { "User-Agent": USER_AGENT },
    next: { revalidate: 300 },
  });

  if (res.status === 404) {
    // Fall back to global endpoint — documented fallback
    res = await fetch(`${GAMEINFO_FALLBACK}${path}`, {
      headers: { "User-Agent": USER_AGENT },
      next: { revalidate: 300 },
    });
  }

  if (!res.ok) {
    throw new Error(`Gameinfo ${res.status} for ${path}`);
  }
  const raw = await res.json();
  return schema.parse(raw);
}

export async function searchPlayersAndGuilds(query: string): Promise<SearchResponse> {
  return gameinfoFetch(`/search?q=${encodeURIComponent(query)}`, SearchResponseSchema);
}

export async function fetchPlayer(id: string): Promise<PlayerStats> {
  return gameinfoFetch(`/players/${encodeURIComponent(id)}`, PlayerStatsSchema);
}

export async function fetchPlayerKills(id: string): Promise<KillEvent[]> {
  return gameinfoFetch(
    `/players/${encodeURIComponent(id)}/kills`,
    KillEventsResponseSchema
  );
}

export async function fetchPlayerDeaths(id: string): Promise<KillEvent[]> {
  return gameinfoFetch(
    `/players/${encodeURIComponent(id)}/deaths`,
    KillEventsResponseSchema
  );
}

export async function fetchGuild(id: string): Promise<Guild> {
  return gameinfoFetch(`/guilds/${encodeURIComponent(id)}`, GuildSchema);
}

export async function fetchGuildMembers(id: string): Promise<GuildMember[]> {
  return gameinfoFetch(
    `/guilds/${encodeURIComponent(id)}/members`,
    z.array(
      z.object({
        Id: z.string(),
        Name: z.string(),
        GuildName: z.string().optional(),
        KillFame: z.number().optional(),
        DeathFame: z.number().optional(),
      })
    )
  );
}

export async function fetchGuildTop(id: string): Promise<KillEvent[]> {
  return gameinfoFetch(
    `/guilds/${encodeURIComponent(id)}/top`,
    KillEventsResponseSchema
  );
}

export async function fetchRecentKills(limit = 51, offset = 0): Promise<KillEvent[]> {
  return gameinfoFetch(
    `/events?limit=${limit}&offset=${offset}`,
    KillEventsResponseSchema
  );
}
