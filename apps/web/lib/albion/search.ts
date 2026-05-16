/**
 * In-memory fuzzy search over the items.json static metadata.
 * Loaded once at module init; does NOT fetch at runtime.
 */

export interface ItemEntry {
  UniqueName: string;
  LocalizedNames: Record<string, string> | null;
}

let _items: ItemEntry[] | null = null;

function loadItems(): ItemEntry[] {
  if (_items) return _items;
  // Dynamic require so Next.js bundles it as server-only
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const raw = require("@/data/items.json") as ItemEntry[];
  _items = raw;
  return _items;
}

export function searchItems(query: string, limit = 20): ItemEntry[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  const items = loadItems();
  const results: Array<{ item: ItemEntry; score: number }> = [];

  for (const item of items) {
    const id = item.UniqueName.toLowerCase();
    const name = (item.LocalizedNames?.["EN-US"] ?? item.LocalizedNames?.["en-US"] ?? "").toLowerCase();

    if (id.includes(q) || name.includes(q)) {
      // Exact prefix match ranks higher
      const score = (id.startsWith(q) || name.startsWith(q)) ? 1 : 0;
      results.push({ item, score });
    }

    if (results.length >= limit * 3) break;
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.item);
}
