/**
 * AODP (Albion Online Data Project) client — East server only.
 *
 * Base URL: https://east.albion-online-data.com
 * Docs:     https://www.albion-online-data.com/api
 *
 * Sample curl:
 *   curl -H "Accept-Encoding: gzip" \
 *     "https://east.albion-online-data.com/api/v2/stats/prices/T4_BAG.json?locations=Caerleon&qualities=1"
 */

import { AODP_BASE, USER_AGENT } from "./endpoints";
import {
  MarketPricesResponseSchema,
  MarketHistoriesResponseSchema,
  GoldPricesResponseSchema,
  type MarketPrice,
  type MarketHistory,
  type GoldPrice,
} from "@/lib/schemas/aodp";

async function aodpFetch<T>(path: string): Promise<T> {
  const url = `${AODP_BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      "Accept-Encoding": "gzip",
      "User-Agent": USER_AGENT,
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`AODP ${res.status} for ${path}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchPrices(
  itemIds: string[],
  locations: string[],
  qualities?: number[]
): Promise<MarketPrice[]> {
  const params = new URLSearchParams();
  if (locations.length) params.set("locations", locations.join(","));
  if (qualities?.length) params.set("qualities", qualities.join(","));

  const path = `/api/v2/stats/prices/${itemIds.join(",")}.json?${params}`;
  const raw = await aodpFetch<unknown>(path);
  return MarketPricesResponseSchema.parse(raw);
}

export async function fetchHistory(
  itemIds: string[],
  locations: string[],
  options: { date?: string; endDate?: string; timeScale?: 1 | 6 | 24; quality?: number } = {}
): Promise<MarketHistory[]> {
  const params = new URLSearchParams();
  if (locations.length) params.set("locations", locations.join(","));
  if (options.date) params.set("date", options.date);
  if (options.endDate) params.set("end_date", options.endDate);
  if (options.timeScale) params.set("time-scale", String(options.timeScale));
  if (options.quality) params.set("qualities", String(options.quality));

  const path = `/api/v2/stats/history/${itemIds.join(",")}.json?${params}`;
  const raw = await aodpFetch<unknown>(path);
  return MarketHistoriesResponseSchema.parse(raw);
}

export async function fetchGoldPrices(count = 24): Promise<GoldPrice[]> {
  const path = `/api/v2/stats/gold.json?count=${count}`;
  const raw = await aodpFetch<unknown>(path);
  return GoldPricesResponseSchema.parse(raw);
}
