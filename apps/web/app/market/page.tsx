"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ItemSearch } from "@/components/market/item-search";
import { MarketFilters } from "@/components/market/market-filters";
import { MarketTable } from "@/components/market/market-table";
import { PriceChart } from "@/components/market/price-chart";
import { AODP_CITIES, type AodpCity } from "@/lib/api/endpoints";
import type { ItemEntry } from "@/lib/albion/search";
import type { MarketPrice } from "@/lib/schemas/aodp";
import type { ApiResponse } from "@/lib/schemas/aodp";

const DEFAULT_CITIES: AodpCity[] = ["Caerleon", "Bridgewatch", "Lymhurst"];
const DEFAULT_QUALITIES = [1, 2, 3];

export default function MarketPage() {
  const [selectedItem, setSelectedItem] = useState<ItemEntry | null>(null);
  const [cities, setCities] = useState<AodpCity[]>(DEFAULT_CITIES);
  const [qualities, setQualities] = useState<number[]>(DEFAULT_QUALITIES);
  const [timeRange, setTimeRange] = useState<"7d" | "30d">("7d");

  const params = new URLSearchParams({
    items: selectedItem?.UniqueName ?? "",
    locations: cities.join(","),
    qualities: qualities.join(","),
  });

  const { data, isLoading, isError } = useQuery<MarketPrice[]>({
    queryKey: ["prices", selectedItem?.UniqueName, cities.join(","), qualities.join(",")],
    queryFn: async () => {
      const res = await fetch(`/api/market/prices?${params}`);
      const json: ApiResponse<MarketPrice[]> = await res.json();
      if (!json.ok) throw new Error(json.error.message);
      return json.data;
    },
    enabled: !!selectedItem,
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-semibold text-foreground">Market Prices</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time East server market data via the Albion Online Data Project.{" "}
          <span className="text-age-stale">Yellow</span> ={" "}&lt;24h,{" "}
          <span className="text-age-old">red</span> = older data.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Item &amp; Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ItemSearch onSelect={setSelectedItem} />
          <MarketFilters
            selectedCities={cities}
            onCitiesChange={setCities}
            selectedQualities={qualities}
            onQualitiesChange={setQualities}
          />
        </CardContent>
      </Card>

      {selectedItem && (
        <>
          <MarketTable data={data} isLoading={isLoading} isError={isError} />

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Price History</CardTitle>
              <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as "7d" | "30d")}>
                <TabsList className="h-7">
                  <TabsTrigger value="7d" className="text-xs px-2">7 days</TabsTrigger>
                  <TabsTrigger value="30d" className="text-xs px-2">30 days</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent>
              <PriceChart
                itemId={selectedItem.UniqueName}
                locations={cities}
                timeRange={timeRange}
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
