import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchItems } from "@/lib/albion/search";
import type { ApiResponse } from "@/lib/schemas/aodp";

const QuerySchema = z.object({
  q: z.string().max(100).optional().default(""),
  limit: z.string().optional().transform((v) => Math.min(parseInt(v ?? "20"), 50)),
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

  const results = searchItems(parsed.data.q, parsed.data.limit);
  const body: ApiResponse<typeof results> = { ok: true, data: results };
  return NextResponse.json(body);
}
