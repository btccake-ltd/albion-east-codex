import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getPriceAge } from "@/lib/albion/price-age";

describe("getPriceAge", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T12:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns 'No data' for null/undefined", () => {
    expect(getPriceAge(null)).toEqual({ label: "No data", status: "old", colorClass: "text-age-old" });
    expect(getPriceAge(undefined)).toEqual({ label: "No data", status: "old", colorClass: "text-age-old" });
  });

  it("returns fresh status for data < 1 hour old", () => {
    const date = new Date("2025-01-01T11:30:00Z").toISOString();
    const result = getPriceAge(date);
    expect(result.status).toBe("fresh");
    expect(result.label).toMatch(/m ago/);
  });

  it("returns fresh status for data 3h old", () => {
    const date = new Date("2025-01-01T09:00:00Z").toISOString();
    const result = getPriceAge(date);
    expect(result.status).toBe("fresh");
    expect(result.label).toBe("3h ago");
  });

  it("returns stale status for data 12h old", () => {
    const date = new Date("2025-01-01T00:00:00Z").toISOString();
    const result = getPriceAge(date);
    expect(result.status).toBe("stale");
  });

  it("returns old status for data > 24h old", () => {
    const date = new Date("2024-12-30T12:00:00Z").toISOString();
    const result = getPriceAge(date);
    expect(result.status).toBe("old");
    expect(result.label).toMatch(/d ago/);
  });
});
