import { describe, it, expect } from "vitest";
import { parseTier, formatTier, withEnchant } from "@/lib/albion/items";

describe("parseTier", () => {
  it("parses a plain tier ID", () => {
    expect(parseTier("T4_BAG")).toEqual({ tier: 4, enchant: 0 });
  });

  it("parses an enchanted ID", () => {
    expect(parseTier("T8_HEAD_CLOTH@3")).toEqual({ tier: 8, enchant: 3 });
  });

  it("returns tier 0 for unrecognised format", () => {
    expect(parseTier("UNKNOWN")).toEqual({ tier: 0, enchant: 0 });
  });

  it("handles T1", () => {
    expect(parseTier("T1_WOOD")).toEqual({ tier: 1, enchant: 0 });
  });
});

describe("formatTier", () => {
  it("formats without enchant", () => {
    expect(formatTier({ tier: 4, enchant: 0 })).toBe("T4");
  });

  it("formats with enchant", () => {
    expect(formatTier({ tier: 8, enchant: 3 })).toBe("T8.3");
  });
});

describe("withEnchant", () => {
  it("adds enchant suffix", () => {
    expect(withEnchant("T4_BAG", 2)).toBe("T4_BAG@2");
  });

  it("replaces existing enchant", () => {
    expect(withEnchant("T4_BAG@1", 3)).toBe("T4_BAG@3");
  });

  it("removes enchant when 0", () => {
    expect(withEnchant("T4_BAG@2", 0)).toBe("T4_BAG");
  });
});
