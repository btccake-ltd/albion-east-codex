/** East (Asia) server — the ONLY server this app supports. */
export const AODP_BASE = "https://east.albion-online-data.com" as const;

/** Official Gameinfo API — Asia/SGP shard. Falls back to global if needed. */
export const GAMEINFO_BASE = "https://gameinfo-sgp.albiononline.com/api/gameinfo" as const;
export const GAMEINFO_FALLBACK = "https://gameinfo.albiononline.com/api/gameinfo" as const;

/** Render service for item and spell icons. */
export const RENDER_BASE = "https://render.albiononline.com/v1" as const;

export const USER_AGENT = "AlbionEastCodex/0.1 (+airptq1@gmail.com)" as const;

export const AODP_CITIES = [
  "Caerleon",
  "Bridgewatch",
  "Lymhurst",
  "Fort Sterling",
  "Martlock",
  "Thetford",
  "Brecilien",
  "Black Market",
] as const;

export type AodpCity = (typeof AODP_CITIES)[number];

export const QUALITY_LABELS: Record<number, string> = {
  1: "Normal",
  2: "Good",
  3: "Outstanding",
  4: "Excellent",
  5: "Masterpiece",
};
