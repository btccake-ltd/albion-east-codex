import { z } from "zod";

export const MarketPriceSchema = z.object({
  item_id: z.string(),
  city: z.string(),
  quality: z.number().int().min(1).max(5),
  sell_price_min: z.number(),
  sell_price_min_date: z.string(),
  sell_price_max: z.number(),
  sell_price_max_date: z.string(),
  buy_price_min: z.number(),
  buy_price_min_date: z.string(),
  buy_price_max: z.number(),
  buy_price_max_date: z.string(),
});

export type MarketPrice = z.infer<typeof MarketPriceSchema>;

export const MarketPricesResponseSchema = z.array(MarketPriceSchema);

export const MarketHistoryEntrySchema = z.object({
  item_count: z.number(),
  avg_price: z.number(),
  timestamp: z.string(),
});

export const MarketHistorySchema = z.object({
  location: z.string(),
  item_id: z.string(),
  quality: z.number().int().min(1).max(5),
  data: z.array(MarketHistoryEntrySchema),
});

export type MarketHistory = z.infer<typeof MarketHistorySchema>;

export const MarketHistoriesResponseSchema = z.array(MarketHistorySchema);

export const GoldPriceSchema = z.object({
  price: z.number(),
  timestamp: z.string(),
});

export type GoldPrice = z.infer<typeof GoldPriceSchema>;

export const GoldPricesResponseSchema = z.array(GoldPriceSchema);

/** Typed API response envelope used by all /api/* route handlers */
export type ApiOk<T> = { ok: true; data: T };
export type ApiError = { ok: false; error: { code: string; message: string } };
export type ApiResponse<T> = ApiOk<T> | ApiError;
