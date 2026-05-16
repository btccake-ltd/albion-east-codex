/** Parse tier and enchant level from an Albion item ID like T4_BAG or T8_HEAD_CLOTH@3 */
export interface ItemTier {
  tier: number;
  enchant: number;
}

export function parseTier(itemId: string): ItemTier {
  const match = itemId.match(/^T(\d)/);
  const enchMatch = itemId.match(/@(\d)$/);
  return {
    tier: match ? parseInt(match[1], 10) : 0,
    enchant: enchMatch ? parseInt(enchMatch[1], 10) : 0,
  };
}

export function formatTier({ tier, enchant }: ItemTier): string {
  return enchant > 0 ? `T${tier}.${enchant}` : `T${tier}`;
}

/** Combine base ID with enchant level into a canonical item ID */
export function withEnchant(baseId: string, enchant: number): string {
  const stripped = baseId.replace(/@\d$/, "");
  return enchant > 0 ? `${stripped}@${enchant}` : stripped;
}

/** Return the item display name from the items lookup (falls back to the ID). */
export function getItemName(
  itemId: string,
  items: Record<string, { LocalizedNames?: Record<string, string> | null }>
): string {
  const entry = items[itemId];
  if (!entry) return itemId;
  return entry.LocalizedNames?.["EN-US"] ?? entry.LocalizedNames?.["en-US"] ?? itemId;
}
