import LZString from "lz-string";

export const LOADOUT_SLOTS = [
  "head",
  "chest",
  "shoes",
  "mainHand",
  "offHand",
  "cape",
  "bag",
  "mount",
  "food",
  "potion",
] as const;

export type LoadoutSlot = (typeof LOADOUT_SLOTS)[number];

export type LoadoutItems = Partial<Record<LoadoutSlot, string>>;

/** Encode a loadout to a URL-safe base64 string. */
export function encodeLoadout(items: LoadoutItems): string {
  const json = JSON.stringify(items);
  return LZString.compressToEncodedURIComponent(json);
}

/** Decode a loadout from a URL-safe base64 string. Returns null on failure. */
export function decodeLoadout(encoded: string): LoadoutItems | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed as LoadoutItems;
  } catch {
    return null;
  }
}
