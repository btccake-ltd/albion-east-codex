import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { unstable_cache } from "next/cache";
import { fetchRecentKills } from "@/lib/api/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

const QuerySchema = z.object({
  limit: z.string().optional().transform((v) => Math.min(parseInt(v ?? "51"), 100)),
  offset: z.string().optional().transform((v) => parseInt(v ?? "0")),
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

  const { limit, offset } = parsed.data;

  try {
    const data = await unstable_cache(
      () => fetchRecentKills(limit, offset),
      ["kills", String(limit), String(offset)],
      { revalidate: 30, tags: ["kills"] }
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
