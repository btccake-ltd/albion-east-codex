import { test, expect } from "@playwright/test";

/**
 * Smoke test: load /market, search T4_BAG, select Caerleon, assert table row appears.
 * API calls to /api/* are intercepted and mocked at the network layer.
 */
test("market page — search T4_BAG shows Caerleon row", async ({ page }) => {
  // Mock item search
  await page.route("/api/items*", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        data: [
          {
            UniqueName: "T4_BAG",
            LocalizedNames: { "EN-US": "Journeyman's Bag" },
          },
        ],
      }),
    });
  });

  // Mock prices
  await page.route("/api/market/prices*", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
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
      }),
    });
  });

  await page.goto("/market");
  await expect(page).toHaveTitle(/Albion East Codex/);

  // Type in the item search
  const searchInput = page.getByRole("combobox", { name: /search items/i });
  await searchInput.fill("T4_BAG");

  // Select the autocomplete result
  await page.getByText("Journeyman's Bag").click();

  // Wait for the market table to show Caerleon
  await expect(page.getByText("Caerleon")).toBeVisible({ timeout: 5000 });
  await expect(page.getByText("15,000")).toBeVisible();
});
