import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { unstable_cache } from "next/cache";
import { searchPlayersAndGuilds } from "@/lib/api/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

const QuerySchema = z.object({ q: z.string().min(1).max(200) });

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

  try {
    const data = await unstable_cache(
      () => searchPlayersAndGuilds(parsed.data.q),
      ["search", parsed.data.q],
      { revalidate: 300, tags: ["search"] }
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
