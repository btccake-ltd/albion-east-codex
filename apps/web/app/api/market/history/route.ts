import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { unstable_cache } from "next/cache";
import { fetchHistory } from "@/lib/api/aodp";
import type { ApiResponse } from "@/lib/schemas/aodp";

const QuerySchema = z.object({
  items: z.string().min(1),
  locations: z.string().optional(),
  date: z.string().optional(),
  end_date: z.string().optional(),
  time_scale: z.enum(["1", "6", "24"]).optional(),
  quality: z.string().optional(),
});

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

  const { items: rawItems, locations: rawLocations, date, end_date, time_scale, quality } = parsed.data;
  const items = rawItems.split(",").filter(Boolean).slice(0, 10);
  const locations = rawLocations ? rawLocations.split(",").filter(Boolean) : [];
  const timeScale = time_scale ? (parseInt(time_scale) as 1 | 6 | 24) : 24;
  const cacheKey = [items.join(","), locations.join(","), date ?? "", end_date ?? "", String(timeScale)];

  try {
    const data = await unstable_cache(
      () => fetchHistory(items, locations, { date, endDate: end_date, timeScale, quality: quality ? parseInt(quality) : undefined }),
      cacheKey,
      { revalidate: 300, tags: ["history", ...items] }
    )();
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
