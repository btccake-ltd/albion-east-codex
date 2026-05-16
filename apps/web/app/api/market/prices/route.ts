import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { unstable_cache } from "next/cache";
import { fetchPrices } from "@/lib/api/aodp";
import type { ApiResponse } from "@/lib/schemas/aodp";

const QuerySchema = z.object({
  items: z.string().min(1),
  locations: z.string().optional(),
  qualities: z.string().optional(),
});

async function getCachedPrices(items: string[], locations: string[], qualities: number[]) {
  const cacheKey = [items.join(","), locations.join(","), qualities.join(",")];
  return unstable_cache(
    () => fetchPrices(items, locations, qualities.length ? qualities : undefined),
    cacheKey,
    { revalidate: 60, tags: [`prices`, ...items] }
  )();
}

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = QuerySchema.safeParse(params);

  if (!parsed.success) {
    const body: ApiResponse<never> = {
      ok: false,
      error: { code: "INVALID_PARAMS", message: parsed.error.message },
    };
    return NextResponse.json(body, { status: 400 });
  }

  const { items: rawItems, locations: rawLocations, qualities: rawQualities } = parsed.data;
  const items = rawItems.split(",").filter(Boolean).slice(0, 50);
  const locations = rawLocations ? rawLocations.split(",").filter(Boolean) : [];
  const qualities = rawQualities
    ? rawQualities.split(",").map(Number).filter((n) => n >= 1 && n <= 5)
    : [];

  try {
    const data = await getCachedPrices(items, locations, qualities);
    const body: ApiResponse<typeof data> = { ok: true, data };
    return NextResponse.json(body);
  } catch (err) {
    const message = err instanceof Error ? err.message : "upstream error";
    const body: ApiResponse<never> = {
      ok: false,
      error: { code: "UPSTREAM_ERROR", message },
    };
    return NextResponse.json(body, { status: 502 });
  }
}
