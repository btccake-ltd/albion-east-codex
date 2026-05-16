import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { fetchPlayer, fetchPlayerKills, fetchPlayerDeaths } from "@/lib/api/gameinfo";
import type { ApiResponse } from "@/lib/schemas/aodp";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const [player, kills, deaths] = await Promise.all([
      unstable_cache(() => fetchPlayer(id), ["player", id], { revalidate: 300, tags: [`player:${id}`] })(),
      unstable_cache(() => fetchPlayerKills(id), ["player-kills", id], { revalidate: 300, tags: [`player:${id}`] })(),
      unstable_cache(() => fetchPlayerDeaths(id), ["player-deaths", id], { revalidate: 300, tags: [`player:${id}`] })(),
    ]);
    const body: ApiResponse<typeof player & { kills: typeof kills; deaths: typeof deaths }> = {
      ok: true,
      data: { ...player, kills: kills.slice(0, 20), deaths: deaths.slice(0, 20) },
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
