import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { fetchGuild, fetchGuildMembers, fetchGuildTop } from "@/lib/api/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const [guild, members, top] = await Promise.all([
      unstable_cache(() => fetchGuild(id), ["guild", id], { revalidate: 300, tags: [`guild:${id}`] })(),
      unstable_cache(() => fetchGuildMembers(id), ["guild-members", id], { revalidate: 300, tags: [`guild:${id}`] })(),
      unstable_cache(() => fetchGuildTop(id), ["guild-top", id], { revalidate: 300, tags: [`guild:${id}`] })().catch(() => []),
    ]);
    const body: ApiResponse<typeof guild & { members: typeof members; top: typeof top }> = {
      ok: true,
      data: { ...guild, members, top },
    };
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
