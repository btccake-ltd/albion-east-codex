import { describe, it, expect } from "vitest";
import { MarketPriceSchema, GoldPriceSchema } from "@/lib/schemas/aodp";

describe("MarketPriceSchema", () => {
  it("parses a valid price object", () => {
    const raw = {
      item_id: "T4_BAG",
      city: "Caerleon",
      quality: 1,
      sell_price_min: 10000,
      sell_price_min_date: "2025-01-01T00:00:00Z",
      sell_price_max: 12000,
      sell_price_max_date: "2025-01-01T00:00:00Z",
      buy_price_min: 8000,
      buy_price_min_date: "2025-01-01T00:00:00Z",
      buy_price_max: 9000,
      buy_price_max_date: "2025-01-01T00:00:00Z",
    };
    const result = MarketPriceSchema.safeParse(raw);
    expect(result.success).toBe(true);
  });

  it("rejects quality > 5", () => {
    const raw = {
      item_id: "T4_BAG",
      city: "Caerleon",
      quality: 6,
      sell_price_min: 0,
      sell_price_min_date: "",
      sell_price_max: 0,
      sell_price_max_date: "",
      buy_price_min: 0,
      buy_price_min_date: "",
      buy_price_max: 0,
      buy_price_max_date: "",
    };
    const result = MarketPriceSchema.safeParse(raw);
    expect(result.success).toBe(false);
  });
});

describe("GoldPriceSchema", () => {
  it("parses a valid gold price", () => {
    const result = GoldPriceSchema.safeParse({ price: 2500, timestamp: "2025-01-01T00:00:00Z" });
    expect(result.success).toBe(true);
  });
});
