import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("/api/items", () => {
    return HttpResponse.json({
      ok: true,
      data: [{ UniqueName: "T4_BAG", LocalizedNames: { "EN-US": "Journeyman's Bag" } }],
    });
  }),

  http.get("/api/market/prices", () => {
    return HttpResponse.json({
      ok: true,
      data: [
        {
          item_id: "T4_BAG",
          city: "Caerleon",
          quality: 1,
          sell_price_min: 15000,
          sell_price_min_date: new Date().toISOString(),
          sell_price_max: 18000,
          sell_price_max_date: new Date().toISOString(),
          buy_price_min: 10000,
          buy_price_min_date: new Date().toISOString(),
          buy_price_max: 12000,
          buy_price_max_date: new Date().toISOString(),
        },
      ],
    });
  }),
];
