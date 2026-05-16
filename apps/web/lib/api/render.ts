import { RENDER_BASE } from "./endpoints";

/** Returns the CDN URL for an item icon. No fetch required — used in <img> src. */
export function itemIconUrl(itemId: string, quality: number = 1, size: 64 | 128 = 128): string {
  return `${RENDER_BASE}/item/${encodeURIComponent(itemId)}.png?quality=${quality}&size=${size}`;
}

/** Returns the CDN URL for a spell icon. No fetch required — used in <img> src. */
export function spellIconUrl(spellId: string, size: 32 | 64 = 64): string {
  return `${RENDER_BASE}/spell/${encodeURIComponent(spellId)}.png?size=${size}`;
}
