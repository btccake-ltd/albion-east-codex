import { describe, it, expect } from "vitest";
import { encodeLoadout, decodeLoadout } from "@/lib/albion/loadout-url";

describe("loadout URL encoding", () => {
  const sample = {
    head: "T4_HEAD_CLOTH",
    chest: "T4_ARMOR_CLOTH",
    mainHand: "T4_MAIN_ARCANE",
  };

  it("round-trips a partial loadout", () => {
    const encoded = encodeLoadout(sample);
    expect(typeof encoded).toBe("string");
    expect(encoded.length).toBeGreaterThan(0);
    const decoded = decodeLoadout(encoded);
    expect(decoded).toEqual(sample);
  });

  it("round-trips an empty loadout", () => {
    const encoded = encodeLoadout({});
    const decoded = decodeLoadout(encoded);
    expect(decoded).toEqual({});
  });

  it("returns null for invalid encoded string", () => {
    expect(decodeLoadout("!!!not-valid!!!")).toBeNull();
    expect(decodeLoadout("")).toBeNull();
  });
});
